import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Video, Shield, Zap, Sparkles, ArrowRight, CheckCircle, Lock,
  Users, MonitorUp, GraduationCap, TrendingUp
} from 'lucide-react';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { useAuth } from '../context/AuthContext';

/* ─── feature data ─────────────────────────────────────── */
const features = [
  {
    icon: Zap,
    title: 'Ultra-Low Latency WebRTC',
    desc: 'Direct P2P mesh audio & video transmission ensures crisp HD streams without audio clipping or awkward lags.',
    highlight: false,
  },
  {
    icon: Lock,
    title: 'Robust Host Governance',
    desc: 'Take complete command with instant Room Lock, Mute All, participant removal, and screen-sharing permissions.',
    highlight: true,  // amber card
  },
  {
    icon: Users,
    title: 'Rich Chat & File Storage',
    desc: 'Share high-res images & PDF reports live via Supabase Storage with instant one-click download access.',
    highlight: false,
  },
  {
    icon: MonitorUp,
    title: 'Screen Sharing & Recording',
    desc: 'Broadcast your entire screen or a single window with HD recording saved automatically to your history.',
    highlight: false,
  },
  {
    icon: Shield,
    title: 'Secure & Reliable',
    desc: 'Enterprise-grade auth with row-level security, end-to-end capable encryption, and 99.9% uptime guarantee.',
    highlight: true,  // amber card
  },
  {
    icon: TrendingUp,
    title: 'Analytics Dashboard',
    desc: 'Track attendance, session duration, and participant insights with beautiful real-time visualisations.',
    highlight: false,
  },
];

/* ─── stats ─────────────────────────────────────────────── */
const stats = [
  { value: '99.9%', label: 'Uptime Guarantee' },
  { value: '50K+',  label: 'Sessions Hosted' },
  { value: 'HD',    label: 'Video Quality' },
];

export const Landing: React.FC = () => {
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleQuickJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCodeInput.trim()) {
      navigate(`/join?code=${encodeURIComponent(roomCodeInput.trim())}`);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">

      {/* ── Hero — deep navy background ─────────────────── */}
      <section className="bg-hero-navy relative overflow-hidden">
        {/* ambient glow spots */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary-500/10 rounded-full filter blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-navy-700/40 rounded-full filter blur-[80px] pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">

          {/* Logo mark */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex justify-center mb-6"
          >
            <div className="w-20 h-20 rounded-[22px] bg-primary-500 flex items-center justify-center shadow-glow-amber">
              <GraduationCap className="w-10 h-10 text-navy-800" />
            </div>
          </motion.div>

          {/* Brand name */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-7xl font-black tracking-tight text-white mb-2"
          >
            Class<span className="text-amber-gradient">Meet</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-lg sm:text-xl font-medium text-white/70 mb-4"
          >
            Next-Generation Video Conferencing Platform
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-sm sm:text-base text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Bring teams and classrooms together with ultra-HD WebRTC audio/video, interactive host governance,
            real-time file sharing, and immersive virtual studio blur.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10"
          >
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button variant="primary" size="lg" icon={<Video className="w-5 h-5" />}>
                  Go to My Dashboard
                </Button>
              </Link>
            ) : (
              <Link to="/signup">
                <Button variant="primary" size="lg" icon={<Sparkles className="w-5 h-5" />}>
                  Get Started Free
                </Button>
              </Link>
            )}

            <form onSubmit={handleQuickJoin} className="flex items-center">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value)}
                  placeholder="Enter meeting code…"
                  className="w-64 bg-white/10 border-2 border-white/20 rounded-[12px] px-4 py-3.5 text-sm font-medium text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 pr-20 transition-all"
                />
                <button
                  type="submit"
                  className="absolute right-2 px-4 py-1.5 bg-white/15 hover:bg-white/25 text-white rounded-[10px] font-bold text-xs transition-all active:scale-95"
                >
                  Join
                </button>
              </div>
            </form>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-6 text-xs text-white/50 font-semibold"
          >
            <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-primary-400" /> No Downloads Required</span>
            <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-primary-400" /> Free HD Recording</span>
            <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-primary-400" /> Row Level Security</span>
          </motion.div>
        </div>

        {/* ── Stats bar ────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="relative z-10 max-w-3xl mx-auto px-4 pb-16"
        >
          <div className="grid grid-cols-3 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="stat-card p-5 text-center">
                <p className="text-3xl sm:text-4xl font-black text-primary-400">{s.value}</p>
                <p className="text-xs text-white/60 mt-1 font-medium">{s.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── Features section — white bg ─────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-light-bg dark:bg-dark-bg">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-3xl sm:text-4xl font-black text-light-text dark:text-white"
            >
              Everything You Need in One Platform
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-light-muted dark:text-slate-400 mt-3 text-sm sm:text-base"
            >
              Powerful features designed for modern classrooms &amp; enterprise teams
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className={f.highlight ? 'card-amber' : 'card-navy'}
              >
                <div className={`w-11 h-11 rounded-[12px] flex items-center justify-center mb-4 ${
                  f.highlight
                    ? 'bg-navy-800/30 text-navy-800'
                    : 'bg-primary-500/20 text-primary-400'
                }`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className={`text-lg font-bold mb-2 ${f.highlight ? 'text-navy-800' : 'text-white'}`}>
                  {f.title}
                </h3>
                <p className={`text-sm leading-relaxed ${f.highlight ? 'text-navy-700' : 'text-white/60'}`}>
                  {f.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────── */}
      <section className="bg-hero-navy py-16 px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mx-auto"
        >
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
            Ready to Transform Your<br />
            <span className="text-amber-gradient">Virtual Classroom?</span>
          </h2>
          <p className="text-white/50 mb-8 text-sm">
            Join thousands of educators and students already using ClassMeet for seamless online learning.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button variant="primary" size="lg" icon={<ArrowRight className="w-5 h-5" />}>
                  Open Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/signup">
                  <Button variant="primary" size="lg" icon={<ArrowRight className="w-5 h-5" />}>
                    Start Free — No Credit Card
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="secondary" size="lg">
                    Sign In
                  </Button>
                </Link>
              </>
            )}
          </div>
        </motion.div>
      </section>
    </div>
  );
};

export default Landing;
