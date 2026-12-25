export interface User {
  id: string;
  email?: string;
  fullName: string;
  avatarUrl?: string;
  isGuest?: boolean;
  role: 'student' | 'faculty' | 'admin';
}

export interface Meeting {
  id: string;
  meetingCode: string;
  title: string;
  hostId: string;
  isLocked: boolean;
  isActive: boolean;
  scheduledAt?: string | null;
  createdAt: string;
  endedAt?: string | null;
  maxParticipants?: number;
  settings: {
    muteOnEntry: boolean;
    disableChat: boolean;
    disableScreenShare: boolean;
  };
  host?: {
    id: string;
    full_name: string;
    avatar_url?: string;
  };
}

export interface Participant {
  socketId: string;
  userId: string;
  userName: string;
  avatarUrl?: string;
  isHost: boolean;
  audioMuted: boolean;
  videoMuted: boolean;
  isScreenSharing: boolean;
  hasHandRaised: boolean;
  joinedAt: number;
  audioLevel?: number; // Calculated live from microphone analyzer
  stream?: MediaStream; // WebRTC remote stream
}

export interface ChatMessage {
  id: string;
  senderSocketId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  fileUrl?: string | null;
  fileName?: string | null;
  fileType?: string | null;
  timestamp: string;
  isHost: boolean;
}

export interface ReactionEvent {
  id: string;
  socketId: string;
  senderName: string;
  emoji: string;
  timestamp: number;
}

export interface MeetingHistoryRecord {
  id: string;
  meeting_id?: string;
  user_id: string;
  meeting_title: string;
  meeting_code: string;
  duration_seconds: number;
  role: 'Host' | 'Participant';
  participated_at: string;
}

export interface HardwareDevices {
  cameras: MediaDeviceInfo[];
  microphones: MediaDeviceInfo[];
  speakers: MediaDeviceInfo[];
  selectedCameraId: string;
  selectedMicrophoneId: string;
  selectedSpeakerId: string;
}

export interface VirtualBackgroundOption {
  id: string;
  type: 'none' | 'blur' | 'image';
  name: string;
  imageUrl?: string;
  blurAmount?: number;
}
