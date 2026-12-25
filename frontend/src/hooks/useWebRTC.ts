import { useEffect, useRef, useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { useSettings } from '../context/SettingsContext';
import { Participant } from '../types';

interface UseWebRTCProps {
  roomCode: string;
  user: { id: string; fullName: string; avatarUrl?: string } | null;
  isHost?: boolean;
}

interface WebRTCState {
  localStream: MediaStream | null;
  displayStream: MediaStream | null;
  participants: Map<string, Participant>;
  isAudioMuted: boolean;
  isVideoMuted: boolean;
  isScreenSharing: boolean;
  isHandRaised: boolean;
  localAudioLevel: number;
  error: string | null;
  toggleAudio: () => void;
  toggleVideo: () => void;
  toggleScreenShare: () => Promise<void>;
  toggleHandRaise: () => void;
  leaveCall: () => void;
  replaceVideoStream: (newVideoTrack: MediaStreamTrack) => void;
}

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' }
  ]
};

export const useWebRTC = ({ roomCode, user, isHost = false }: UseWebRTCProps): WebRTCState => {
  const { socket } = useSocket();
  const { selectedCameraId, selectedMicrophoneId, defaultMuteAudio, defaultMuteVideo, enableHDVideo } = useSettings();

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [displayStream, setDisplayStream] = useState<MediaStream | null>(null);
  const [participants, setParticipants] = useState<Map<string, Participant>>(new Map());
  
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(defaultMuteAudio);
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(defaultMuteVideo);
  const [isScreenSharing, setIsScreenSharing] = useState<boolean>(false);
  const [isHandRaised, setIsHandRaised] = useState<boolean>(false);
  
  const [localAudioLevel, setLocalAudioLevel] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const peerConnections = useRef<Map<string, RTCPeerConnection>>(new Map());
  const localStreamRef = useRef<MediaStream | null>(null);
  const audioAnalyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Initialize Hardware Audio/Video stream
  useEffect(() => {
    let mounted = true;

    const startMedia = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Camera/Microphone API is not available in this environment.');
        }

        const audioConstraints: MediaTrackConstraints = selectedMicrophoneId && selectedMicrophoneId !== 'default'
          ? { deviceId: { exact: selectedMicrophoneId }, echoCancellation: true, noiseSuppression: true }
          : { echoCancellation: true, noiseSuppression: true };

        const videoConstraints: MediaTrackConstraints | boolean = isVideoMuted
          ? false
          : selectedCameraId && selectedCameraId !== 'default'
            ? {
                deviceId: { exact: selectedCameraId },
                width: enableHDVideo ? { ideal: 1280 } : { ideal: 640 },
                height: enableHDVideo ? { ideal: 720 } : { ideal: 480 },
                frameRate: { ideal: 30 }
              }
            : {
                width: enableHDVideo ? { ideal: 1280 } : { ideal: 640 },
                height: enableHDVideo ? { ideal: 720 } : { ideal: 480 },
                frameRate: { ideal: 30 }
              };

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: audioConstraints,
          video: videoConstraints || true
        });

        if (!mounted) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }

        // Apply default muting rules
        stream.getAudioTracks().forEach(t => { t.enabled = !defaultMuteAudio; });
        stream.getVideoTracks().forEach(t => { t.enabled = !defaultMuteVideo; });

        localStreamRef.current = stream;
        setLocalStream(stream);

        // Setup live audio level visualizer
        try {
          const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
          audioContextRef.current = audioCtx;
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          audioAnalyserRef.current = analyser;
          
          if (stream.getAudioTracks().length > 0) {
            const source = audioCtx.createMediaStreamSource(stream);
            source.connect(analyser);

            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            const measureAudio = () => {
              if (analyser && !defaultMuteAudio) {
                analyser.getByteFrequencyData(dataArray);
                let sum = 0;
                for (let i = 0; i < bufferLength; i++) {
                  sum += dataArray[i];
                }
                const average = sum / bufferLength;
                setLocalAudioLevel(Math.min(100, Math.round(average * 1.5)));
              } else {
                setLocalAudioLevel(0);
              }
              animationFrameRef.current = requestAnimationFrame(measureAudio);
            };
            measureAudio();
          }
        } catch (e) {
          console.warn('Could not initialize audio level visualizer:', e);
        }

        // Join room over Socket.IO once media is obtained
        if (socket && roomCode && user) {
          socket.emit('join-room', {
            roomCode,
            userId: user.id,
            userName: user.fullName,
            avatarUrl: user.avatarUrl,
            isHost
          });
        }
      } catch (err: any) {
        console.error('Failed to access media hardware devices:', err);
        setError(err.message || 'Could not access camera or microphone. Please check browser permissions.');
        // If device failed, still join the room in listen-only/chat mode!
        if (socket && roomCode && user) {
          socket.emit('join-room', {
            roomCode,
            userId: user.id,
            userName: user.fullName,
            avatarUrl: user.avatarUrl,
            isHost
          });
        }
      }
    };

    startMedia();

    return () => {
      mounted = false;
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(t => t.stop());
      }
      peerConnections.current.forEach(pc => pc.close());
      peerConnections.current.clear();
    };
  }, [roomCode, user?.id, socket, selectedCameraId, selectedMicrophoneId, enableHDVideo]);

  // Handle Socket.IO peer negotiation and signaling events
  useEffect(() => {
    if (!socket) return;

    const createPeerConnection = (targetSocketId: string, initiator: boolean) => {
      const pc = new RTCPeerConnection(ICE_SERVERS);

      // Add local tracks to peer connection
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => {
          pc.addTrack(track, localStreamRef.current!);
        });
      }

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('webrtc-ice-candidate', {
            targetSocketId,
            candidate: event.candidate
          });
        }
      };

      pc.ontrack = (event) => {
        const remoteStream = event.streams[0];
        setParticipants(prev => {
          const next = new Map(prev);
          const p = next.get(targetSocketId);
          if (p) {
            next.set(targetSocketId, { ...p, stream: remoteStream });
          }
          return next;
        });
      };

      if (initiator) {
        pc.createOffer()
          .then(offer => pc.setLocalDescription(offer))
          .then(() => {
            socket.emit('webrtc-offer', {
              targetSocketId,
              offer: pc.localDescription
            });
          })
          .catch(err => console.error('Error creating WebRTC offer:', err));
      }

      peerConnections.current.set(targetSocketId, pc);
      return pc;
    };

    // 1. Room joined - receive existing peers and initialize outbound connections
    const onRoomJoined = (data: { selfId: string; peers: Participant[]; roomSettings: any }) => {
      const peersMap = new Map<string, Participant>();
      data.peers.forEach(peer => {
        peersMap.set(peer.socketId, peer);
        // Create initiator WebRTC offer for each existing participant
        createPeerConnection(peer.socketId, true);
      });
      setParticipants(peersMap);
    };

    // 2. New newcomer user joined - wait for their offer or respond
    const onUserJoined = (data: { participant: Participant }) => {
      setParticipants(prev => {
        const next = new Map(prev);
        next.set(data.participant.socketId, data.participant);
        return next;
      });
      // Create passive responder peer connection
      if (!peerConnections.current.has(data.participant.socketId)) {
        createPeerConnection(data.participant.socketId, false);
      }
    };

    // 3. Receive WebRTC Offer from peer
    const onWebRTCOffer = async (data: { senderSocketId: string; offer: RTCSessionDescriptionInit }) => {
      let pc = peerConnections.current.get(data.senderSocketId);
      if (!pc) {
        pc = createPeerConnection(data.senderSocketId, false);
      }
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('webrtc-answer', {
          targetSocketId: data.senderSocketId,
          answer: pc.localDescription
        });
      } catch (err) {
        console.error('Error handling remote WebRTC offer:', err);
      }
    };

    // 4. Receive WebRTC Answer from peer
    const onWebRTCAnswer = async (data: { senderSocketId: string; answer: RTCSessionDescriptionInit }) => {
      const pc = peerConnections.current.get(data.senderSocketId);
      if (pc) {
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
        } catch (err) {
          console.error('Error setting remote WebRTC answer:', err);
        }
      }
    };

    // 5. Receive ICE Candidate
    const onICECandidate = async (data: { senderSocketId: string; candidate: RTCIceCandidateInit }) => {
      const pc = peerConnections.current.get(data.senderSocketId);
      if (pc && pc.remoteDescription) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
        } catch (err) {
          console.error('Error adding remote ICE candidate:', err);
        }
      }
    };

    // 6. User disconnected or removed
    const onUserLeft = (data: { socketId: string; reason: string }) => {
      const pc = peerConnections.current.get(data.socketId);
      if (pc) {
        pc.close();
        peerConnections.current.delete(data.socketId);
      }
      setParticipants(prev => {
        const next = new Map(prev);
        next.delete(data.socketId);
        return next;
      });
    };

    // 7. Peer media state changed
    const onPeerMediaToggled = (data: { socketId: string; audioMuted: boolean; videoMuted: boolean }) => {
      setParticipants(prev => {
        const next = new Map(prev);
        const p = next.get(data.socketId);
        if (p) {
          next.set(data.socketId, { ...p, audioMuted: data.audioMuted, videoMuted: data.videoMuted });
        }
        return next;
      });
    };

    // 8. Peer screen share changed
    const onPeerScreenShareChanged = (data: { socketId: string; isSharing: boolean; userName: string }) => {
      setParticipants(prev => {
        const next = new Map(prev);
        const p = next.get(data.socketId);
        if (p) {
          next.set(data.socketId, { ...p, isScreenSharing: data.isSharing });
        }
        return next;
      });
    };

    // 9. Peer hand raise changed
    const onPeerHandRaiseUpdated = (data: { socketId: string; isRaised: boolean }) => {
      setParticipants(prev => {
        const next = new Map(prev);
        const p = next.get(data.socketId);
        if (p) {
          next.set(data.socketId, { ...p, hasHandRaised: data.isRaised });
        }
        return next;
      });
    };

    // 10. Muted by host command
    const onMutedByHost = () => {
      setIsAudioMuted(true);
      if (localStreamRef.current) {
        localStreamRef.current.getAudioTracks().forEach(t => { t.enabled = false; });
      }
    };

    socket.on('room-joined', onRoomJoined);
    socket.on('user-joined', onUserJoined);
    socket.on('webrtc-offer', onWebRTCOffer);
    socket.on('webrtc-answer', onWebRTCAnswer);
    socket.on('webrtc-ice-candidate', onICECandidate);
    socket.on('user-left', onUserLeft);
    socket.on('peer-media-toggled', onPeerMediaToggled);
    socket.on('peer-screen-share-changed', onPeerScreenShareChanged);
    socket.on('peer-hand-raise-updated', onPeerHandRaiseUpdated);
    socket.on('muted-by-host', onMutedByHost);

    return () => {
      socket.off('room-joined', onRoomJoined);
      socket.off('user-joined', onUserJoined);
      socket.off('webrtc-offer', onWebRTCOffer);
      socket.off('webrtc-answer', onWebRTCAnswer);
      socket.off('webrtc-ice-candidate', onICECandidate);
      socket.off('user-left', onUserLeft);
      socket.off('peer-media-toggled', onPeerMediaToggled);
      socket.off('peer-screen-share-changed', onPeerScreenShareChanged);
      socket.off('peer-hand-raise-updated', onPeerHandRaiseUpdated);
      socket.off('muted-by-host', onMutedByHost);
    };
  }, [socket]);

  // Actions
  const toggleAudio = () => {
    const nextMuted = !isAudioMuted;
    setIsAudioMuted(nextMuted);
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach(t => { t.enabled = !nextMuted; });
    }
    if (socket && roomCode) {
      socket.emit('toggle-media', { roomCode, audioMuted: nextMuted, videoMuted: isVideoMuted });
    }
  };

  const toggleVideo = () => {
    const nextMuted = !isVideoMuted;
    setIsVideoMuted(nextMuted);
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach(t => { t.enabled = !nextMuted; });
    }
    if (socket && roomCode) {
      socket.emit('toggle-media', { roomCode, audioMuted: isAudioMuted, videoMuted: nextMuted });
    }
  };

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      // Stop sharing and revert to camera track
      if (displayStream) {
        displayStream.getTracks().forEach(t => t.stop());
        setDisplayStream(null);
      }
      setIsScreenSharing(false);

      if (localStreamRef.current) {
        const cameraTrack = localStreamRef.current.getVideoTracks()[0];
        if (cameraTrack) {
          peerConnections.current.forEach(pc => {
            const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
            if (sender) sender.replaceTrack(cameraTrack);
          });
        }
      }

      if (socket && roomCode) {
        socket.emit('toggle-screen-share', { roomCode, isSharing: false });
      }
    } else {
      // Start sharing screen
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        setDisplayStream(screenStream);
        setIsScreenSharing(true);

        const screenTrack = screenStream.getVideoTracks()[0];
        peerConnections.current.forEach(pc => {
          const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
          if (sender) sender.replaceTrack(screenTrack);
        });

        screenTrack.onended = () => {
          toggleScreenShare(); // Revert when browser UI "Stop sharing" is pressed
        };

        if (socket && roomCode) {
          socket.emit('toggle-screen-share', { roomCode, isSharing: true });
        }
      } catch (err) {
        console.error('Screen sharing cancelled or denied:', err);
      }
    }
  };

  const toggleHandRaise = () => {
    const nextRaised = !isHandRaised;
    setIsHandRaised(nextRaised);
    if (socket && roomCode) {
      socket.emit('toggle-hand-raise', { roomCode, isRaised: nextRaised });
    }
  };

  const replaceVideoStream = (newVideoTrack: MediaStreamTrack) => {
    peerConnections.current.forEach(pc => {
      const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
      if (sender) sender.replaceTrack(newVideoTrack);
    });
  };

  const leaveCall = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(t => t.stop());
    }
    if (displayStream) {
      displayStream.getTracks().forEach(t => t.stop());
    }
    peerConnections.current.forEach(pc => pc.close());
    peerConnections.current.clear();
    if (socket) {
      socket.emit('leave-room');
    }
  };

  return {
    localStream,
    displayStream,
    participants,
    isAudioMuted,
    isVideoMuted,
    isScreenSharing,
    isHandRaised,
    localAudioLevel,
    error,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    toggleHandRaise,
    replaceVideoStream,
    leaveCall
  };
};
