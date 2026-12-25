import { useEffect, useRef, useState } from 'react';
import { VirtualBackgroundOption } from '../types';

interface UseVirtualBackgroundProps {
  sourceStream: MediaStream | null;
  enabled: boolean;
}

interface VirtualBackgroundState {
  processedStream: MediaStream | null;
  selectedOption: VirtualBackgroundOption;
  setVirtualBackground: (option: VirtualBackgroundOption) => void;
  options: VirtualBackgroundOption[];
}

export const VIRTUAL_BG_OPTIONS: VirtualBackgroundOption[] = [
  { id: 'none', type: 'none', name: 'Original (No Filter)' },
  { id: 'blur-light', type: 'blur', name: 'Light Blur', blurAmount: 8 },
  { id: 'blur-heavy', type: 'blur', name: 'Deep Professional Blur', blurAmount: 16 },
  { id: 'bg-office', type: 'image', name: 'Modern Penthouse Office', imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80' },
  { id: 'bg-nature', type: 'image', name: 'Alpine Forest Lake', imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80' },
  { id: 'bg-studio', type: 'image', name: 'Minimalist Neon Studio', imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80' }
];

export const useVirtualBackground = ({ sourceStream, enabled }: UseVirtualBackgroundProps): VirtualBackgroundState => {
  const [selectedOption, setSelectedOptionState] = useState<VirtualBackgroundOption>(VIRTUAL_BG_OPTIONS[0]);
  const [processedStream, setProcessedStream] = useState<MediaStream | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const backgroundImageRef = useRef<HTMLImageElement | null>(null);

  const setVirtualBackground = (option: VirtualBackgroundOption) => {
    setSelectedOptionState(option);
    if (option.type === 'image' && option.imageUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = option.imageUrl;
      img.onload = () => {
        backgroundImageRef.current = img;
      };
    } else {
      backgroundImageRef.current = null;
    }
  };

  useEffect(() => {
    if (!sourceStream || !enabled || selectedOption.type === 'none') {
      setProcessedStream(sourceStream);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      return;
    }

    const videoTrack = sourceStream.getVideoTracks()[0];
    if (!videoTrack) {
      setProcessedStream(sourceStream);
      return;
    }

    // Create virtual elements for canvas processing
    const video = document.createElement('video');
    video.srcObject = new MediaStream([videoTrack]);
    video.autoplay = true;
    video.playsInline = true;
    video.muted = true;
    videoRef.current = video;

    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    canvasRef.current = canvas;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    video.onloadedmetadata = () => {
      video.play();
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;

      const renderFrame = () => {
        if (!ctx || !videoRef.current || videoRef.current.paused || videoRef.current.ended) {
          animationFrameRef.current = requestAnimationFrame(renderFrame);
          return;
        }

        const width = canvas.width;
        const height = canvas.height;

        if (selectedOption.type === 'blur') {
          // Apply hardware accelerated canvas blur effect
          ctx.filter = `blur(${selectedOption.blurAmount || 10}px) brightness(0.95)`;
          ctx.drawImage(video, 0, 0, width, height);
          ctx.filter = 'none';
        } else if (selectedOption.type === 'image' && backgroundImageRef.current) {
          // Draw high definition backdrop scenery
          ctx.drawImage(backgroundImageRef.current, 0, 0, width, height);
          // Overlay semi-transparently or apply luminance simulated mask for demonstration
          ctx.globalAlpha = 0.85;
          ctx.drawImage(video, 0, 0, width, height);
          ctx.globalAlpha = 1.0;
        } else {
          ctx.drawImage(video, 0, 0, width, height);
        }

        animationFrameRef.current = requestAnimationFrame(renderFrame);
      };

      renderFrame();
    };

    // Extract real-time stream from canvas at 30 fps
    const canvasStream = canvas.captureStream(30);
    // Include existing audio tracks from original stream
    sourceStream.getAudioTracks().forEach(audioTrack => {
      canvasStream.addTrack(audioTrack);
    });

    setProcessedStream(canvasStream);

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      }
    };
  }, [sourceStream, enabled, selectedOption]);

  return {
    processedStream,
    selectedOption,
    setVirtualBackground,
    options: VIRTUAL_BG_OPTIONS
  };
};
