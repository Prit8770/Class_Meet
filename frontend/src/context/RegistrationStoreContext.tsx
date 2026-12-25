import React, { createContext, useContext, useState, useCallback } from 'react';

export interface PendingRegistration {
  id: string;
  fullName: string;
  email: string;
  password: string; // stored in mock mode only
  role: 'student' | 'faculty';
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
  reviewedAt?: number;
  rejectReason?: string;
  // Student fields
  enrollmentNo?: string;
  rollNo?: string;
  sem?: string;
  division?: string;
  mobileNo?: string;
  // Faculty fields
  facultyId?: string;
  department?: string;
}

interface RegistrationStoreType {
  pendingRegistrations: PendingRegistration[];
  submitRegistrationRequest: (data: Omit<PendingRegistration, 'id' | 'status' | 'createdAt'>) => void;
  approveRegistration: (id: string) => PendingRegistration | null;
  rejectRegistration: (id: string, reason?: string) => void;
  getRegistrationByEmail: (email: string) => PendingRegistration | undefined;
  pendingCount: number;
}

const STORAGE_KEY = 'classmeet-pending-registrations';

const loadFromStorage = (): PendingRegistration[] => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

const saveToStorage = (data: PendingRegistration[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

const RegistrationStoreContext = createContext<RegistrationStoreType | undefined>(undefined);

export const RegistrationStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [registrations, setRegistrations] = useState<PendingRegistration[]>(loadFromStorage);

  const update = (updated: PendingRegistration[]) => {
    setRegistrations(updated);
    saveToStorage(updated);
  };

  const submitRegistrationRequest = useCallback((data: Omit<PendingRegistration, 'id' | 'status' | 'createdAt'>) => {
    const newReg: PendingRegistration = {
      ...data,
      id: 'reg-' + Math.random().toString(36).substring(2, 10),
      status: 'pending',
      createdAt: Date.now()
    };
    const current = loadFromStorage();
    // Remove any previous request from same email
    const filtered = current.filter(r => r.email !== data.email);
    update([...filtered, newReg]);
  }, []);

  const approveRegistration = useCallback((id: string): PendingRegistration | null => {
    const current = loadFromStorage();
    const reg = current.find(r => r.id === id);
    if (!reg) return null;

    const updated = current.map(r =>
      r.id === id ? { ...r, status: 'approved' as const, reviewedAt: Date.now() } : r
    );
    update(updated);

    // Add to all-users so they can log in
    const allUsers = JSON.parse(localStorage.getItem('connectmeet-all-users') || '[]');
    const newUser = {
      id: 'user-' + Math.random().toString(36).substring(2, 10),
      email: reg.email,
      fullName: reg.fullName,
      password: reg.password,
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(reg.email)}`,
      isGuest: false,
      role: reg.role,
      enrollmentNo: reg.enrollmentNo,
      rollNo: reg.rollNo,
      sem: reg.sem,
      division: reg.division,
      mobileNo: reg.mobileNo,
      facultyId: reg.facultyId,
      department: reg.department
    };
    allUsers.push(newUser);
    localStorage.setItem('connectmeet-all-users', JSON.stringify(allUsers));

    return updated.find(r => r.id === id) || null;
  }, []);

  const rejectRegistration = useCallback((id: string, reason?: string) => {
    const current = loadFromStorage();
    const updated = current.map(r =>
      r.id === id ? { ...r, status: 'rejected' as const, reviewedAt: Date.now(), rejectReason: reason } : r
    );
    update(updated);
  }, []);

  const getRegistrationByEmail = useCallback((email: string) => {
    return loadFromStorage().find(r => r.email === email);
  }, []);

  const pendingCount = registrations.filter(r => r.status === 'pending').length;

  return (
    <RegistrationStoreContext.Provider value={{
      pendingRegistrations: registrations,
      submitRegistrationRequest,
      approveRegistration,
      rejectRegistration,
      getRegistrationByEmail,
      pendingCount
    }}>
      {children}
    </RegistrationStoreContext.Provider>
  );
};

export const useRegistrationStore = () => {
  const ctx = useContext(RegistrationStoreContext);
  if (!ctx) throw new Error('useRegistrationStore must be used inside RegistrationStoreProvider');
  return ctx;
};
