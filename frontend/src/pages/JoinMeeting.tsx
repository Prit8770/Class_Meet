import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Mic, MicOff, Video as VideoIcon, VideoOff, Settings, ShieldCheck, ArrowRight, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';

export const JoinMeeting: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCode = searchParams.get('code') || '';
  
  const [roomCode, setRoomCode] = useState(initialCode);
  const [guestName, setGuestNameState] = useState('');
  const [audioMuted, setAudioMuted] = useState(false);
  const [videoMuted, setVideoMuted] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const { user, isAuthenticated, setGuestSession } = useAuth();
  const { selectedCameraId, selectedMicrophoneId } = useSettings();
  const navigate = useNavigate();
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let active = true;

    const initPreview = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('WebRTC media capture unsupported in this browser.');
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: selectedMicrophoneId !== 'default' ? { deviceId: { exact: selectedMicrophoneId } } : true,
          video: videoMuted ? false : (selectedCameraId !== 'default' ? { deviceId: { exact: selectedCameraId } } : true)
        });

        if (!active) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoPreviewRef.current && !videoMuted) {
          videoPreviewRef.current.srcObject = stream;
        }
      } catch (err: any) {
        console.warn('Preview device capture failed:', err);
        setMediaError('Could not access camera or microphone. You can still join in watch/chat mode.');
      }
    };

    initPreview();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, [selectedCameraId, selectedMicrophoneId, videoMuted]);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomCode.trim()) return;

    // Stop lobby test streams before redirecting to actual room chamber
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }

    if (!isAuthenticated && guestName.trim()) {
      setGuestSession(guestName.trim());
    }

    navigate(`/room/${encodeURIComponent(roomCode.trim())}?audio=${!audioMuted}&video=${!videoMuted}`);
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-gradient-mesh">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-in fade-in duration-300">
        
        {/* Left 7 Cols: Pre-Join Hardware Preview Chamber */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative h-72 sm:h-96 w-full rounded-[28px] overflow-hidden bg-slate-950 border border-white/10 shadow-2xl flex flex-col justify-end p-4">
            {!videoMuted && !mediaError ? (
              <video
                ref={videoPreviewRef}
                autoPlay
                playsInline
                muted // Mute test preview to prevent local loopback whistling
                className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]" // Mirror camera preview
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 gap-3 p-6 text-center">
                <div className="w-20 h-20 rounded-[20px] bg-white/5 border border-white/10 flex items-center justify-center text-slate-400">
                  <VideoOff className="w-10 h-10" />
                </div>
                <p className="text-sm font-semibold text-slate-300">
                  {mediaError || 'Camera is currently disabled for preview'}
                </p>
              </div>
            )}

            {/* Floating Hardware Toggle Buttons */}
            <div className="relative z-10 flex items-center justify-center gap-4 p-3 rounded-[20px] bg-black/60 backdrop-blur-md border border-white/15 w-fit mx-auto shadow-xl">
              <button
                type="button"
                onClick={() => setAudioMuted(!audioMuted)}
                className={`p-3.5 rounded-[16px] transition-all shadow-md ${
                  audioMuted ? 'bg-rose-600 text-white' : 'bg-white/20 hover:bg-white/30 text-white'
                }`}
                title={audioMuted ? 'Unmute microphone' : 'Mute microphone'}
              >
                {audioMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
              </button>

              <button
                type="button"
                onClick={() => setVideoMuted(!videoMuted)}
                className={`p-3.5 rounded-[16px] transition-all shadow-md ${
                  videoMuted ? 'bg-rose-600 text-white' : 'bg-white/20 hover:bg-white/30 text-white'
                }`}
                title={videoMuted ? 'Turn on camera' : 'Turn off camera'}
              >
                {videoMuted ? <VideoOff className="w-6 h-6" /> : <VideoIcon className="w-6 h-6" />}
              </button>
            </div>
          </div>

          <p className="text-xs text-center text-slate-500 dark:text-slate-400">
            Verify your microphone volume and camera illumination before entering the live conference.
          </p>
        </div>

        {/* Right 5 Cols: Meeting Code & Identity Form */}
        <GlassCard className="lg:col-span-5 !p-8 shadow-2xl space-y-6 border-white/10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-['Outfit']">
              Join Conference
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Enter the room identifier to join instantly.
            </p>
          </div>

          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Meeting Code or ID
              </label>
              <input
                type="text"
                required
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                placeholder="e.g. abc-defg-hij or demo-room-101"
                className="w-full glass-input text-sm font-semibold border-black/10 dark:border-white/15 text-slate-900 dark:text-white"
              />
            </div>

            {!isAuthenticated && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Your Display Name (Guest)
                </label>
                <div className="relative flex items-center">
                  <User className="absolute left-4 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestNameState(e.target.value)}
                    placeholder="Enter name to display in room"
                    className="w-full pl-11 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/15 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {isAuthenticated && user && (
              <div className="p-3.5 rounded-[16px] bg-indigo-500/10 border border-indigo-500/20 flex items-center gap-3">
                <img
                  src={user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.fullName}`}
                  alt={user.fullName}
                  className="w-10 h-10 rounded-[12px] object-cover bg-primary-500/20"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-400 font-semibold">Joining as Authenticated User</p>
                  <p className="text-sm font-bold truncate text-slate-900 dark:text-white">{user.fullName}</p>
                </div>
              </div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full font-bold shadow-xl"
                icon={<ArrowRight className="w-5 h-5" />}
              >
                Join Video Chamber Now
              </Button>
            </div>
          </form>

          <div className="pt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-200 dark:border-white/10">
            <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-emerald-400" /> Secure Transport</span>
            <button
              onClick={() => navigate('/settings')}
              className="text-primary-400 font-semibold hover:underline flex items-center gap-1"
            >
              <Settings className="w-3.5 h-3.5" /> Hardware setup
            </button>
          </div>
        </GlassCard>

      </div>
    </div>
  );
};

export default JoinMeeting;
