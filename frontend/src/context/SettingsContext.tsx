import React, { createContext, useContext, useEffect, useState } from 'react';
import { HardwareDevices } from '../types';

interface SettingsContextType extends HardwareDevices {
  refreshDevices: () => Promise<void>;
  setSelectedCameraId: (id: string) => void;
  setSelectedMicrophoneId: (id: string) => void;
  setSelectedSpeakerId: (id: string) => void;
  enableNotifications: boolean;
  setEnableNotifications: (enabled: boolean) => void;
  enableHDVideo: boolean;
  setEnableHDVideo: (enabled: boolean) => void;
  defaultMuteAudio: boolean;
  setDefaultMuteAudio: (muted: boolean) => void;
  defaultMuteVideo: boolean;
  setDefaultMuteVideo: (muted: boolean) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [microphones, setMicrophones] = useState<MediaDeviceInfo[]>([]);
  const [speakers, setSpeakers] = useState<MediaDeviceInfo[]>([]);

  const [selectedCameraId, setSelectedCameraId] = useState<string>('default');
  const [selectedMicrophoneId, setSelectedMicrophoneId] = useState<string>('default');
  const [selectedSpeakerId, setSelectedSpeakerId] = useState<string>('default');

  const [enableNotifications, setEnableNotifications] = useState<boolean>(true);
  const [enableHDVideo, setEnableHDVideo] = useState<boolean>(true);
  const [defaultMuteAudio, setDefaultMuteAudio] = useState<boolean>(false);
  const [defaultMuteVideo, setDefaultMuteVideo] = useState<boolean>(false);

  const refreshDevices = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
        console.warn('Media devices enumeration not supported in this browser.');
        return;
      }
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices.filter(d => d.kind === 'videoinput');
      const audioInputs = devices.filter(d => d.kind === 'audioinput');
      const audioOutputs = devices.filter(d => d.kind === 'audiooutput');

      setCameras(videoInputs);
      setMicrophones(audioInputs);
      setSpeakers(audioOutputs);

      if (videoInputs.length > 0 && selectedCameraId === 'default') {
        setSelectedCameraId(videoInputs[0].deviceId || 'default');
      }
      if (audioInputs.length > 0 && selectedMicrophoneId === 'default') {
        setSelectedMicrophoneId(audioInputs[0].deviceId || 'default');
      }
      if (audioOutputs.length > 0 && selectedSpeakerId === 'default') {
        setSelectedSpeakerId(audioOutputs[0].deviceId || 'default');
      }
    } catch (error) {
      console.error('Error enumerating hardware media devices:', error);
    }
  };

  useEffect(() => {
    refreshDevices();
    if (navigator.mediaDevices) {
      navigator.mediaDevices.addEventListener('devicechange', refreshDevices);
      return () => {
        navigator.mediaDevices.removeEventListener('devicechange', refreshDevices);
      };
    }
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        cameras,
        microphones,
        speakers,
        selectedCameraId,
        selectedMicrophoneId,
        selectedSpeakerId,
        setSelectedCameraId,
        setSelectedMicrophoneId,
        setSelectedSpeakerId,
        refreshDevices,
        enableNotifications,
        setEnableNotifications,
        enableHDVideo,
        setEnableHDVideo,
        defaultMuteAudio,
        setDefaultMuteAudio,
        defaultMuteVideo,
        setDefaultMuteVideo,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
