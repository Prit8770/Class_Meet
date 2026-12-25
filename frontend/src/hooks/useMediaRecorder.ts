import { useRef, useState } from 'react';

interface MediaRecorderState {
  isRecording: boolean;
  recordingDurationSeconds: number;
  startRecording: (stream: MediaStream | null) => void;
  stopRecording: () => void;
  error: string | null;
}

export const useMediaRecorder = (): MediaRecorderState => {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingDurationSeconds, setRecordingDurationSeconds] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<number | null>(null);

  const startRecording = (stream: MediaStream | null) => {
    if (!stream) {
      setError('No active media stream available to record.');
      return;
    }
    try {
      chunksRef.current = [];
      const options = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? { mimeType: 'video/webm;codecs=vp9' }
        : MediaRecorder.isTypeSupported('video/webm')
          ? { mimeType: 'video/webm' }
          : {};

      const recorder = new MediaRecorder(stream, options);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        document.body.appendChild(a);
        a.style.display = 'none';
        a.href = url;
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        a.download = `ConnectMeet-Recording-${timestamp}.webm`;
        a.click();
        setTimeout(() => {
          URL.revokeObjectURL(url);
          document.body.removeChild(a);
        }, 500);
      };

      recorder.start(1000); // Collect in 1s chunks
      setIsRecording(true);
      setRecordingDurationSeconds(0);

      intervalRef.current = window.setInterval(() => {
        setRecordingDurationSeconds(prev => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error('Error initiating MediaRecorder:', err);
      setError(err.message || 'MediaRecorder failed to initialize.');
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && isRecording) {
      recorderRef.current.stop();
      setIsRecording(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  };

  return {
    isRecording,
    recordingDurationSeconds,
    startRecording,
    stopRecording,
    error
  };
};
