import React, { createContext, useContext, useState, useCallback } from 'react';

export interface ActiveRoom {
  meetingCode: string;
  title: string;
  hostId: string;
  hostName: string;
  hostRole: 'faculty' | 'admin';
  createdAt: number; // timestamp
  participantCount: number;
}

interface MeetingStoreContextType {
  activeRooms: ActiveRoom[];
  registerRoom: (room: Omit<ActiveRoom, 'createdAt' | 'participantCount'>) => void;
  deleteRoom: (meetingCode: string) => void;
  updateParticipantCount: (meetingCode: string, count: number) => void;
  getRoom: (meetingCode: string) => ActiveRoom | undefined;
}

const MeetingStoreContext = createContext<MeetingStoreContextType | undefined>(undefined);

// Persist active rooms in sessionStorage so page reloads don't wipe them
const loadRooms = (): ActiveRoom[] => {
  try {
    return JSON.parse(sessionStorage.getItem('classmeet-active-rooms') || '[]');
  } catch {
    return [];
  }
};

const saveRooms = (rooms: ActiveRoom[]) => {
  sessionStorage.setItem('classmeet-active-rooms', JSON.stringify(rooms));
};

export const MeetingStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeRooms, setActiveRooms] = useState<ActiveRoom[]>(loadRooms);

  const registerRoom = useCallback((room: Omit<ActiveRoom, 'createdAt' | 'participantCount'>) => {
    setActiveRooms(prev => {
      // Don't duplicate
      const exists = prev.some(r => r.meetingCode === room.meetingCode);
      if (exists) return prev;
      const updated = [
        ...prev,
        { ...room, createdAt: Date.now(), participantCount: 1 }
      ];
      saveRooms(updated);
      return updated;
    });
  }, []);

  const deleteRoom = useCallback((meetingCode: string) => {
    setActiveRooms(prev => {
      const updated = prev.filter(r => r.meetingCode !== meetingCode);
      saveRooms(updated);
      return updated;
    });
  }, []);

  const updateParticipantCount = useCallback((meetingCode: string, count: number) => {
    setActiveRooms(prev => {
      const updated = prev.map(r =>
        r.meetingCode === meetingCode ? { ...r, participantCount: count } : r
      );
      saveRooms(updated);
      return updated;
    });
  }, []);

  const getRoom = useCallback((meetingCode: string) => {
    return activeRooms.find(r => r.meetingCode === meetingCode);
  }, [activeRooms]);

  return (
    <MeetingStoreContext.Provider value={{ activeRooms, registerRoom, deleteRoom, updateParticipantCount, getRoom }}>
      {children}
    </MeetingStoreContext.Provider>
  );
};

export const useMeetingStore = (): MeetingStoreContextType => {
  const context = useContext(MeetingStoreContext);
  if (!context) throw new Error('useMeetingStore must be used within MeetingStoreProvider');
  return context;
};
