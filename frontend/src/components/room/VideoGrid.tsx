import React, { useState } from 'react';
import { Participant } from '../../types';
import { VideoTile } from './VideoTile';

interface VideoGridProps {
  localParticipant: Participant;
  localStream: MediaStream | null;
  remoteParticipants: Map<string, Participant>;
  displayStream?: MediaStream | null;
  isScreenSharing?: boolean;
}

export const VideoGrid: React.FC<VideoGridProps> = ({
  localParticipant,
  localStream,
  remoteParticipants,
  displayStream,
  isScreenSharing = false
}) => {
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const allPeers = Array.from(remoteParticipants.values());
  const totalCount = allPeers.length + 1 + (isScreenSharing ? 1 : 0);

  const handlePinToggle = (id: string) => {
    setPinnedId(prev => (prev === id ? null : id));
  };

  // Determine ideal dynamic layout grid classes based on headcount
  const getGridClasses = () => {
    if (pinnedId || isScreenSharing) {
      return 'grid-cols-1 lg:grid-cols-4 h-full gap-4';
    }
    if (totalCount === 1) return 'grid-cols-1 max-w-4xl mx-auto h-full';
    if (totalCount === 2) return 'grid-cols-1 md:grid-cols-2 h-full gap-4';
    if (totalCount <= 4) return 'grid-cols-1 sm:grid-cols-2 h-full gap-4';
    if (totalCount <= 6) return 'grid-cols-2 md:grid-cols-3 h-full gap-3';
    return 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 h-full gap-3';
  };

  // If a screen share or video is pinned, show spotlight layout
  if (pinnedId || isScreenSharing) {
    const spotlightId = isScreenSharing ? 'screen-share' : pinnedId;
    
    return (
      <div className="w-full h-full flex flex-col lg:flex-row gap-4 p-4">
        {/* Main Spotlight Chamber */}
        <div className="flex-1 h-full min-h-[300px] lg:min-h-0 bg-slate-900 rounded-[22px] overflow-hidden border border-white/10 shadow-2xl relative">
          {spotlightId === 'screen-share' && displayStream ? (
            <video
              autoPlay
              playsInline
              src={URL.createObjectURL(displayStream as any)} 
              ref={(ref) => { if (ref && displayStream) ref.srcObject = displayStream; }}
              className="w-full h-full object-contain bg-black rounded-[22px]"
            />
          ) : spotlightId === localParticipant.socketId ? (
            <VideoTile
              participant={localParticipant}
              isLocal={true}
              localStream={localStream}
              isPinned={true}
              onPinToggle={() => handlePinToggle(localParticipant.socketId)}
            />
          ) : (
            (() => {
              const target = allPeers.find(p => p.socketId === spotlightId);
              if (!target) return null;
              return (
                <VideoTile
                  participant={target}
                  isPinned={true}
                  onPinToggle={() => handlePinToggle(target.socketId)}
                />
              );
            })()
          )}

          {isScreenSharing && (
            <div className="absolute top-4 left-4 z-20 bg-indigo-600/90 backdrop-blur-md px-3.5 py-1.5 rounded-[12px] text-white text-xs font-bold flex items-center gap-2 shadow-lg">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Presenting Screen
            </div>
          )}
        </div>

        {/* Vertical/Horizontal Sidebar Thumbnails */}
        <div className="lg:w-72 flex lg:flex-col gap-3 overflow-y-auto overflow-x-auto max-h-full">
          {spotlightId !== localParticipant.socketId && (
            <div className="w-48 sm:w-64 lg:w-full h-36 lg:h-44 flex-shrink-0">
              <VideoTile
                participant={localParticipant}
                isLocal={true}
                localStream={localStream}
                onPinToggle={() => handlePinToggle(localParticipant.socketId)}
              />
            </div>
          )}
          {allPeers.map(peer => {
            if (peer.socketId === spotlightId) return null;
            return (
              <div key={peer.socketId} className="w-48 sm:w-64 lg:w-full h-36 lg:h-44 flex-shrink-0">
                <VideoTile
                  participant={peer}
                  onPinToggle={() => handlePinToggle(peer.socketId)}
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Regular balanced equal grid
  return (
    <div className="w-full h-full p-4 overflow-y-auto">
      <div className={`grid ${getGridClasses()} max-h-full min-h-[450px]`}>
        <VideoTile
          participant={localParticipant}
          isLocal={true}
          localStream={localStream}
          onPinToggle={() => handlePinToggle(localParticipant.socketId)}
        />
        {allPeers.map(peer => (
          <VideoTile
            key={peer.socketId}
            participant={peer}
            onPinToggle={() => handlePinToggle(peer.socketId)}
          />
        ))}
      </div>
    </div>
  );
};

export default VideoGrid;
