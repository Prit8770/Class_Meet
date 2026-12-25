import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Video, Plus, Calendar, Clock, ArrowRight, ShieldCheck, Sparkles,
  UserCheck, Play, GraduationCap, BookOpen, Crown, Shield, Settings2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';

const roleBadge = {
  admin: { label: 'Admin', color: 'bg-rose-500/20 text-rose-400 border-rose-500/30', Icon: Crown },
  faculty: { label: 'Faculty', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', Icon: BookOpen },
  student: { label: 'Student', color: 'bg-sky-500/20 text-sky-400 border-sky-500/30', Icon: GraduationCap }
};

export const Dashboard: React.FC = () => {
  const { user, isAdmin, isFaculty, isStudent } = useAuth();
  const navigate = useNavigate();
  const [joinCode, setJoinCode] = useState('');

  const handleJoinMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (joinCode.trim()) {
      navigate(`/join?code=${encodeURIComponent(joinCode.trim())}`);
    }
  };

  const role = user?.role ?? 'student';
  const badge = roleBadge[role];
  const BadgeIcon = badge.Icon;

  const sampleScheduledMeetings = [
    { id: '1', title: 'CS101 — Data Structures Lecture', time: 'Today at 3:00 PM', code: 'cs101-ds-lec', attendees: 35 },
    { id: '2', title: 'Physics Lab Practical Discussion', time: 'Tomorrow at 10:00 AM', code: 'phy-lab-disc', attendees: 22 }
  ];

  return (
    <div className="min-h-screen pt-8 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">

      {/* Welcome Banner Header */}
      <GlassCard className="bg-gradient-to-r from-indigo-900/80 via-purple-900/80 to-slate-900 border-white/15 !p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4 text-center md:text-left">
            <img
              src={user?.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Host'}
              alt={user?.fullName}
              className="w-16 h-16 rounded-[20px] object-cover border-2 border-white/20 shadow-lg"
            />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badge.color}`}>
                  <BadgeIcon className="w-3.5 h-3.5" />
                  {badge.label}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Outfit']">
                Welcome, {user?.fullName || 'Member'}! 👋
              </h1>
              <p className="text-xs sm:text-sm text-indigo-200 mt-1 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                {isAdmin && 'Admin account — full system access.'}
                {!isAdmin && isFaculty && 'Faculty account — you can host class meetings.'}
                {isStudent && 'Student account — join your class meetings below.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {/* Admin Panel Button */}
            {isAdmin && (
              <Link to="/admin">
                <Button variant="primary" size="lg" icon={<Shield className="w-5 h-5 stroke-[2.5]" />} className="shadow-2xl bg-rose-600 hover:bg-rose-700 border-rose-500/30">
                  Admin Panel
                </Button>
              </Link>
            )}
            {/* Create Meeting — Faculty + Admin */}
            {isFaculty && (
              <Link to="/create">
                <Button variant="primary" size="lg" icon={<Plus className="w-5 h-5 stroke-[2.5]" />} className="shadow-2xl">
                  Create Class Room
                </Button>
              </Link>
            )}
          </div>
        </div>
      </GlassCard>

      {/* Main Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* Card 1: Instant Meeting — Faculty & Admin only */}
        {isFaculty && (
          <GlassCard hoverEffect className="flex flex-col justify-between !p-6 space-y-6">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-[16px] bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
                <Video className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Host Class Room</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Create an instant room, generate a room code, and invite your students to join live.
              </p>
            </div>
            <Link to="/create" className="w-full">
              <Button variant="secondary" className="w-full font-bold" icon={<Play className="w-4 h-4 text-emerald-500 fill-emerald-500" />}>
                Start Class Now
              </Button>
            </Link>
          </GlassCard>
        )}

        {/* Card 1 for Student: Info card */}
        {isStudent && (
          <GlassCard className="flex flex-col justify-between !p-6 space-y-6 border-sky-500/20">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-[16px] bg-sky-500/20 text-sky-500 flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Student Access</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                You can join class meetings using the room code shared by your faculty. Use the join form →
              </p>
            </div>
            <div className="p-3 rounded-[14px] bg-sky-500/10 border border-sky-500/20 text-xs text-sky-400 font-medium text-center">
              Ask your faculty for the meeting room code
            </div>
          </GlassCard>
        )}

        {/* Card 2: Join Meeting — Everyone */}
        <GlassCard hoverEffect className="flex flex-col justify-between !p-6 space-y-6">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-[16px] bg-primary-500/20 text-primary-500 flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              {isStudent ? 'Join Class Meeting' : 'Join Existing Room'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Enter a room code to join an active class meeting or conference.
            </p>
          </div>
          <form onSubmit={handleJoinMeeting} className="flex flex-col gap-2">
            <input
              type="text"
              required
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              placeholder={isStudent ? "Enter room code from faculty" : "e.g. cs101-ds-lec"}
              className="w-full glass-input text-sm text-slate-900 dark:text-white placeholder:text-slate-500 border-black/10 dark:border-white/15"
            />
            <Button type="submit" variant="primary" className="w-full" icon={<ArrowRight className="w-4 h-4" />}>
              Join Room
            </Button>
          </form>
        </GlassCard>

        {/* Card 3: Admin Panel shortcut / Stats */}
        {isAdmin ? (
          <GlassCard hoverEffect className="flex flex-col justify-between !p-6 space-y-6 border-rose-500/20">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-[16px] bg-rose-500/20 text-rose-400 flex items-center justify-center">
                <Settings2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Manage All Rooms</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                View all active class rooms, join any session, or delete rooms instantly from the Admin Panel.
              </p>
            </div>
            <Link to="/admin" className="w-full">
              <Button variant="secondary" className="w-full font-bold text-rose-500 border-rose-500/20" icon={<Shield className="w-4 h-4 text-rose-500" />}>
                Open Admin Panel
              </Button>
            </Link>
          </GlassCard>
        ) : (
          <GlassCard hoverEffect className="flex flex-col justify-between !p-6 space-y-6">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-[16px] bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Your Session Stats</h3>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-[14px] bg-black/10 dark:bg-white/5 border border-black/5 dark:border-white/5">
                  <span className="text-xs text-slate-400 font-semibold uppercase">Total Calls</span>
                  <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">24</p>
                </div>
                <div className="p-3 rounded-[14px] bg-black/10 dark:bg-white/5 border border-black/5 dark:border-white/5">
                  <span className="text-xs text-slate-400 font-semibold uppercase">Call Hours</span>
                  <p className="text-2xl font-extrabold text-primary-500 mt-0.5">18.4h</p>
                </div>
              </div>
            </div>
            <Link to="/history" className="w-full">
              <Button variant="ghost" className="w-full text-xs font-semibold border border-black/5 dark:border-white/10">
                View Detailed Call Logs &rarr;
              </Button>
            </Link>
          </GlassCard>
        )}
      </div>

      {/* Scheduled Meetings */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-['Outfit'] flex items-center gap-2">
            <Calendar className="w-6 h-6 text-primary-500" />
            {isStudent ? 'Upcoming Class Meetings' : 'Scheduled Class Rooms'}
          </h2>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Today's schedule</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sampleScheduledMeetings.map((mtg) => (
            <GlassCard key={mtg.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 !p-5 border-l-4 !border-l-primary-500">
              <div className="space-y-1">
                <span className="text-xs font-bold text-primary-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> {mtg.time}
                </span>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">{mtg.title}</h4>
                <p className="text-xs text-slate-500 font-medium">
                  Room Code: <strong>{mtg.code}</strong> • {mtg.attendees} students enrolled
                </p>
              </div>
              <Link to={`/join?code=${mtg.code}`}>
                <Button variant="secondary" size="sm" className="font-bold shadow-md">
                  Join Room
                </Button>
              </Link>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
