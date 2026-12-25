import React, { useEffect, useRef } from 'react';
import { MicOff, VideoOff, Pin, Crown, Hand } from 'lucide-react';
import { Participant } from '../../types';

interface VideoTileProps {
  participant: Participant;
  isLocal?: boolean;
  localStream?: MediaStream | null;
  isPinned?: boolean;
  onPinToggle?: () => void;
}

export const VideoTile: React.FC<VideoTileProps> = ({
  participant,
  isLocal = false,
  localStream = null,
  isPinned = false,
  onPinToggle
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const streamToPlay = isLocal ? localStream : participant.stream;
    if (videoRef.current && streamToPlay) {
      videoRef.current.srcObject = streamToPlay;
    }
  }, [isLocal, localStream, participant.stream]);

  const isSpeaking = (participant.audioLevel || 0) > 20 && !participant.audioMuted;

  return (
    <div
      className={`relative rounded-[18px] overflow-hidden bg-slate-900 dark:bg-slate-950 transition-all duration-300 group ${
        isSpeaking
          ? 'ring-4 ring-primary-500 shadow-glow-primary'
          : 'border border-white/10'
      } ${isPinned ? 'h-full w-full' : 'w-full h-full min-h-[220px]'}`}
    >
      {/* Video Feed or Avatar Fallback */}
      {!participant.videoMuted && (isLocal ? localStream : participant.stream) ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal} // Mute local audio feedback to prevent severe acoustic echo
          className="w-full h-full object-cover transform scale-[1.01]"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900/90 gap-4 p-6">
          <div className="relative">
            <img
              src={participant.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${participant.userName}`}
              alt={participant.userName}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-[24px] object-cover border-2 border-white/10 shadow-2xl bg-primary-600/20"
            />
            {participant.audioMuted && (
              <div className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-rose-600 text-white shadow-lg">
                <MicOff className="w-4 h-4" />
              </div>
            )}
          </div>
          <p className="text-sm font-semibold text-slate-300 flex items-center gap-1.5">
            <VideoOff className="w-4 h-4 text-slate-500" /> Camera off
          </p>
        </div>
      )}

      {/* Raised Hand Indicator Overlay */}
      {participant.hasHandRaised && (
        <div className="absolute top-4 left-4 z-20 px-3 py-1.5 rounded-[14px] bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-xl animate-bounce">
          <Hand className="w-4 h-4 fill-slate-950" /> Hand Raised
        </div>
      )}

      {/* Pin Command Overlay on Hover */}
      {onPinToggle && (
        <button
          onClick={onPinToggle}
          className={`absolute top-4 right-4 z-20 p-2 rounded-[12px] transition-all opacity-0 group-hover:opacity-100 ${
            isPinned ? 'bg-primary-600 text-white opacity-100 shadow-lg' : 'bg-black/60 text-white hover:bg-black/80'
          }`}
          title={isPinned ? 'Unpin video' : 'Pin to spotlight'}
        >
          <Pin className="w-4 h-4" />
        </button>
      )}

      {/* Bottom Name & Status Badge */}
      <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 max-w-[80%]">
          <span className="text-white font-medium text-sm truncate px-2.5 py-1 rounded-[12px] bg-black/40 backdrop-blur-md border border-white/10 flex items-center gap-1.5">
            {participant.userName} {isLocal && '(You)'}
            {participant.isHost && (
              <span title="Meeting Host" className="text-amber-400 flex items-center">
                <Crown className="w-3.5 h-3.5 fill-amber-400" />
              </span>
            )}
          </span>

          {isSpeaking && (
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {participant.audioMuted ? (
            <div className="p-1.5 rounded-[10px] bg-rose-600/90 text-white shadow" title="Microphone Muted">
              <MicOff className="w-4 h-4" />
            </div>
          ) : (
            <div className="flex items-center gap-0.5 px-2 py-1.5 rounded-[10px] bg-black/40 backdrop-blur-md border border-white/10" title="Audio Active">
              <span className={`w-1 bg-emerald-500 rounded-full transition-all duration-150 ${isSpeaking ? 'h-3.5' : 'h-1.5'}`}></span>
              <span className={`w-1 bg-emerald-500 rounded-full transition-all duration-150 delay-75 ${isSpeaking ? 'h-4' : 'h-2'}`}></span>
              <span className={`w-1 bg-emerald-500 rounded-full transition-all duration-150 delay-150 ${isSpeaking ? 'h-3' : 'h-1.5'}`}></span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoTile;
