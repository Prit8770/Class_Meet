import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  User as UserIcon, Mail, Lock, ArrowRight, ShieldCheck,
  AlertCircle, GraduationCap, BookOpen, Shield, Clock, Globe,
  Hash, Phone, Layers, Grid
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRegistrationStore } from '../context/RegistrationStoreContext';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { GoogleAccountModal, GoogleAccount } from '../components/common/GoogleAccountModal';

type Role = 'student' | 'faculty';

export const Signup: React.FC = () => {
  const location = useLocation();
  const initialRole: Role = (location.state as { role?: Role } | null)?.role ?? 'student';
  const [role, setRole] = useState<Role>(initialRole);

  React.useEffect(() => {
    const passedRole = (location.state as { role?: Role } | null)?.role;
    if (passedRole) {
      setRole(passedRole);
    }
  }, [location.state]);

  // Student specific form state (all 7 required fields)
  const [enrollmentNo, setEnrollmentNo] = useState('');
  const [fullName, setFullName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [sem, setSem] = useState('Sem 1');
  const [division, setDivision] = useState('Div A');
  const [mobileNo, setMobileNo] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Faculty specific state
  const [facultyId, setFacultyId] = useState('');
  const [department, setDepartment] = useState('Computer Engineering');

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [requestSubmitted, setRequestSubmitted] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);

  const { submitRegistrationRequest } = useRegistrationStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify your confirm password.');
      return;
    }

    if (role === 'student') {
      if (!enrollmentNo) { setError('Please enter your Enrollment Number.'); return; }
      if (!rollNo) { setError('Please enter your Roll Number.'); return; }
      if (!mobileNo) { setError('Please enter your Mobile Number.'); return; }
    }

    setLoading(true);

    submitRegistrationRequest({
      fullName,
      email,
      password,
      role,
      enrollmentNo: role === 'student' ? enrollmentNo : undefined,
      rollNo: role === 'student' ? rollNo : undefined,
      sem: role === 'student' ? sem : undefined,
      division: role === 'student' ? division : undefined,
      mobileNo,
      facultyId: role === 'faculty' ? facultyId : undefined,
      department: role === 'faculty' ? department : undefined
    });

    setLoading(false);
    setRequestSubmitted(true);
  };

  const handleSelectGoogleAccount = (acc: GoogleAccount) => {
    setShowGoogleModal(false);
    setEmail(acc.email);
    setFullName(acc.name);

    submitRegistrationRequest({
      fullName: acc.name,
      email: acc.email,
      password: 'google-oauth-password',
      role,
      enrollmentNo,
      rollNo,
      sem,
      division,
      mobileNo,
      facultyId,
      department
    });

    setRequestSubmitted(true);
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-4 bg-gradient-mesh py-8">
      <div className="w-full max-w-xl animate-in fade-in slide-in-from-bottom-4 duration-400">

        {/* Role Tabs */}
        <div className="flex gap-1.5 mb-5 p-1.5 rounded-[20px] bg-black/10 dark:bg-white/5 border border-black/5 dark:border-white/10">
          {/* Student */}
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-[14px] text-sm font-bold transition-all duration-200 ${
              role === 'student'
                ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/30'
                : 'text-slate-500 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-white/5'
            }`}
          >
            <GraduationCap className={`w-4 h-4 ${role === 'student' ? 'text-sky-200' : ''}`} />
            Student Registration
          </button>
          {/* Faculty */}
          <button
            type="button"
            onClick={() => setRole('faculty')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-[14px] text-sm font-bold transition-all duration-200 ${
              role === 'faculty'
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                : 'text-slate-500 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-white/5'
            }`}
          >
            <BookOpen className={`w-4 h-4 ${role === 'faculty' ? 'text-emerald-200' : ''}`} />
            Faculty Registration
          </button>
          {/* Admin */}
          <Link
            to="/login"
            state={{ tab: 'admin' }}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-[14px] text-sm font-bold text-slate-500 dark:text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 dark:hover:text-rose-400 transition-all duration-200"
          >
            <Shield className="w-4 h-4" />
            Admin
          </Link>
        </div>

        <GlassCard className="!p-8 shadow-2xl border-white/10">

          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white font-['Outfit']">
              {role === 'student' ? 'Student Registration' : 'Faculty Registration'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Registration request will be reviewed & approved by Admin.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-[16px] bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {requestSubmitted ? (
            <div className="p-6 rounded-[20px] bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-center space-y-4 animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-500 flex items-center justify-center mx-auto">
                <Clock className="w-8 h-8 animate-pulse" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white font-['Outfit']">
                  Approval Request Sent!
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Your registration request for <strong className="text-amber-500 capitalize">{role}</strong> (<span className="text-slate-900 dark:text-white font-medium">{email}</span>) has been sent to the Admin.
                </p>
                {role === 'student' && enrollmentNo && (
                  <p className="text-xs text-slate-400 font-mono">
                    Enrollment No: <strong>{enrollmentNo}</strong> | Roll No: <strong>{rollNo}</strong> | {sem} ({division})
                  </p>
                )}
                <div className="p-3 rounded-[12px] bg-black/10 dark:bg-white/5 text-xs text-slate-500 dark:text-slate-400">
                  🛡️ Once the Admin approves your request, you can log in to your account.
                </div>
              </div>
              <Button
                variant="primary"
                onClick={() => navigate('/login')}
                className="w-full font-bold !bg-amber-600 hover:!bg-amber-700 border-amber-500/30 shadow-lg"
                icon={<ArrowRight className="w-4 h-4" />}
              >
                Go to Login Page
              </Button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Google Sign-Up Button */}
              <button
                type="button"
                onClick={() => setShowGoogleModal(true)}
                className="w-full py-3.5 px-4 rounded-[16px] bg-white dark:bg-slate-800 text-slate-800 dark:text-white font-bold text-sm border border-slate-300 dark:border-white/10 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all flex items-center justify-center gap-3"
              >
                <Globe className="w-5 h-5 text-indigo-500" />
                Continue with Google
              </button>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
                <span className="flex-shrink mx-4 text-xs text-slate-400 font-semibold uppercase tracking-wider">or fill details manually</span>
                <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
              </div>

              <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
                {/* Dummy inputs to block Chrome/Edge autofill */}
                <input type="text" name="fake_username" id="fake_username" style={{ display: 'none' }} tabIndex={-1} />
                <input type="password" name="fake_password" id="fake_password" style={{ display: 'none' }} tabIndex={-1} />

                {/* STUDENT FORM FIELDS */}
                {role === 'student' && (
                  <>
                    {/* Enrollment Number & Full Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                          Enrollment Number
                        </label>
                        <div className="relative flex items-center">
                          <Hash className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                          <input
                            type="text"
                            required
                            autoComplete="off"
                            value={enrollmentNo}
                            onChange={(e) => setEnrollmentNo(e.target.value)}
                            placeholder="Enter Enrollment Number"
                            className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none transition-all text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                          Student Name
                        </label>
                        <div className="relative flex items-center">
                          <UserIcon className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                          <input
                            type="text"
                            required
                            autoComplete="off"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Enter Student Full Name"
                            className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none transition-all text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Roll Number, SEM, Division */}
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                          Roll No.
                        </label>
                        <input
                          type="text"
                          required
                          autoComplete="off"
                          value={rollNo}
                          onChange={(e) => setRollNo(e.target.value)}
                          placeholder="Enter Roll No."
                          className="w-full px-3.5 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none text-slate-900 dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                          SEM
                        </label>
                        <select
                          value={sem}
                          onChange={(e) => setSem(e.target.value)}
                          className="w-full px-3 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-bold focus:ring-2 focus:ring-sky-500 focus:outline-none text-slate-900 dark:text-white cursor-pointer"
                        >
                          {['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'].map((s) => (
                            <option key={s} value={s} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{s}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                          Division
                        </label>
                        <select
                          value={division}
                          onChange={(e) => setDivision(e.target.value)}
                          className="w-full px-3 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-bold focus:ring-2 focus:ring-sky-500 focus:outline-none text-slate-900 dark:text-white cursor-pointer"
                        >
                          {['Div A', 'Div B', 'Div C', 'Div D'].map((d) => (
                            <option key={d} value={d} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{d}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Mobile Number & Gmail */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                          Mobile Number
                        </label>
                        <div className="relative flex items-center">
                          <Phone className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                          <input
                            type="tel"
                            required
                            autoComplete="off"
                            value={mobileNo}
                            onChange={(e) => setMobileNo(e.target.value)}
                            placeholder="Enter Mobile Number"
                            className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none transition-all text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                          Student Gmail
                        </label>
                        <div className="relative flex items-center">
                          <Mail className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                          <input
                            type="email"
                            required
                            autoComplete="off"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter Gmail Address"
                            className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none transition-all text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* FACULTY FORM FIELDS */}
                {role === 'faculty' && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                          Faculty / Employee ID
                        </label>
                        <div className="relative flex items-center">
                          <Hash className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                          <input
                            type="text"
                            required
                            autoComplete="off"
                            value={facultyId}
                            onChange={(e) => setFacultyId(e.target.value)}
                            placeholder="Enter Faculty ID (e.g. FAC101)"
                            className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                          Faculty Full Name
                        </label>
                        <div className="relative flex items-center">
                          <UserIcon className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                          <input
                            type="text"
                            required
                            autoComplete="off"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Enter Faculty Full Name"
                            className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                          Department
                        </label>
                        <input
                          type="text"
                          required
                          autoComplete="off"
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          placeholder="Enter Department"
                          className="w-full px-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-900 dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                          Mobile Number
                        </label>
                        <div className="relative flex items-center">
                          <Phone className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                          <input
                            type="tel"
                            required
                            autoComplete="off"
                            value={mobileNo}
                            onChange={(e) => setMobileNo(e.target.value)}
                            placeholder="Enter Mobile Number"
                            className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                        Faculty Gmail / Personal Email
                      </label>
                      <div className="relative flex items-center">
                        <Mail className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                        <input
                          type="email"
                          required
                          autoComplete="off"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter Gmail Address"
                          className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* Password & Confirm Password */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                      Password
                    </label>
                    <div className="relative flex items-center">
                      <Lock className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                      <input
                        type="password"
                        required
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-primary-500 focus:outline-none transition-all text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative flex items-center">
                      <Lock className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                      <input
                        type="password"
                        required
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-primary-500 focus:outline-none transition-all text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    isLoading={loading}
                    className={`w-full font-bold shadow-lg ${role === 'student' ? '!bg-sky-600 hover:!bg-sky-700 shadow-sky-500/30' : '!bg-emerald-600 hover:!bg-emerald-700 shadow-emerald-500/30'}`}
                    icon={<ShieldCheck className="w-5 h-5" />}
                  >
                    Submit {role === 'student' ? 'Student' : 'Faculty'} Approval Request
                  </Button>
                </div>
              </form>
            </div>
          )}

          <div className="mt-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link
              to="/login"
              state={{ tab: role }}
              className={`font-bold hover:underline inline-flex items-center gap-1 ${role === 'faculty' ? 'text-emerald-500' : 'text-sky-500'}`}
            >
              Sign in as {role === 'faculty' ? 'Faculty' : 'Student'} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </GlassCard>
      </div>

      {/* Google Account Picker Modal */}
      <GoogleAccountModal
        isOpen={showGoogleModal}
        onClose={() => setShowGoogleModal(false)}
        onSelectAccount={handleSelectGoogleAccount}
      />
    </div>
  );
};

export default Signup;
