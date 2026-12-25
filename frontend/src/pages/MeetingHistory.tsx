import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { History, Calendar, Clock, Users, Search, Play, Award, FileText, ArrowUpRight } from 'lucide-react';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';

export const MeetingHistory: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'host' | 'participant'>('all');

  const sampleLogs = [
    {
      id: 'log-101',
      title: 'Q3 Design Architecture & UI Review',
      code: 'des-arch-rev',
      date: 'Aug 02, 2026',
      time: '3:00 PM - 4:15 PM',
      duration: '1h 15m',
      role: 'host',
      participants: 5,
      recordingAvailable: true
    },
    {
      id: 'log-102',
      title: 'WebRTC Mesh Signaling Sync',
      code: 'rtc-mesh-sync',
      date: 'Aug 01, 2026',
      time: '11:00 AM - 11:45 AM',
      duration: '45m',
      role: 'host',
      participants: 8,
      recordingAvailable: false
    },
    {
      id: 'log-103',
      title: 'Executive Product Roadmap Presentation',
      code: 'exec-prod-rdm',
      date: 'Jul 29, 2026',
      time: '2:00 PM - 3:30 PM',
      duration: '1h 30m',
      role: 'participant',
      participants: 24,
      recordingAvailable: true
    },
    {
      id: 'log-104',
      title: 'Weekly Engineering Standup',
      code: 'eng-sync-wed',
      date: 'Jul 26, 2026',
      time: '10:00 AM - 10:20 AM',
      duration: '20m',
      role: 'participant',
      participants: 12,
      recordingAvailable: false
    }
  ];

  const filteredLogs = sampleLogs.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === 'all' || item.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="min-h-[calc(100vh-5rem)] pt-8 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white font-['Outfit'] flex items-center gap-3">
            <History className="w-8 h-8 text-primary-500" /> Conference History & Archives
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Review your previous video meeting sessions, call durations, and exported recordings.
          </p>
        </div>

        <Link to="/create">
          <Button variant="primary" className="font-bold shadow-lg">
            New Meeting &rarr;
          </Button>
        </Link>
      </div>

      {/* Filter Bar */}
      <GlassCard className="!p-4 sm:!p-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title or room code..."
            className="w-full pl-11 pr-4 py-2.5 rounded-[14px] bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            onClick={() => setFilterRole('all')}
            className={`px-4 py-2 rounded-[12px] text-xs font-bold transition-all ${
              filterRole === 'all' ? 'bg-primary-600 text-white shadow-md' : 'bg-white/5 hover:bg-white/10 text-slate-400'
            }`}
          >
            All Sessions
          </button>
          <button
            onClick={() => setFilterRole('host')}
            className={`px-4 py-2 rounded-[12px] text-xs font-bold transition-all ${
              filterRole === 'host' ? 'bg-primary-600 text-white shadow-md' : 'bg-white/5 hover:bg-white/10 text-slate-400'
            }`}
          >
            Organized by Me (Host)
          </button>
          <button
            onClick={() => setFilterRole('participant')}
            className={`px-4 py-2 rounded-[12px] text-xs font-bold transition-all ${
              filterRole === 'participant' ? 'bg-primary-600 text-white shadow-md' : 'bg-white/5 hover:bg-white/10 text-slate-400'
            }`}
          >
            Joined as Peer
          </button>
        </div>
      </GlassCard>

      {/* Archive Timeline Cards */}
      <div className="space-y-4">
        {filteredLogs.length === 0 ? (
          <div className="py-20 text-center text-slate-500 space-y-3">
            <div className="w-16 h-16 rounded-[24px] bg-white/5 flex items-center justify-center mx-auto text-slate-400">
              <History className="w-8 h-8" />
            </div>
            <p className="text-base font-bold text-slate-400">No matching conference logs found</p>
            <p className="text-xs text-slate-500">Try refining your search text or switching the host role filter tab.</p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <GlassCard key={log.id} hoverEffect className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 !p-6 border-l-4 !border-l-indigo-500">
              
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> {log.date} ({log.time})
                  </span>
                  <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                    log.role === 'host' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  }`}>
                    {log.role === 'host' ? '👑 Host Organizer' : '👤 Invited Attendee'}
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white truncate">{log.title}</h3>
                
                <div className="flex flex-wrap items-center gap-6 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <span>Room ID: <strong className="text-slate-700 dark:text-slate-300 font-mono">{log.code}</strong></span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-slate-400" /> Duration: {log.duration}</span>
                  <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-slate-400" /> {log.participants} participants</span>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                {log.recordingAvailable && (
                  <Button variant="secondary" size="sm" className="font-bold text-xs" icon={<FileText className="w-4 h-4 text-emerald-400" />}>
                    View Recording
                  </Button>
                )}
                <Link to={`/join?code=${log.code}`} className="w-full sm:w-auto">
                  <Button variant="outline" size="sm" className="w-full sm:w-auto font-bold text-xs" icon={<ArrowUpRight className="w-4 h-4" />}>
                    Rejoin Room
                  </Button>
                </Link>
              </div>

            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
};

export default MeetingHistory;
