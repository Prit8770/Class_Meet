import React from 'react';
import { X, Mic, MicOff, Video, VideoOff, Crown, Shield, UserX, VolumeX, Lock, Unlock, CheckCircle } from 'lucide-react';
import { Participant } from '../../types';
import { Button } from '../common/Button';

interface ParticipantListProps {
  isOpen: boolean;
  onClose: () => void;
  participants: Participant[];
  localParticipant: Participant;
  isHost: boolean;
  onMuteAll: () => void;
  onRemoveParticipant: (socketId: string) => void;
  roomSettings: {
    isLocked: boolean;
    chatDisabled: boolean;
    screenShareDisabled: boolean;
  };
  onToggleRoomLock: (locked: boolean) => void;
  onToggleChatPermission: (disabled: boolean) => void;
  onToggleScreenSharePermission: (disabled: boolean) => void;
}

export const ParticipantList: React.FC<ParticipantListProps> = ({
  isOpen,
  onClose,
  participants,
  localParticipant,
  isHost,
  onMuteAll,
  onRemoveParticipant,
  roomSettings,
  onToggleRoomLock,
  onToggleChatPermission,
  onToggleScreenSharePermission,
}) => {
  if (!isOpen) return null;

  const allAttendees = [localParticipant, ...participants.filter(p => p.socketId !== localParticipant.socketId)];

  return (
    <aside className="w-80 sm:w-96 h-full bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-2xl border-l border-white/10 flex flex-col z-30 shadow-2xl animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-['Outfit'] font-bold text-lg text-white">Participants</h3>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-600/30 text-indigo-300 font-bold border border-indigo-500/20">
            {allAttendees.length}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-[12px] text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Host Quick Governance Card */}
      {isHost && (
        <div className="p-4 border-b border-white/10 bg-gradient-to-b from-amber-500/10 to-transparent space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-amber-400 tracking-wider uppercase flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-amber-400" /> Host Security Controls
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={onMuteAll}
              className="!py-1.5 !text-xs !bg-amber-500/20 !text-amber-300 hover:!bg-amber-500/30 !border-amber-500/30"
              icon={<VolumeX className="w-3.5 h-3.5" />}
            >
              Mute All
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={() => onToggleRoomLock(!roomSettings.isLocked)}
              className={`p-2 rounded-[12px] border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                roomSettings.isLocked
                  ? 'bg-rose-600/30 text-rose-300 border-rose-500/30 shadow'
                  : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
              }`}
            >
              {roomSettings.isLocked ? <Lock className="w-3.5 h-3.5 text-rose-400" /> : <Unlock className="w-3.5 h-3.5 text-emerald-400" />}
              {roomSettings.isLocked ? 'Room Locked' : 'Room Unlocked'}
            </button>

            <button
              onClick={() => onToggleChatPermission(!roomSettings.chatDisabled)}
              className={`p-2 rounded-[12px] border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                roomSettings.chatDisabled
                  ? 'bg-rose-600/30 text-rose-300 border-rose-500/30'
                  : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
              }`}
            >
              {roomSettings.chatDisabled ? 'Chat Disabled' : 'Chat Allowed'}
            </button>
          </div>
        </div>
      )}

      {/* Attendee Roll Call List */}
      <div className="flex-1 p-4 overflow-y-auto space-y-2">
        {allAttendees.map((p) => {
          const isSelf = p.socketId === localParticipant.socketId;

          return (
            <div
              key={p.socketId}
              className="flex items-center justify-between p-3 rounded-[16px] bg-white/5 hover:bg-white/10 border border-white/5 transition-all"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <img
                  src={p.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.userName}`}
                  alt={p.userName}
                  className="w-10 h-10 rounded-[12px] object-cover bg-indigo-500/20 border border-white/10"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate flex items-center gap-1.5">
                    {p.userName} {isSelf && <span className="text-xs text-primary-400 font-normal">(You)</span>}
                    {p.isHost && <span title="Host"><Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400 flex-shrink-0" /></span>}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {p.isScreenSharing ? '🖥️ Presenting Screen' : p.hasHandRaised ? '🖐️ Hand Raised' : p.isHost ? 'Meeting Organizer' : 'Participant'}
                  </p>
                </div>
              </div>

              {/* Status Icons & Host Kick Actions */}
              <div className="flex items-center gap-2 pl-2">
                <span className="p-1.5 rounded-lg bg-black/20 text-slate-400">
                  {p.audioMuted ? <MicOff className="w-3.5 h-3.5 text-rose-400" /> : <Mic className="w-3.5 h-3.5 text-emerald-400" />}
                </span>
                <span className="p-1.5 rounded-lg bg-black/20 text-slate-400">
                  {p.videoMuted ? <VideoOff className="w-3.5 h-3.5 text-rose-400" /> : <Video className="w-3.5 h-3.5 text-indigo-400" />}
                </span>

                {isHost && !isSelf && !p.isHost && (
                  <button
                    onClick={() => onRemoveParticipant(p.socketId)}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                    title="Remove participant from meeting"
                  >
                    <UserX className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};

export default ParticipantList;
