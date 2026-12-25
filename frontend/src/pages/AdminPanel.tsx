import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield, Trash2, ExternalLink, Plus, Video, Users, Clock,
  BookOpen, Crown, AlertTriangle, CheckCircle2, RefreshCw,
  X, UserCheck, UserPlus, Check, UserX, Mail, GraduationCap, KeyRound
} from 'lucide-react';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { useMeetingStore, ActiveRoom } from '../context/MeetingStoreContext';
import { useRegistrationStore, PendingRegistration } from '../context/RegistrationStoreContext';
import { ChangePasswordModal } from '../components/common/ChangePasswordModal';

// Confirmation modal for room deletion
const DeleteModal: React.FC<{
  room: ActiveRoom;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ room, onConfirm, onCancel }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
    <GlassCard className="w-full max-w-sm !p-8 space-y-6 text-center shadow-2xl border-rose-500/30 animate-in zoom-in-95 duration-200">
      <div className="w-16 h-16 rounded-[20px] bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-extrabold text-slate-900 dark:text-white font-['Outfit']">Delete Room?</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          This will instantly close <strong className="text-slate-900 dark:text-white">"{room.title}"</strong> hosted by{' '}
          <strong className="text-slate-900 dark:text-white">{room.hostName}</strong>.
          All participants will be disconnected.
        </p>
      </div>
      <div className="flex gap-3">
        <Button variant="ghost" className="flex-1" onClick={onCancel} icon={<X className="w-4 h-4" />}>
          Cancel
        </Button>
        <Button variant="primary" className="flex-1 !bg-rose-600 hover:!bg-rose-700 border-rose-500/30" onClick={onConfirm} icon={<Trash2 className="w-4 h-4" />}>
          Delete Room
        </Button>
      </div>
    </GlassCard>
  </div>
);

export const AdminPanel: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const { activeRooms, deleteRoom, registerRoom } = useMeetingStore();
  const {
    pendingRegistrations,
    approveRegistration,
    rejectRegistration,
    pendingCount
  } = useRegistrationStore();

  const [deleteTarget, setDeleteTarget] = useState<ActiveRoom | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [showCreateQuick, setShowCreateQuick] = useState(false);
  const [quickTitle, setQuickTitle] = useState('Admin Meeting Room');
  const [showAdminEdit, setShowAdminEdit] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [adminEditName, setAdminEditName] = useState(user?.fullName || '');
  const [adminEditEmail, setAdminEditEmail] = useState(user?.email || '');
  const [saveLoading, setSaveLoading] = useState(false);

  const handleUpdateAdminProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminEditName.trim() || !adminEditEmail.trim()) {
      showToast('⚠️ Please provide both a Name and Email ID.');
      return;
    }
    setSaveLoading(true);
    await updateProfile({ fullName: adminEditName.trim(), email: adminEditEmail.trim() });
    setSaveLoading(false);
    setShowAdminEdit(false);
    showToast(`✅ Admin details updated to "${adminEditName.trim()}" & (${adminEditEmail.trim()}). Saved permanently!`);
  };

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleDelete = (room: ActiveRoom) => {
    setDeleteTarget(room);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteRoom(deleteTarget.meetingCode);
    showToast(`Room "${deleteTarget.title}" was deleted.`);
    setDeleteTarget(null);
  };

  const handleApproveUser = (reg: PendingRegistration) => {
    approveRegistration(reg.id);
    showToast(`✅ Approved account for ${reg.fullName} (${reg.role}). They can now log in.`);
  };

  const handleRejectUser = (reg: PendingRegistration) => {
    rejectRegistration(reg.id, 'Account request declined by Admin');
    showToast(`❌ Rejected registration request for ${reg.fullName}.`);
  };

  const handleJoin = (meetingCode: string) => {
    navigate(`/room/${meetingCode}`);
  };

  const handleQuickCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const seg = (len: number) => Array.from({ length: len }, () => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join('');
    const code = `adm-${seg(4)}-${seg(3)}`;
    registerRoom({
      meetingCode: code,
      title: quickTitle,
      hostId: user.id,
      hostName: user.fullName,
      hostRole: 'admin'
    });
    setShowCreateQuick(false);
    setQuickTitle('Admin Meeting Room');
    navigate(`/room/${code}?host=true`);
  };

  const formatTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m ago`;
  };

  const pendingList = pendingRegistrations.filter(r => r.status === 'pending');

  return (
    <div className="min-h-screen pt-8 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">

      {/* Header Banner */}
      <GlassCard className="bg-gradient-to-r from-rose-900/80 via-red-900/60 to-slate-900 border-rose-500/20 !p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-[20px] bg-rose-500/20 border border-rose-500/30 flex items-center justify-center">
              <Shield className="w-7 h-7 text-rose-400" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Outfit'] flex items-center gap-3">
                Admin Panel
                {pendingCount > 0 && (
                  <span className="px-3 py-1 rounded-full bg-amber-500 text-slate-900 text-xs font-black animate-pulse">
                    {pendingCount} Pending Request{pendingCount > 1 ? 's' : ''}
                  </span>
                )}
              </h1>
              <p className="text-sm text-rose-200/70 mt-0.5 flex items-center gap-2">
                <Crown className="w-4 h-4 text-rose-400" />
                Logged in as <strong className="text-white ml-1">{user?.fullName}</strong> — Full system management
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="secondary"
              icon={<RefreshCw className="w-4 h-4" />}
              onClick={() => window.location.reload()}
              className="font-bold"
            >
              Refresh
            </Button>
            <Button
              variant="secondary"
              icon={<UserCheck className="w-4 h-4 text-rose-300" />}
              onClick={() => {
                setAdminEditName(user?.fullName || '');
                setAdminEditEmail(user?.email || '');
                setShowAdminEdit(!showAdminEdit);
                setShowCreateQuick(false);
              }}
              className="font-bold border-rose-400/30 text-rose-200 hover:text-white"
            >
              Edit Admin Info
            </Button>
            <Button
              variant="secondary"
              icon={<KeyRound className="w-4 h-4 text-amber-300" />}
              onClick={() => setShowChangePasswordModal(true)}
              className="font-bold border-amber-400/30 text-amber-200 hover:text-white"
            >
              Change Password
            </Button>
            <Button
              variant="primary"
              icon={<Plus className="w-5 h-5 stroke-[2.5]" />}
              onClick={() => {
                setShowCreateQuick(!showCreateQuick);
                setShowAdminEdit(false);
              }}
              className="bg-rose-600 hover:bg-rose-700 border-rose-500/30 shadow-xl font-bold"
            >
              Create Room
            </Button>
          </div>
        </div>

        {/* Admin Profile Edit Form */}
        {showAdminEdit && (
          <div className="mt-6 p-6 rounded-[20px] bg-black/40 border border-rose-400/30 relative z-10 animate-in fade-in slide-in-from-top-2 duration-200 space-y-4">
            <div className="flex items-center justify-between border-b border-rose-500/20 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-white font-['Outfit'] flex items-center gap-2">
                  <Shield className="w-5 h-5 text-rose-400" />
                  Update Admin Profile & Credentials
                </h3>
                <p className="text-xs text-rose-200/70 mt-0.5">
                  If the Administrator changes, update the Full Name and Email ID here. It will become your permanent identity across the website.
                </p>
              </div>
              <Button type="button" variant="ghost" className="text-white/60 hover:text-white" onClick={() => setShowAdminEdit(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>

            <form onSubmit={handleUpdateAdminProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-rose-200">New Admin Name</label>
                  <input
                    type="text"
                    required
                    value={adminEditName}
                    onChange={e => setAdminEditName(e.target.value)}
                    placeholder="e.g. Rahul Sharma (Principal)"
                    className="w-full px-4 py-3 rounded-[14px] bg-white/10 border border-white/20 text-white placeholder:text-white/40 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-rose-200">New Admin Email ID</label>
                  <input
                    type="email"
                    required
                    value={adminEditEmail}
                    onChange={e => setAdminEditEmail(e.target.value)}
                    placeholder="e.g. rahul.sharma@college.edu"
                    className="w-full px-4 py-3 rounded-[14px] bg-white/10 border border-white/20 text-white placeholder:text-white/40 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowChangePasswordModal(true)}
                  icon={<KeyRound className="w-4 h-4 text-amber-300" />}
                  className="border-amber-400/30 text-amber-200 hover:text-white font-bold"
                >
                  Change Password
                </Button>
                <div className="flex gap-3">
                  <Button type="button" variant="ghost" className="text-rose-200 hover:text-white font-bold" onClick={() => setShowAdminEdit(false)}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    className="bg-rose-500 hover:bg-rose-600 border-rose-400/30 text-white font-black px-6 shadow-xl"
                    disabled={saveLoading}
                  >
                    {saveLoading ? 'Saving Permanently...' : 'Save Permanent Changes'}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Quick Create Inline Form */}
        {showCreateQuick && (
          <div className="mt-6 relative z-10 animate-in fade-in slide-in-from-top-2 duration-200">
            <form onSubmit={handleQuickCreate} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={quickTitle}
                onChange={e => setQuickTitle(e.target.value)}
                placeholder="Enter room title..."
                className="flex-1 px-4 py-3 rounded-[14px] bg-white/10 border border-white/20 text-white placeholder:text-white/50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
              <Button type="submit" variant="primary" className="bg-white text-rose-700 hover:bg-rose-50 font-bold border-0" icon={<Video className="w-4 h-4" />}>
                Launch Room
              </Button>
              <Button type="button" variant="ghost" className="text-white/60 hover:text-white" onClick={() => setShowCreateQuick(false)}>
                <X className="w-4 h-4" />
              </Button>
            </form>
          </div>
        )}
      </GlassCard>

      {/* Success Notification */}
      {notification && (
        <div className="flex items-center gap-3 p-4 rounded-[16px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-semibold">{notification}</span>
        </div>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Pending Approvals', value: pendingCount, color: pendingCount > 0 ? 'text-amber-400 font-extrabold' : 'text-slate-400', bg: pendingCount > 0 ? 'bg-amber-500/15 border-amber-500/30' : 'bg-slate-500/10 border-slate-500/20' },
          { label: 'Active Class Rooms', value: activeRooms.length, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
          { label: 'Faculty Rooms', value: activeRooms.filter(r => r.hostRole === 'faculty').length, color: 'text-sky-400', bg: 'bg-sky-500/10 border-sky-500/20' },
          { label: 'Total Participants', value: activeRooms.reduce((acc, r) => acc + r.participantCount, 0), color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20' },
        ].map(stat => (
          <GlassCard key={stat.label} className={`!p-5 border ${stat.bg}`}>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{stat.label}</p>
            <p className={`text-3xl font-extrabold mt-1 ${stat.color}`}>{stat.value}</p>
          </GlassCard>
        ))}
      </div>

      {/* ── SECTION 1: Pending User Registration Requests ── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-['Outfit'] flex items-center gap-2.5">
            <UserPlus className="w-6 h-6 text-amber-500" />
            Registration Approval Requests
          </h2>
          <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-bold">
            {pendingList.length} request(s) awaiting action
          </span>
        </div>

        {pendingList.length === 0 ? (
          <GlassCard className="!p-8 text-center space-y-2 border-dashed border-slate-300 dark:border-white/10">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto opacity-70" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">All Clear! No Pending Requests</h3>
            <p className="text-xs text-slate-500">
              When a new student or faculty registers, their request will appear here for your approval.
            </p>
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {pendingList.map((reg) => (
              <GlassCard
                key={reg.id}
                className="!p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-amber-500/30 hover:border-amber-500/50 transition-all duration-200"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className={`w-12 h-12 rounded-[16px] flex items-center justify-center flex-shrink-0 ${
                    reg.role === 'faculty' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-sky-500/15 text-sky-400'
                  }`}>
                    {reg.role === 'faculty' ? <BookOpen className="w-6 h-6" /> : <GraduationCap className="w-6 h-6" />}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">{reg.fullName}</h3>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize ${
                        reg.role === 'faculty'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : 'bg-sky-500/15 text-sky-400 border-sky-500/30'
                      }`}>
                        {reg.role}
                      </span>
                    </div>

                    {/* Student 7 Fields Display */}
                    {reg.role === 'student' && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                        {reg.enrollmentNo && (
                          <span>Enrollment No: <strong className="text-sky-400 font-mono">{reg.enrollmentNo}</strong></span>
                        )}
                        {reg.rollNo && (
                          <span>Roll No: <strong className="text-slate-200 font-mono">{reg.rollNo}</strong></span>
                        )}
                        {reg.sem && reg.division && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-semibold text-[11px]">
                            {reg.sem} ({reg.division})
                          </span>
                        )}
                        {reg.mobileNo && (
                          <span>Mobile: <strong className="text-slate-300">{reg.mobileNo}</strong></span>
                        )}
                      </div>
                    )}

                    {/* Faculty Fields Display */}
                    {reg.role === 'faculty' && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400 mb-1">
                        {reg.facultyId && (
                          <span>Faculty ID: <strong className="text-emerald-400 font-mono">{reg.facultyId}</strong></span>
                        )}
                        {reg.department && (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 font-semibold text-[11px]">
                            {reg.department}
                          </span>
                        )}
                        {reg.mobileNo && (
                          <span>Mobile: <strong className="text-slate-300">{reg.mobileNo}</strong></span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap">
                      <span className="flex items-center gap-1.5 font-medium text-slate-300">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        Gmail: <strong className="text-slate-200">{reg.email}</strong>
                      </span>
                      <span className="flex items-center gap-1 text-slate-400">
                        <Clock className="w-3.5 h-3.5" />
                        {formatTime(reg.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Approve & Reject Actions */}
                <div className="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleApproveUser(reg)}
                    icon={<Check className="w-4 h-4 stroke-[3]" />}
                    className="flex-1 sm:flex-initial !bg-emerald-600 hover:!bg-emerald-700 border-emerald-500/30 font-bold shadow-lg shadow-emerald-600/20"
                  >
                    Accept Account
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRejectUser(reg)}
                    icon={<UserX className="w-4 h-4 text-rose-400" />}
                    className="flex-1 sm:flex-initial hover:bg-rose-500/10 text-rose-400 hover:text-rose-300 font-bold border border-rose-500/20"
                  >
                    Reject
                  </Button>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>

      {/* ── SECTION 2: Active Class Rooms ── */}
      <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/10">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-['Outfit'] flex items-center gap-2">
            <Video className="w-6 h-6 text-primary-500" /> Active Class Rooms
          </h2>
          <span className="text-xs font-semibold text-slate-500">{activeRooms.length} room(s) live</span>
        </div>

        {activeRooms.length === 0 ? (
          <GlassCard className="!p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-[20px] bg-slate-100 dark:bg-white/5 flex items-center justify-center mx-auto">
              <Video className="w-8 h-8 text-slate-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Active Rooms</h3>
              <p className="text-sm text-slate-500 mt-1">
                No class rooms are currently active. Faculty members can create rooms from their dashboard, or you can create one above.
              </p>
            </div>
            <Button
              variant="primary"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => navigate('/create')}
              className="mx-auto"
            >
              Create First Room
            </Button>
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {activeRooms.map((room) => (
              <GlassCard
                key={room.meetingCode}
                className="!p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-primary-500/30 transition-all duration-200"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className={`w-12 h-12 rounded-[16px] flex items-center justify-center flex-shrink-0 ${
                    room.hostRole === 'admin'
                      ? 'bg-rose-500/15 text-rose-400'
                      : 'bg-emerald-500/15 text-emerald-400'
                  }`}>
                    {room.hostRole === 'admin' ? <Crown className="w-6 h-6" /> : <BookOpen className="w-6 h-6" />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">{room.title}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        room.hostRole === 'admin'
                          ? 'bg-rose-500/15 text-rose-400 border-rose-500/20'
                          : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'
                      }`}>
                        {room.hostRole === 'admin' ? 'Admin' : 'Faculty'}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5" />
                        Host: <strong className="text-slate-600 dark:text-slate-300 ml-1">{room.hostName}</strong>
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {room.participantCount} participant{room.participantCount !== 1 ? 's' : ''}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {formatTime(room.createdAt)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                      Room: <strong className="text-indigo-400">{room.meetingCode}</strong>
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleJoin(room.meetingCode)}
                    icon={<ExternalLink className="w-4 h-4" />}
                    className="font-bold"
                  >
                    Join
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(room)}
                    icon={<Trash2 className="w-4 h-4 text-rose-500" />}
                    className="hover:bg-rose-500/10 hover:border-rose-500/30 font-bold text-rose-500"
                  >
                    Delete
                  </Button>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <DeleteModal
          room={deleteTarget}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={showChangePasswordModal}
        onClose={() => setShowChangePasswordModal(false)}
      />
    </div>
  );
};

export default AdminPanel;
