import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Video, Sun, Moon, LogOut, User, Settings, History, Menu, X,
  PlusCircle, LogIn, Crown, BookOpen, GraduationCap, Shield
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from './Button';

const roleMeta = {
  admin:   { label: 'Admin',   Icon: Crown,         chipClass: 'bg-rose-500/20 text-rose-400 border-rose-500/30' },
  faculty: { label: 'Faculty', Icon: BookOpen,       chipClass: 'bg-primary-500/20 text-primary-600 dark:text-primary-400 border-primary-500/30' },
  student: { label: 'Student', Icon: GraduationCap,  chipClass: 'bg-navy-500/20 text-navy-300 border-navy-400/30' },
};

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, isAdmin, isFaculty, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen]       = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  if (location.pathname.startsWith('/room/')) return null;

  const handleLogout = async () => {
    await logout();
    setProfileDropdownOpen(false);
    navigate('/');
  };

  const role     = user?.role ?? 'student';
  const roleInfo = roleMeta[role];
  const RoleIcon = roleInfo.Icon;

  return (
    <header className="sticky top-0 z-40 w-full bg-navy-800 dark:bg-navy-950 border-b border-white/10 transition-colors shadow-glow-navy">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[70px] flex items-center justify-between">

        {/* ── Brand ─────────────────────────────── */}
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-[12px] bg-primary-500 flex items-center justify-center shadow-glow-amber group-hover:scale-105 transition-transform">
            <GraduationCap className="w-5 h-5 text-navy-800" />
          </div>
          <span className="font-display text-xl font-black tracking-tight text-white">
            Class<span className="text-primary-400">Meet</span>
          </span>
        </Link>

        {/* ── Desktop Nav ───────────────────────── */}
        <nav className="hidden md:flex items-center gap-7 font-medium text-sm text-white/60">
          <Link to="/join"      className="hover:text-primary-400 transition-colors">Join Meeting</Link>
          {isAuthenticated && (
            <>
              <Link to="/dashboard" className="hover:text-primary-400 transition-colors">Dashboard</Link>
              <Link to="/history"   className="hover:text-primary-400 transition-colors">History</Link>
              {isAdmin && (
                <Link to="/admin" className="flex items-center gap-1.5 text-rose-400 hover:text-rose-300 font-semibold transition-colors">
                  <Shield className="w-4 h-4" /> Admin Panel
                </Link>
              )}
            </>
          )}
        </nav>

        {/* ── Desktop Actions ────────────────────── */}
        <div className="hidden md:flex items-center gap-3">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-[10px] bg-white/10 text-white/70 hover:bg-white/20 hover:scale-105 transition-all"
            aria-label="Toggle Theme"
          >
            {theme === 'dark'
              ? <Sun  className="w-4 h-4 text-primary-400" />
              : <Moon className="w-4 h-4 text-white/80" />}
          </button>

          {isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 p-1.5 pl-3 rounded-[14px] border border-white/15 hover:bg-white/10 transition-all"
              >
                <span className={`hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${roleInfo.chipClass}`}>
                  <RoleIcon className="w-3 h-3" />
                  {roleInfo.label}
                </span>
                <span className="text-sm font-semibold truncate max-w-[200px] text-white">
                  {user.fullName}
                </span>
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="w-8 h-8 rounded-[10px] object-cover bg-primary-500/30 border border-white/20"
                />
              </button>

              {/* Profile Dropdown */}
              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-navy-card border border-white/10 rounded-[16px] shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-3 border-b border-white/10">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${roleInfo.chipClass}`}>
                        <RoleIcon className="w-3 h-3" />
                        {roleInfo.label}
                      </span>
                    </div>
                    <p className="text-xs text-white/40 font-normal">Signed in as</p>
                    <p className="text-sm font-semibold truncate text-white">{user.email || 'Guest Member'}</p>
                  </div>

                  {isFaculty && (
                    <Link
                      to="/create"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:bg-primary-500/10 hover:text-primary-400 transition-colors"
                    >
                      <PlusCircle className="w-4 h-4" /> New Class Room
                    </Link>
                  )}

                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10 transition-colors font-semibold"
                    >
                      <Shield className="w-4 h-4" /> Admin Panel
                    </Link>
                  )}

                  <Link to="/profile"  onClick={() => setProfileDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:bg-primary-500/10 hover:text-primary-400 transition-colors">
                    <User    className="w-4 h-4" /> My Profile
                  </Link>
                  <Link to="/settings" onClick={() => setProfileDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:bg-primary-500/10 hover:text-primary-400 transition-colors">
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                  <Link to="/history"  onClick={() => setProfileDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:bg-primary-500/10 hover:text-primary-400 transition-colors">
                    <History  className="w-4 h-4" /> Meeting History
                  </Link>

                  <div className="border-t border-white/10 my-1" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10 transition-colors text-left font-medium"
                  >
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" size="sm" icon={<LogIn className="w-4 h-4" />}
                  className="text-white/70 hover:text-white hover:bg-white/10"
                >
                  Log In
                </Button>
              </Link>
              <Link to="/signup">
                <Button variant="primary" size="sm">Get Started</Button>
              </Link>
            </div>
          )}
        </div>

        {/* ── Mobile toggle ─────────────────────── */}
        <div className="flex md:hidden items-center gap-2">
          <button onClick={toggleTheme} className="p-2 rounded-xl bg-white/10 text-white/70">
            {theme === 'dark'
              ? <Sun  className="w-5 h-5 text-primary-400" />
              : <Moon className="w-5 h-5 text-white/80" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-white/10 text-white/70"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* ── Mobile Menu ───────────────────────────── */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-navy-card border-t border-white/10 p-4 space-y-3">
          <Link to="/join" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-white/70 hover:text-primary-400 transition-colors">Join Meeting</Link>
          {isAuthenticated ? (
            <>
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${roleInfo.chipClass}`}>
                <RoleIcon className="w-3.5 h-3.5" />
                {roleInfo.label}
              </div>
              <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-white/70 hover:text-primary-400 transition-colors">Dashboard</Link>
              {isFaculty && (
                <Link to="/create" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-white/70 hover:text-primary-400 transition-colors">Create Class Room</Link>
              )}
              {isAdmin && (
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-bold text-rose-400">Admin Panel</Link>
              )}
              <Link to="/profile"  onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-white/70 hover:text-primary-400 transition-colors">Profile</Link>
              <Link to="/settings" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-white/70 hover:text-primary-400 transition-colors">Settings</Link>
              <Link to="/history"  onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-white/70 hover:text-primary-400 transition-colors">History</Link>
              <button
                onClick={handleLogout}
                className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 text-rose-400 font-semibold bg-rose-500/10 rounded-[12px]"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="secondary" className="w-full">Log In</Button>
              </Link>
              <Link to="/signup" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" className="w-full">Get Started Free</Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
