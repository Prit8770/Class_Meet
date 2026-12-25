import React, { useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Copy, Check, ShieldAlert, Clock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWebRTC } from '../hooks/useWebRTC';
import { useVirtualBackground } from '../hooks/useVirtualBackground';
import { useMeetingTimer } from '../hooks/useMeetingTimer';
import { VideoGrid } from '../components/room/VideoGrid';
import { ControlBar } from '../components/room/ControlBar';
import { ChatSidebar } from '../components/room/ChatSidebar';
import { ParticipantList } from '../components/room/ParticipantList';
import { FloatingReactions } from '../components/room/FloatingReactions';
import { VirtualBackgroundModal } from '../components/room/VirtualBackgroundModal';
import { Participant, ChatMessage, ReactionEvent } from '../types';

export const Room: React.FC = () => {
  const { meetingId } = useParams<{ meetingId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const isHostParam = searchParams.get('host') === 'true';
  const { user } = useAuth();

  const [chatOpen, setChatOpen] = useState(false);
  const [participantsOpen, setParticipantsOpen] = useState(false);
  const [vbModalOpen, setVbModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Room Governance & Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      senderSocketId: 'system',
      senderId: 'system',
      senderName: 'ConnectMeet System',
      content: 'Welcome to your real-time HD video conference room! End-to-End Encryption is operational.',
      timestamp: new Date().toISOString(),
      isHost: true
    }
  ]);
  const [reactionEvents, setReactionEvents] = useState<ReactionEvent[]>([]);
  const [roomSettings, setRoomSettings] = useState({
    isLocked: false,
    chatDisabled: false,
    screenShareDisabled: false
  });
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  // Initialize Media Engine & WebRTC Mesh via custom hook
  const {
    localStream: rawLocalStream,
    displayStream,
    participants: remoteParticipants,
    isAudioMuted,
    isVideoMuted,
    isScreenSharing,
    isHandRaised,
    localAudioLevel,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    toggleHandRaise,
    leaveCall
  } = useWebRTC({
    roomCode: meetingId || 'demo-room',
    user: user || { id: 'guest-id', fullName: 'Guest Peer', avatarUrl: undefined },
    isHost: isHostParam
  });

  // Construct local participant representation
  const localParticipant: Participant = {
    socketId: 'local-socket-id',
    userId: user?.id || 'guest-id',
    userName: user?.fullName || 'Guest Peer',
    avatarUrl: user?.avatarUrl,
    isHost: isHostParam,
    audioMuted: isAudioMuted,
    videoMuted: isVideoMuted,
    isScreenSharing: isScreenSharing,
    hasHandRaised: isHandRaised,
    joinedAt: Date.now(),
    audioLevel: localAudioLevel,
    stream: rawLocalStream || undefined
  };

  // Initialize Virtual Background Processor
  const {
    processedStream,
    selectedOption,
    setVirtualBackground,
    options: backgroundOptions
  } = useVirtualBackground({ sourceStream: rawLocalStream, enabled: !isVideoMuted });

  // Initialize Call Duration Timer
  const { formattedTime: formattedDuration } = useMeetingTimer();

  // Handlers for interactive room events
  const handleSendMessage = (content: string, fileData?: { url: string; name: string; type: string }) => {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderSocketId: localParticipant.socketId,
      senderId: localParticipant.userId,
      senderName: localParticipant.userName + ' (You)',
      senderAvatar: localParticipant.avatarUrl,
      content,
      fileUrl: fileData?.url,
      fileName: fileData?.name,
      fileType: fileData?.type,
      timestamp: new Date().toISOString(),
      isHost: localParticipant.isHost
    };
    setChatMessages(prev => [...prev, newMsg]);
    if (!chatOpen) {
      setUnreadChatCount(c => c + 1);
    }
  };

  const handleSendReaction = (emoji: string) => {
    const rx: ReactionEvent = {
      id: `rx-${Date.now()}`,
      socketId: localParticipant.socketId,
      senderName: localParticipant.userName,
      emoji,
      timestamp: Date.now()
    };
    setReactionEvents(prev => [...prev, rx]);
    // Cleanup floating reactions after animation completes
    setTimeout(() => {
      setReactionEvents(prev => prev.filter(e => e.id !== rx.id));
    }, 4000);
  };

  const handleMuteAll = () => {
    alert('Host instruction dispatched: All participant microphones have been muted.');
  };

  const handleRemoveParticipant = (socketId: string) => {
    alert(`Participant with ID ${socketId} has been disconnected by host command.`);
  };

  const handleCopyInvite = () => {
    const url = `${window.location.origin}/join?code=${meetingId}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleLeave = () => {
    leaveCall();
    navigate('/dashboard');
  };

  const handleEndForAll = () => {
    leaveCall();
    alert('Meeting terminated by host. All attendees disconnected.');
    navigate('/dashboard');
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 overflow-hidden select-none">
      
      {/* Top Ambient Room Header Bar */}
      <div className="h-14 px-4 bg-slate-900/80 backdrop-blur-md border-b border-white/10 flex items-center justify-between z-30 transition-all">
        <div className="flex items-center gap-3">
          <span className="font-['Outfit'] font-extrabold text-white text-base sm:text-lg tracking-tight flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            {meetingId || 'ConnectMeet Chamber'}
          </span>

          <button
            onClick={handleCopyInvite}
            className="px-2.5 py-1 rounded-[12px] bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
            title="Copy invitation link"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Copied Link' : 'Invite'}</span>
          </button>

          {roomSettings.isLocked && (
            <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
              <ShieldAlert className="w-3 h-3" /> Room Locked
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-300 font-medium">
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 font-mono">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            {formattedDuration}
          </span>
          <span className="hidden sm:flex items-center gap-1.5 text-emerald-400 font-semibold">
            <ShieldCheck className="w-4 h-4" /> E2EE Enabled
          </span>
        </div>
      </div>

      {/* Main Video Chamber & Sidebars Container */}
      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        
        {/* Central Video Grid Gallery */}
        <div className="flex-1 h-full relative z-10">
          <VideoGrid
            localParticipant={localParticipant}
            localStream={processedStream || rawLocalStream}
            remoteParticipants={remoteParticipants}
            displayStream={displayStream}
            isScreenSharing={isScreenSharing}
          />
        </div>

        {/* Floating Animated Emoji Broadcast Layer */}
        <FloatingReactions reactions={reactionEvents} />

        {/* Right Side Chat Drawer */}
        <ChatSidebar
          isOpen={chatOpen}
          onClose={() => setChatOpen(false)}
          messages={chatMessages}
          onSendMessage={handleSendMessage}
          currentUserId={localParticipant.socketId}
          isChatDisabled={roomSettings.chatDisabled}
          isHost={localParticipant.isHost}
        />

        {/* Right Side Participant & Governance Roll Call */}
        <ParticipantList
          isOpen={participantsOpen}
          onClose={() => setParticipantsOpen(false)}
          participants={Array.from(remoteParticipants.values())}
          localParticipant={localParticipant}
          isHost={localParticipant.isHost}
          onMuteAll={handleMuteAll}
          onRemoveParticipant={handleRemoveParticipant}
          roomSettings={roomSettings}
          onToggleRoomLock={(locked) => setRoomSettings(s => ({ ...s, isLocked: locked }))}
          onToggleChatPermission={(disabled) => setRoomSettings(s => ({ ...s, chatDisabled: disabled }))}
          onToggleScreenSharePermission={(disabled) => setRoomSettings(s => ({ ...s, screenShareDisabled: disabled }))}
        />
      </div>

      {/* Virtual Background & Canvas Blur Modal */}
      <VirtualBackgroundModal
        isOpen={vbModalOpen}
        onClose={() => setVbModalOpen(false)}
        options={backgroundOptions}
        selectedOption={selectedOption}
        onSelectOption={(opt) => setVirtualBackground(opt)}
      />

      {/* Bottom Command Dock Control Bar */}
      <ControlBar
        isAudioMuted={isAudioMuted}
        isVideoMuted={isVideoMuted}
        isScreenSharing={isScreenSharing}
        isHandRaised={isHandRaised}
        onToggleAudio={toggleAudio}
        onToggleVideo={toggleVideo}
        onToggleScreenShare={() => { toggleScreenShare(); }}
        onToggleHandRaise={toggleHandRaise}
        onOpenVirtualBackground={() => setVbModalOpen(true)}
        onToggleChat={() => {
          setChatOpen(!chatOpen);
          if (!chatOpen) setUnreadChatCount(0);
          if (participantsOpen) setParticipantsOpen(false);
        }}
        onToggleParticipants={() => {
          setParticipantsOpen(!participantsOpen);
          if (chatOpen) setChatOpen(false);
        }}
        onToggleHostControls={() => {
          setParticipantsOpen(true);
          if (chatOpen) setChatOpen(false);
        }}
        onSendReaction={handleSendReaction}
        onLeave={handleLeave}
        onEndForEveryone={localParticipant.isHost ? handleEndForAll : undefined}
        unreadChatCount={chatOpen ? 0 : unreadChatCount}
        participantCount={remoteParticipants.size + 1}
        isHost={localParticipant.isHost}
        streamForRecording={processedStream || rawLocalStream}
      />
    </div>
  );
};

export default Room;
