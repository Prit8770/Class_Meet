import { Server, Socket } from 'socket.io';

export interface ParticipantInfo {
  socketId: string;
  userId: string;
  userName: string;
  avatarUrl?: string;
  isHost: boolean;
  audioMuted: boolean;
  videoMuted: boolean;
  isScreenSharing: boolean;
  hasHandRaised: boolean;
  joinedAt: number;
}

export interface RoomSettings {
  isLocked: boolean;
  chatDisabled: boolean;
  screenShareDisabled: boolean;
  hostSocketId?: string;
}

// In-memory runtime database for ultra-low latency WebRTC conference metadata
const activeRooms = new Map<string, Map<string, ParticipantInfo>>();
const roomConfigurations = new Map<string, RoomSettings>();

/**
 * Configure and register real-time WebRTC & conference control signaling over Socket.IO
 */
export const setupSignaling = (io: Server): void => {
  io.on('connection', (socket: Socket) => {
    console.log(`[Socket] New connection established: ${socket.id}`);

    // =========================================================================
    // ROOM JOINING & MEMBERSHIP MANAGEMENT
    // =========================================================================
    socket.on('join-room', (data: {
      roomCode: string;
      userId: string;
      userName: string;
      avatarUrl?: string;
      isHost?: boolean;
    }) => {
      const { roomCode, userId, userName, avatarUrl, isHost = false } = data;

      // Initialize room structures if first participant
      if (!activeRooms.has(roomCode)) {
        activeRooms.set(roomCode, new Map<string, ParticipantInfo>());
        roomConfigurations.set(roomCode, {
          isLocked: false,
          chatDisabled: false,
          screenShareDisabled: false
        });
      }

      const roomConfig = roomConfigurations.get(roomCode)!;
      const participants = activeRooms.get(roomCode)!;

      // Check if room is locked
      if (roomConfig.isLocked && !isHost) {
        socket.emit('error-room-locked', { message: 'The host has locked this meeting room. No new participants can join.' });
        return;
      }

      // Automatically assign host rights if they claimed host OR if they are the very first person in room
      const userIsHost = isHost || participants.size === 0;
      if (userIsHost) {
        roomConfig.hostSocketId = socket.id;
      }

      const newParticipant: ParticipantInfo = {
        socketId: socket.id,
        userId: userId || `guest-${socket.id.substring(0, 6)}`,
        userName: userName || 'Anonymous Participant',
        avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(userName || socket.id)}`,
        isHost: userIsHost,
        audioMuted: false,
        videoMuted: false,
        isScreenSharing: false,
        hasHandRaised: false,
        joinedAt: Date.now()
      };

      // Register inside socket room and save metadata
      socket.join(roomCode);
      participants.set(socket.id, newParticipant);

      // Send existing participants list and room settings to the newcomer
      const currentPeers = Array.from(participants.values()).filter(p => p.socketId !== socket.id);
      socket.emit('room-joined', {
        selfId: socket.id,
        peers: currentPeers,
        roomSettings: roomConfig
      });

      // Notify all established attendees about the newcomer
      socket.to(roomCode).emit('user-joined', {
        participant: newParticipant
      });

      console.log(`[Room ${roomCode}] ${newParticipant.userName} joined (${socket.id}). Host: ${userIsHost}. Total attendees: ${participants.size}`);
    });

    // =========================================================================
    // WEBRTC PEER-TO-PEER SIGNALING (MESH ROUTING)
    // =========================================================================
    socket.on('webrtc-offer', (data: { targetSocketId: string; offer: any }) => {
      socket.to(data.targetSocketId).emit('webrtc-offer', {
        senderSocketId: socket.id,
        offer: data.offer
      });
    });

    socket.on('webrtc-answer', (data: { targetSocketId: string; answer: any }) => {
      socket.to(data.targetSocketId).emit('webrtc-answer', {
        senderSocketId: socket.id,
        answer: data.answer
      });
    });

    socket.on('webrtc-ice-candidate', (data: { targetSocketId: string; candidate: any }) => {
      socket.to(data.targetSocketId).emit('webrtc-ice-candidate', {
        senderSocketId: socket.id,
        candidate: data.candidate
      });
    });

    // =========================================================================
    // AUDIO, VIDEO, SCREEN SHARING & HAND RAISE STATE UPDATES
    // =========================================================================
    socket.on('toggle-media', (data: { roomCode: string; audioMuted: boolean; videoMuted: boolean }) => {
      const room = activeRooms.get(data.roomCode);
      if (room && room.has(socket.id)) {
        const p = room.get(socket.id)!;
        p.audioMuted = data.audioMuted;
        p.videoMuted = data.videoMuted;
        socket.to(data.roomCode).emit('peer-media-toggled', {
          socketId: socket.id,
          audioMuted: data.audioMuted,
          videoMuted: data.videoMuted
        });
      }
    });

    socket.on('toggle-screen-share', (data: { roomCode: string; isSharing: boolean }) => {
      const config = roomConfigurations.get(data.roomCode);
      const room = activeRooms.get(data.roomCode);
      const p = room?.get(socket.id);

      if (p) {
        if (config?.screenShareDisabled && !p.isHost) {
          socket.emit('action-error', { message: 'Screen sharing is currently disabled by the meeting host.' });
          return;
        }
        p.isScreenSharing = data.isSharing;
        io.to(data.roomCode).emit('peer-screen-share-changed', {
          socketId: socket.id,
          isSharing: data.isSharing,
          userName: p.userName
        });
      }
    });

    socket.on('toggle-hand-raise', (data: { roomCode: string; isRaised: boolean }) => {
      const room = activeRooms.get(data.roomCode);
      if (room && room.has(socket.id)) {
        const p = room.get(socket.id)!;
        p.hasHandRaised = data.isRaised;
        io.to(data.roomCode).emit('peer-hand-raise-updated', {
          socketId: socket.id,
          userName: p.userName,
          isRaised: data.isRaised
        });
      }
    });

    // =========================================================================
    // REAL-TIME CHAT & EMOJI REACTIONS
    // =========================================================================
    socket.on('send-chat-message', (data: {
      roomCode: string;
      content: string;
      fileUrl?: string;
      fileName?: string;
      fileType?: string;
    }) => {
      const config = roomConfigurations.get(data.roomCode);
      const room = activeRooms.get(data.roomCode);
      const sender = room?.get(socket.id);

      if (!sender) return;
      if (config?.chatDisabled && !sender.isHost) {
        socket.emit('action-error', { message: 'In-meeting chat is currently locked by the host.' });
        return;
      }

      const msgPayload = {
        id: 'msg-' + Math.random().toString(36).substring(2, 9),
        senderSocketId: socket.id,
        senderId: sender.userId,
        senderName: sender.userName,
        senderAvatar: sender.avatarUrl,
        content: data.content || '',
        fileUrl: data.fileUrl || null,
        fileName: data.fileName || null,
        fileType: data.fileType || null,
        timestamp: new Date().toISOString(),
        isHost: sender.isHost
      };

      io.to(data.roomCode).emit('new-chat-message', msgPayload);
    });

    socket.on('send-reaction', (data: { roomCode: string; emoji: string }) => {
      const room = activeRooms.get(data.roomCode);
      const sender = room?.get(socket.id);
      if (sender && data.emoji) {
        io.to(data.roomCode).emit('reaction-broadcast', {
          id: 'rx-' + Math.random().toString(36).substring(2, 9),
          socketId: socket.id,
          senderName: sender.userName,
          emoji: data.emoji,
          timestamp: Date.now()
        });
      }
    });

    // =========================================================================
    // HOST GOVERNANCE & ADMIN CONTROLS
    // =========================================================================
    const verifyHost = (roomCode: string): boolean => {
      const room = activeRooms.get(roomCode);
      const p = room?.get(socket.id);
      if (!p || !p.isHost) {
        socket.emit('action-error', { message: 'Permission denied: Only the meeting host can perform this command.' });
        return false;
      }
      return true;
    };

    socket.on('host-mute-all', (data: { roomCode: string }) => {
      if (!verifyHost(data.roomCode)) return;
      const room = activeRooms.get(data.roomCode);
      if (room) {
        room.forEach((p, sId) => {
          if (!p.isHost) {
            p.audioMuted = true;
            socket.to(sId).emit('muted-by-host', { message: 'Your microphone was muted by the host.' });
          }
        });
        io.to(data.roomCode).emit('host-muted-all-notice', { message: 'The host has muted all participants.' });
      }
    });

    socket.on('host-remove-participant', (data: { roomCode: string; targetSocketId: string }) => {
      if (!verifyHost(data.roomCode)) return;
      const room = activeRooms.get(data.roomCode);
      const target = room?.get(data.targetSocketId);

      if (target && !target.isHost) {
        io.to(data.targetSocketId).emit('kicked-by-host', { message: 'You have been removed from this meeting by the host.' });
        const targetSocket = io.sockets.sockets.get(data.targetSocketId);
        if (targetSocket) {
          targetSocket.leave(data.roomCode);
        }
        room?.delete(data.targetSocketId);
        io.to(data.roomCode).emit('user-left', { socketId: data.targetSocketId, reason: 'removed-by-host' });
      }
    });

    socket.on('host-toggle-lock-room', (data: { roomCode: string; isLocked: boolean }) => {
      if (!verifyHost(data.roomCode)) return;
      const config = roomConfigurations.get(data.roomCode);
      if (config) {
        config.isLocked = data.isLocked;
        io.to(data.roomCode).emit('room-lock-updated', { isLocked: data.isLocked });
      }
    });

    socket.on('host-toggle-chat-permission', (data: { roomCode: string; chatDisabled: boolean }) => {
      if (!verifyHost(data.roomCode)) return;
      const config = roomConfigurations.get(data.roomCode);
      if (config) {
        config.chatDisabled = data.chatDisabled;
        io.to(data.roomCode).emit('chat-permission-updated', { chatDisabled: data.chatDisabled });
      }
    });

    socket.on('host-toggle-screen-share-permission', (data: { roomCode: string; screenShareDisabled: boolean }) => {
      if (!verifyHost(data.roomCode)) return;
      const config = roomConfigurations.get(data.roomCode);
      if (config) {
        config.screenShareDisabled = data.screenShareDisabled;
        io.to(data.roomCode).emit('screen-share-permission-updated', { screenShareDisabled: data.screenShareDisabled });
      }
    });

    socket.on('host-end-meeting', (data: { roomCode: string }) => {
      if (!verifyHost(data.roomCode)) return;
      io.to(data.roomCode).emit('meeting-ended', { message: 'The host has ended this meeting for everyone.' });
      const room = activeRooms.get(data.roomCode);
      if (room) {
        room.forEach((_, sId) => {
          const s = io.sockets.sockets.get(sId);
          if (s) s.leave(data.roomCode);
        });
        activeRooms.delete(data.roomCode);
        roomConfigurations.delete(data.roomCode);
      }
    });

    // =========================================================================
    // DISCONNECTION & CLEANUP
    // =========================================================================
    const handleLeave = () => {
      activeRooms.forEach((participants, roomCode) => {
        if (participants.has(socket.id)) {
          const leavingUser = participants.get(socket.id)!;
          participants.delete(socket.id);

          // If leaving user was host and room still has people, transfer host to next person
          if (leavingUser.isHost && participants.size > 0) {
            const firstRemainingPeerId = Array.from(participants.keys())[0];
            const nextHost = participants.get(firstRemainingPeerId)!;
            nextHost.isHost = true;
            const config = roomConfigurations.get(roomCode);
            if (config) config.hostSocketId = firstRemainingPeerId;

            io.to(roomCode).emit('host-transferred', {
              newHostSocketId: firstRemainingPeerId,
              newHostName: nextHost.userName
            });
          }

          socket.to(roomCode).emit('user-left', {
            socketId: socket.id,
            userName: leavingUser.userName,
            reason: 'disconnected'
          });

          // Delete room if empty
          if (participants.size === 0) {
            activeRooms.delete(roomCode);
            roomConfigurations.delete(roomCode);
            console.log(`[Room ${roomCode}] Closed because all participants left.`);
          }
        }
      });
    };

    socket.on('leave-room', handleLeave);
    socket.on('disconnect', () => {
      handleLeave();
      console.log(`[Socket] Disconnected: ${socket.id}`);
    });
  });
};
