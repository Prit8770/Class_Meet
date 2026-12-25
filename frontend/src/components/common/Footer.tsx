import React from 'react';
import { useLocation } from 'react-router-dom';
import { GraduationCap, ShieldCheck, Zap, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  const location = useLocation();

  if (location.pathname.startsWith('/room/')) return null;

  return (
    <footer className="w-full bg-navy-900 dark:bg-navy-950 border-t border-white/10 py-10 text-white/50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">

          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-primary-500 flex items-center justify-center shadow-glow-amber">
              <GraduationCap className="w-5 h-5 text-navy-800" />
            </div>
            <span className="font-display font-extrabold text-lg text-white">
              Class<span className="text-primary-400">Meet</span>
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold flex items-center gap-1.5 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              Signaling Active
            </span>
          </div>

          {/* Feature badges */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-medium text-white/50">
            <span className="flex items-center gap-1.5 hover:text-primary-400 transition-colors cursor-pointer">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> End-to-End Encryption Capable
            </span>
            <span className="flex items-center gap-1.5 hover:text-primary-400 transition-colors cursor-pointer">
              <Zap className="w-4 h-4 text-primary-400" /> Low Latency WebRTC Mesh
            </span>
          </div>

          {/* Credits */}
          <div className="text-xs text-center md:text-right text-white/30">
            <p>© 2026 ClassMeet. All rights reserved.</p>
            <p className="mt-1 flex items-center justify-center md:justify-end gap-1">
              Built with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for global education.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
