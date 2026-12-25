import React, { useState } from 'react';
import {
  Mic, MicOff, Video, VideoOff, Monitor, MonitorOff, Hand, Smile,
  MessageSquare, Users, Settings, PhoneOff, Circle, CheckCircle2, Sliders, Sparkles, Shield
} from 'lucide-react';
import { useMediaRecorder } from '../../hooks/useMediaRecorder';

interface ControlBarProps {
  isAudioMuted: boolean;
  isVideoMuted: boolean;
  isScreenSharing: boolean;
  isHandRaised: boolean;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onToggleHandRaise: () => void;
  onOpenVirtualBackground: () => void;
  onToggleChat: () => void;
  onToggleParticipants: () => void;
  onToggleHostControls?: () => void;
  onSendReaction: (emoji: string) => void;
  onLeave: () => void;
  onEndForEveryone?: () => void;
  unreadChatCount?: number;
  participantCount?: number;
  isHost?: boolean;
  streamForRecording: MediaStream | null;
}

const EMOJI_REACTIONS = ['❤️', '👏', '👍', '😂', '🎉', '🖐️'];

export const ControlBar: React.FC<ControlBarProps> = ({
  isAudioMuted,
  isVideoMuted,
  isScreenSharing,
  isHandRaised,
  onToggleAudio,
  onToggleVideo,
  onToggleScreenShare,
  onToggleHandRaise,
  onOpenVirtualBackground,
  onToggleChat,
  onToggleParticipants,
  onToggleHostControls,
  onSendReaction,
  onLeave,
  onEndForEveryone,
  unreadChatCount = 0,
  participantCount = 1,
  isHost = false,
  streamForRecording
}) => {
  const [reactionDrawerOpen, setReactionDrawerOpen] = useState(false);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const { isRecording, recordingDurationSeconds, startRecording, stopRecording } = useMediaRecorder();

  const formatRecTime = (sec: number) => {
    const mins = Math.floor(sec / 60).toString().padStart(2, '0');
    const secs = (sec % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div className="relative w-full z-40 bg-slate-900/90 dark:bg-slate-950/95 backdrop-blur-2xl border-t border-white/10 px-4 py-3.5 shadow-2xl transition-all">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        
        {/* Left Indicator & Recording Command */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (isRecording) stopRecording();
              else startRecording(streamForRecording);
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-[14px] font-medium text-xs transition-all ${
              isRecording
                ? 'bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-600/30'
                : 'bg-white/10 hover:bg-white/20 text-slate-200'
            }`}
            title={isRecording ? 'Stop & Download Recording' : 'Record Meeting Stream'}
          >
            <Circle className={`w-3.5 h-3.5 ${isRecording ? 'fill-white text-white animate-ping' : 'text-rose-500 fill-rose-500'}`} />
            {isRecording ? `Recording ${formatRecTime(recordingDurationSeconds)}` : 'Record Call'}
          </button>
        </div>

        {/* Center Main Hardware Controls */}
        <div className="flex items-center justify-center gap-2 sm:gap-3">
          {/* Microphone Toggle */}
          <button
            onClick={onToggleAudio}
            className={`p-3 sm:p-3.5 rounded-[16px] transition-all duration-200 active:scale-95 shadow-md ${
              isAudioMuted
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
            title={isAudioMuted ? 'Unmute microphone' : 'Mute microphone'}
          >
            {isAudioMuted ? <MicOff className="w-5 h-5 sm:w-6 sm:h-6" /> : <Mic className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>

          {/* Video Camera Toggle */}
          <button
            onClick={onToggleVideo}
            className={`p-3 sm:p-3.5 rounded-[16px] transition-all duration-200 active:scale-95 shadow-md ${
              isVideoMuted
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
            title={isVideoMuted ? 'Turn on camera' : 'Turn off camera'}
          >
            {isVideoMuted ? <VideoOff className="w-5 h-5 sm:w-6 sm:h-6" /> : <Video className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>

          {/* Virtual Background & Blur Launcher */}
          <button
            onClick={onOpenVirtualBackground}
            className="p-3 sm:p-3.5 rounded-[16px] bg-white/15 hover:bg-white/25 text-amber-300 transition-all active:scale-95 shadow-md"
            title="Virtual Backgrounds & Studio Blur"
          >
            <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Screen Share */}
          <button
            onClick={onToggleScreenShare}
            className={`p-3 sm:p-3.5 rounded-[16px] transition-all duration-200 active:scale-95 shadow-md ${
              isScreenSharing
                ? 'bg-primary-600 text-white shadow-primary-500/30 ring-2 ring-primary-400'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
            title={isScreenSharing ? 'Stop screen sharing' : 'Present screen'}
          >
            {isScreenSharing ? <MonitorOff className="w-5 h-5 sm:w-6 sm:h-6" /> : <Monitor className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>

          {/* Hand Raise */}
          <button
            onClick={onToggleHandRaise}
            className={`p-3 sm:p-3.5 rounded-[16px] transition-all duration-200 active:scale-95 shadow-md ${
              isHandRaised
                ? 'bg-amber-500 text-slate-950 font-bold shadow-amber-500/30 ring-2 ring-amber-400'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
            title={isHandRaised ? 'Lower hand' : 'Raise hand'}
          >
            <Hand className={`w-5 h-5 sm:w-6 sm:h-6 ${isHandRaised ? 'fill-slate-950' : ''}`} />
          </button>

          {/* Emoji Reactions Launcher */}
          <div className="relative">
            <button
              onClick={() => setReactionDrawerOpen(!reactionDrawerOpen)}
              className="p-3 sm:p-3.5 rounded-[16px] bg-white/15 hover:bg-white/25 text-amber-400 transition-all active:scale-95 shadow-md"
              title="Send floating reactions"
            >
              <Smile className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            {reactionDrawerOpen && (
              <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-slate-900 border border-white/20 rounded-[20px] p-2.5 shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
                {EMOJI_REACTIONS.map((emoji, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      onSendReaction(emoji);
                      setReactionDrawerOpen(false);
                    }}
                    className="p-2.5 text-2xl hover:bg-white/15 rounded-[14px] hover:scale-125 transition-transform active:scale-90"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side Drawers & Leave Commands */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Chat Panel Trigger */}
          <button
            onClick={onToggleChat}
            className="relative p-3 rounded-[16px] bg-white/15 hover:bg-white/25 text-white transition-all active:scale-95 shadow-md"
            title="Meeting Chat & Files"
          >
            <MessageSquare className="w-5 h-5" />
            {unreadChatCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 px-2 py-0.5 rounded-full bg-primary-600 text-white text-[10px] font-bold shadow-lg animate-bounce">
                {unreadChatCount}
              </span>
            )}
          </button>

          {/* Participants Roll Call */}
          <button
            onClick={onToggleParticipants}
            className="relative p-3 rounded-[16px] bg-white/15 hover:bg-white/25 text-white transition-all active:scale-95 shadow-md flex items-center gap-1.5 text-xs font-semibold px-3.5"
            title="Participants List"
          >
            <Users className="w-5 h-5 text-indigo-300" />
            <span>{participantCount}</span>
          </button>

          {/* Host Settings */}
          {isHost && onToggleHostControls && (
            <button
              onClick={onToggleHostControls}
              className="p-3 rounded-[16px] bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border border-amber-500/30 transition-all active:scale-95 shadow-md flex items-center gap-1.5 text-xs font-bold px-3.5"
              title="Host Security & Governance"
            >
              <Shield className="w-5 h-5 text-amber-400" />
              <span className="hidden xl:inline">Host Controls</span>
            </button>
          )}

          {/* Leave Call Trigger */}
          <button
            onClick={() => setLeaveModalOpen(true)}
            className="px-5 py-3 rounded-[16px] bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold text-sm shadow-xl shadow-rose-600/30 active:scale-95 transition-all flex items-center gap-2 ml-2"
          >
            <PhoneOff className="w-5 h-5 fill-current" />
            <span className="hidden sm:inline">Leave</span>
          </button>
        </div>
      </div>

      {/* Leave Confirmation Modal */}
      {leaveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-white/10 rounded-[24px] p-6 max-w-sm w-full shadow-2xl text-center space-y-4">
            <h3 className="text-xl font-bold font-['Outfit'] text-white">Leave this meeting?</h3>
            <p className="text-xs sm:text-sm text-slate-300">
              You can rejoin anytime using the meeting code as long as the session is still ongoing.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              {isHost && onEndForEveryone && (
                <button
                  onClick={() => {
                    setLeaveModalOpen(false);
                    onEndForEveryone();
                  }}
                  className="w-full py-3 rounded-[14px] bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow-lg shadow-rose-600/30 transition-all"
                >
                  End meeting for all attendees
                </button>
              )}
              <button
                onClick={() => {
                  setLeaveModalOpen(false);
                  onLeave();
                }}
                className="w-full py-3 rounded-[14px] bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm border border-white/10 transition-all"
              >
                Just leave quietly
              </button>
              <button
                onClick={() => setLeaveModalOpen(false)}
                className="w-full py-2.5 text-xs text-slate-400 hover:text-white transition-colors mt-1"
              >
                Cancel & Return to Call
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ControlBar;
