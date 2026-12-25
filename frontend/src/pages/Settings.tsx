import React, { useState } from 'react';
import { Mic, Video, Volume2, Sliders, Shield, Bell, CheckCircle2, KeyRound } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { ToggleSwitch } from '../components/common/ToggleSwitch';
import { ChangePasswordModal } from '../components/common/ChangePasswordModal';

export const Settings: React.FC = () => {
  const {
    cameras,
    microphones,
    speakers,
    selectedCameraId,
    selectedMicrophoneId,
    selectedSpeakerId,
    setSelectedCameraId,
    setSelectedMicrophoneId,
    setSelectedSpeakerId
  } = useSettings();

  const { theme, toggleTheme } = useTheme();

  const { user } = useAuth();

  // Local state for extended preference simulations
  const [hdVideo, setHdVideo] = useState(true);
  const [noiseSuppression, setNoiseSuppression] = useState(true);
  const [autoMuteJoin, setAutoMuteJoin] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [savedToast, setSavedToast] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

  const handleSave = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] pt-8 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white font-['Outfit']">
            Device & Platform Settings
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Configure default hardware input sources, bandwidth quality, and UI themes.
          </p>
        </div>
        
        <Button variant="primary" onClick={handleSave} className="font-bold shadow-lg">
          Save Preferences
        </Button>
      </div>

      {savedToast && (
        <div className="p-4 rounded-[16px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm flex items-center gap-2 font-semibold shadow">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>Settings stored securely in local workspace memory and device profiles!</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        
        {/* Section 1: Audio & Video Hardware Inputs */}
        <GlassCard className="!p-8 space-y-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white font-['Outfit'] flex items-center gap-2.5 pb-4 border-b border-slate-200 dark:border-white/10">
            <Video className="w-5 h-5 text-indigo-500" /> Audio & Video Hardware Devices
          </h2>

          <div className="space-y-5">
            {/* Camera Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                <Video className="w-4 h-4 text-primary-500" /> Camera Video Source
              </label>
              <select
                value={selectedCameraId}
                onChange={(e) => setSelectedCameraId(e.target.value)}
                className="w-full pl-4 pr-10 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/15 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:outline-none"
              >
                <option value="default">Default System HD Webcam</option>
                {cameras.map((cam: MediaDeviceInfo) => (
                  <option key={cam.deviceId} value={cam.deviceId}>
                    {cam.label || `Camera Device (${cam.deviceId.slice(0, 5)}...)`}
                  </option>
                ))}
              </select>
            </div>

            {/* Microphone Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                <Mic className="w-4 h-4 text-emerald-500" /> Microphone Audio Input
              </label>
              <select
                value={selectedMicrophoneId}
                onChange={(e) => setSelectedMicrophoneId(e.target.value)}
                className="w-full pl-4 pr-10 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/15 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:outline-none"
              >
                <option value="default">Default Internal Microphone</option>
                {microphones.map((mic: MediaDeviceInfo) => (
                  <option key={mic.deviceId} value={mic.deviceId}>
                    {mic.label || `Microphone (${mic.deviceId.slice(0, 5)}...)`}
                  </option>
                ))}
              </select>
            </div>

            {/* Speaker Output Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-amber-500" /> Audio Output Speakers
              </label>
              <select
                value={selectedSpeakerId}
                onChange={(e) => setSelectedSpeakerId(e.target.value)}
                className="w-full pl-4 pr-10 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/15 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:outline-none"
              >
                <option value="default">Default System Audio Output</option>
                {speakers.map((spk: MediaDeviceInfo) => (
                  <option key={spk.deviceId} value={spk.deviceId}>
                    {spk.label || `Speaker (${spk.deviceId.slice(0, 5)}...)`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </GlassCard>

        {/* Section 2: Bandwidth & Audio Processing */}
        <GlassCard className="!p-8 space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white font-['Outfit'] flex items-center gap-2.5 pb-4 border-b border-slate-200 dark:border-white/10">
            <Sliders className="w-5 h-5 text-amber-500" /> Bandwidth & Signal Processing
          </h2>

          <ToggleSwitch
            label="HD Video Streaming (1080p / 30fps)"
            description="Transmit studio definition video streams. Turning off saves bandwidth on mobile data networks."
            checked={hdVideo}
            onChange={setHdVideo}
          />

          <ToggleSwitch
            label="AI Background Noise Suppression"
            description="Filter out ambient air conditioning, keyboard tapping, and echoing room reflections."
            checked={noiseSuppression}
            onChange={setNoiseSuppression}
          />

          <ToggleSwitch
            label="Mute Microphone by Default when Joining"
            description="Automatically disable your audio input in pre-join lobbies to prevent awkward hot-mics."
            checked={autoMuteJoin}
            onChange={setAutoMuteJoin}
          />
        </GlassCard>

        {/* Section 3: Interface Themes & Notifications */}
        <GlassCard className="!p-8 space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white font-['Outfit'] flex items-center gap-2.5 pb-4 border-b border-slate-200 dark:border-white/10">
            <Bell className="w-5 h-5 text-purple-500" /> Interface Aesthetics & Notifications
          </h2>

          <ToggleSwitch
            label="Dark Theme Glassmorphism"
            description="Switch between vibrant sleek Dark mode and luminous high-contrast Light mode."
            checked={theme === 'dark'}
            onChange={() => toggleTheme()}
          />

          <ToggleSwitch
            label="Meeting Activity & Chat Sounds"
            description="Play brief gentle audio chimes when a participant raises their hand or posts a chat message."
            checked={notifications}
            onChange={setNotifications}
          />
        </GlassCard>

        {/* Section 4: Security & Password Management */}
        <GlassCard className="!p-8 space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white font-['Outfit'] flex items-center gap-2.5 pb-4 border-b border-slate-200 dark:border-white/10">
            <Shield className="w-5 h-5 text-rose-500" /> Account Security & Password
          </h2>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Change Password
                {user?.role === 'admin' && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-extrabold uppercase border border-rose-500/30">
                    Admin Account
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Update your login password regularly to protect your account and administrative permissions.
              </p>
            </div>

            <Button
              variant="primary"
              onClick={() => setShowChangePasswordModal(true)}
              icon={<KeyRound className="w-4 h-4" />}
              className="!bg-rose-600 hover:!bg-rose-700 border-rose-500/30 font-bold shadow-lg flex-shrink-0"
            >
              Change Password
            </Button>
          </div>
        </GlassCard>

      </div>

      <ChangePasswordModal
        isOpen={showChangePasswordModal}
        onClose={() => setShowChangePasswordModal(false)}
      />
    </div>
  );
};

export default Settings;
