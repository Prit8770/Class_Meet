import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Calendar, Copy, Check, Lock, Shield, Sparkles, Sliders, BookOpen, Crown } from 'lucide-react';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { ToggleSwitch } from '../components/common/ToggleSwitch';
import { useAuth } from '../context/AuthContext';
import { useMeetingStore } from '../context/MeetingStoreContext';

export const CreateMeeting: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { registerRoom } = useMeetingStore();

  // Generate a Google Meet styled meeting code: xxx-xxxx-xxx
  const [meetingCode] = useState(() => {
    const seg = (len: number) => Array.from({ length: len }, () => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join('');
    return `${seg(3)}-${seg(4)}-${seg(3)}`;
  });

  const [title, setTitle] = useState('My Class Room');
  const [muteOnEntry, setMuteOnEntry] = useState(false);
  const [disableChat, setDisableChat] = useState(false);
  const [disableScreenShare, setDisableScreenShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const inviteLink = `${window.location.origin}/join?code=${meetingCode}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCreateInstant = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Register this room in the global store so admin panel can see it
    if (user) {
      registerRoom({
        meetingCode,
        title,
        hostId: user.id,
        hostName: user.fullName,
        hostRole: isAdmin ? 'admin' : 'faculty'
      });
    }

    setTimeout(() => {
      navigate(`/room/${meetingCode}?host=true`);
    }, 600);
  };

  const hostRoleLabel = isAdmin ? 'Admin' : 'Faculty';
  const HostIcon = isAdmin ? Crown : BookOpen;

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-gradient-mesh">
      <div className="w-full max-w-2xl animate-in fade-in slide-in-from-bottom-3 duration-400">
        <GlassCard className="!p-8 shadow-2xl border-white/10 space-y-8">

          <div className="flex items-center gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
            <div className="w-14 h-14 rounded-[20px] bg-gradient-to-tr from-primary-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-xl shadow-primary-500/30">
              <Video className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-['Outfit']">
                Create Class Room
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                <HostIcon className={`w-4 h-4 ${isAdmin ? 'text-rose-400' : 'text-emerald-400'}`} />
                Hosting as <strong className={isAdmin ? 'text-rose-400 ml-1' : 'text-emerald-400 ml-1'}>{hostRoleLabel}</strong>
                <span className="ml-1">— {user?.fullName}</span>
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateInstant} className="space-y-6">
            {/* Title Input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                Class Room Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. CS101 — Data Structures Lecture"
                className="w-full glass-input font-semibold text-base border-black/10 dark:border-white/15 text-slate-900 dark:text-white"
              />
            </div>

            {/* Generated Room Code Box */}
            <div className="p-5 rounded-[20px] bg-black/10 dark:bg-slate-900/80 border border-black/10 dark:border-white/15 space-y-3 shadow-inner">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Shareable Room Link</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-bold">Ready to Share</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={inviteLink}
                  className="flex-1 bg-transparent text-sm font-mono font-bold text-indigo-400 focus:outline-none select-all truncate"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleCopy}
                  className="!py-2 !px-3 font-bold text-xs flex-shrink-0"
                  icon={copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                >
                  {copied ? 'Copied!' : 'Copy Link'}
                </Button>
              </div>
              <p className="text-[11px] text-slate-400">
                Room Code: <strong className="text-indigo-400 font-mono">{meetingCode}</strong> — Share this with your students
              </p>
            </div>

            {/* Host Settings */}
            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-white/10">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-amber-400" /> Room Settings
              </span>
              <ToggleSwitch
                label="Mute Students on Entry"
                description="Automatically mute microphones when students join."
                checked={muteOnEntry}
                onChange={setMuteOnEntry}
              />
              <ToggleSwitch
                label="Disable Chat"
                description="Lock chat so only the host can send messages."
                checked={disableChat}
                onChange={setDisableChat}
              />
              <ToggleSwitch
                label="Lock Screen Sharing"
                description="Prevent students from sharing screens without host permission."
                checked={disableScreenShare}
                onChange={setDisableScreenShare}
              />
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-white/10">
              <Button type="button" variant="ghost" onClick={() => navigate('/dashboard')} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isSubmitting}
                className="w-full sm:w-auto font-bold shadow-2xl"
                icon={<Video className="w-5 h-5" />}
              >
                Launch Class Room
              </Button>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  );
};

export default CreateMeeting;
