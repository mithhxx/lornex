import { useState } from 'react';
import axios from 'axios';
import { useGoogleLogin } from '@react-oauth/google';
import { motion, AnimatePresence, useMotionValue, useSpring, useMotionTemplate } from 'framer-motion';
import { API_BASE } from './config';
import {
  Mail,
  Lock,
  X,
  Smartphone,
  ArrowRight,
  ArrowLeft,
  User,
  ShoppingBag,
  CreditCard,
  Sparkles,
  Gift,
  Tag,
  ShieldCheck,
  KeyRound
} from 'lucide-react';

const AuthModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const [authMode, setAuthMode] = useState('email'); // 'email' | 'mobile' | 'forgot'
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', referralCode: '' });

  // Mobile OTP States
  const [mobileNumber, setMobileNumber] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [demoOtpHint, setDemoOtpHint] = useState('');

  // Forgot Password States
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [demoResetHint, setDemoResetHint] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const cursorX = useMotionValue(-500);
  const cursorY = useMotionValue(-500);

  const smoothCursorX = useSpring(cursorX, { stiffness: 300, damping: 30 });
  const smoothCursorY = useSpring(cursorY, { stiffness: 300, damping: 30 });

  const backgroundSpotlight = useMotionTemplate`radial-gradient(500px circle at ${smoothCursorX}px ${smoothCursorY}px, rgba(6, 182, 212, 0.28), rgba(168, 85, 247, 0.14), transparent 80%)`;

  const handleMouseMove = (e) => {
    cursorX.set(e.clientX);
    cursorY.set(e.clientY);
  };

  const handleMouseLeave = () => {
    cursorX.set(-500);
    cursorY.set(-500);
  };

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.92, y: 24 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 160,
        damping: 18,
        staggerChildren: 0.06,
      },
    },
    exit: { opacity: 0, scale: 0.94, y: 16, transition: { duration: 0.18 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.25, ease: 'easeOut' },
    },
  };

  const floatVariant = (duration, yRange, rotateRange, delay = 0) => ({
    y: [-yRange, yRange, -yRange],
    rotate: [-rotateRange, rotateRange, -rotateRange],
    transition: {
      duration,
      repeat: Infinity,
      ease: 'easeInOut',
      delay,
    },
  });

  const resetAndClose = () => {
    setAuthMode('email');
    setOtpSent(false);
    setOtp('');
    setDemoOtpHint('');
    setResetSent(false);
    setResetCode('');
    setNewPassword('');
    setDemoResetHint('');
    setErrorMsg('');
    onClose();
  };

  // 1. Google Login connected to Backend (/api/users/google-login)
  const loginWithGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setLoading(true);
        setErrorMsg('');
        const res = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });

        const backendRes = await axios.post(`${API_BASE}/api/users/google-login`, {
          name: res.data.name || 'Lornex User',
          email: res.data.email,
          googleId: res.data.sub,
          profilePicture: res.data.picture,
        });

        localStorage.setItem('userInfo', JSON.stringify(backendRes.data));
        onLoginSuccess(backendRes.data);
        resetAndClose();
      } catch (err) {
        setErrorMsg(err.response?.data?.message || 'Google login failed. Check backend connection.');
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      setErrorMsg('Google Sign-In was cancelled or failed.');
    },
  });

  const handleGoogleButtonClick = () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || clientId.includes('lornexfallback')) {
      setErrorMsg('Google Client ID is missing in Netlify Environment Variables (VITE_GOOGLE_CLIENT_ID).');
      return;
    }
    loginWithGoogle();
  };

  // 2. Email & Password Login / Register
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const endpoint = isLogin ? '/api/users/login' : '/api/users/register';
      const payload = isLogin
        ? { email: formData.email, password: formData.password }
        : {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            referralCode: formData.referralCode,
          };

      const res = await axios.post(`${API_BASE}${endpoint}`, payload);
      localStorage.setItem('userInfo', JSON.stringify(res.data));
      onLoginSuccess(res.data);
      resetAndClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Authentication failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // 3. Mobile OTP Send & Verify
  const handleMobileSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      if (!otpSent) {
        if (!/^\d{10}$/.test(mobileNumber.trim())) {
          setErrorMsg('Please enter a valid 10-digit mobile number.');
          setLoading(false);
          return;
        }
        const res = await axios.post(`${API_BASE}/api/users/send-otp`, {
          mobile: mobileNumber.trim(),
        });
        if (res.data?.success === false) {
          throw new Error(res.data.message || 'Could not send OTP.');
        }
        setOtpSent(true);
        if (res.data?.demoOtp) setDemoOtpHint(res.data.demoOtp);
        setLoading(false);
        return;
      }

      if (!/^\d{6}$/.test(otp.trim())) {
        setErrorMsg('Please enter the 6-digit OTP sent to your mobile.');
        setLoading(false);
        return;
      }

      const verifyRes = await axios.post(`${API_BASE}/api/users/verify-otp`, {
        mobile: mobileNumber.trim(),
        otp: otp.trim(),
      });
      if (verifyRes.data?.success === false) {
        throw new Error(verifyRes.data.message || 'OTP verification failed.');
      }

      const authenticatedUser = verifyRes.data?.user || verifyRes.data;
      localStorage.setItem('userInfo', JSON.stringify(authenticatedUser));
      onLoginSuccess(authenticatedUser);
      resetAndClose();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          (err.request
            ? 'Could not reach the OTP service. Check backend availability and CORS.'
            : err.message || 'OTP request failed.')
      );
    } finally {
      setLoading(false);
    }
  };

  // 4. Forgot / Reset Password
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      if (!resetSent) {
        const res = await axios.post(`${API_BASE}/api/users/forgot-password`, {
          email: resetEmail.trim(),
        });
        setResetSent(true);
        if (res.data?.demoResetCode) setDemoResetHint(res.data.demoResetCode);
      } else {
        await axios.post(`${API_BASE}/api/users/reset-password`, {
          email: resetEmail.trim(),
          resetCode: resetCode.trim(),
          newPassword,
        });
        alert('Password reset successful! Please sign in with your new password.');
        setAuthMode('email');
        setIsLogin(true);
        setResetSent(false);
        setResetCode('');
        setNewPassword('');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to process password reset');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={resetAndClose}
          className="fixed inset-0 bg-[#03060f]/90 backdrop-blur-md"
        />

        <motion.div
          style={{ background: backgroundSpotlight }}
          className="hidden md:block fixed inset-0 pointer-events-none z-0"
        />

        <motion.div
          animate={{
            scale: [1, 1.35, 1],
            opacity: [0.3, 0.55, 0.3],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
          className="hidden sm:block fixed w-[650px] h-[650px] bg-gradient-to-tr from-cyan-500/25 via-blue-600/20 to-purple-600/30 rounded-full blur-[130px] pointer-events-none"
        />

        <motion.div
          initial={{ opacity: 0, x: -60 }}
          animate={{ opacity: 1, x: 0, ...floatVariant(3.8, 20, 14, 0) }}
          className="hidden md:flex fixed top-[15%] left-[17%] z-10 p-5 rounded-3xl bg-white/10 backdrop-blur-xl border border-cyan-300/50 shadow-[0_0_45px_rgba(6,182,212,0.5)] pointer-events-none"
        >
          <ShoppingBag className="w-11 h-11 text-cyan-300 drop-shadow-[0_0_12px_rgba(6,182,212,0.9)]" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0, ...floatVariant(4.5, 22, -14, 0.4) }}
          className="hidden md:flex fixed bottom-[17%] right-[17%] z-10 p-5 rounded-3xl bg-white/10 backdrop-blur-xl border border-purple-300/50 shadow-[0_0_45px_rgba(168,85,247,0.5)] pointer-events-none"
        >
          <CreditCard className="w-11 h-11 text-purple-300 drop-shadow-[0_0_12px_rgba(168,85,247,0.9)]" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0, ...floatVariant(5, 16, 18, 0.8) }}
          className="hidden md:flex fixed top-[19%] right-[21%] z-10 p-4 rounded-2xl bg-white/10 backdrop-blur-xl border border-blue-300/50 shadow-[0_0_35px_rgba(59,130,246,0.45)] pointer-events-none"
        >
          <Gift className="w-8 h-8 text-blue-300" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0, ...floatVariant(4.6, 18, -16, 1.2) }}
          className="hidden md:flex fixed bottom-[21%] left-[20%] z-10 p-4 rounded-2xl bg-white/10 backdrop-blur-xl border border-emerald-300/40 shadow-[0_0_35px_rgba(16,185,129,0.4)] pointer-events-none"
        >
          <Tag className="w-8 h-8 text-emerald-300" />
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="relative z-20 w-full max-w-md max-h-[92dvh] overflow-y-auto p-5 sm:p-8 rounded-3xl bg-[#0b1120] border border-cyan-400/40 shadow-[0_0_70px_rgba(6,182,212,0.35)] text-white transform-gpu"
        >
          <motion.div
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'linear', repeatDelay: 0.8 }}
            className="absolute top-0 left-0 w-1/2 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent pointer-events-none"
          />
          <motion.div
            animate={{ x: ['200%', '-100%'] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'linear', repeatDelay: 0.8 }}
            className="absolute bottom-0 left-0 w-1/2 h-[2px] bg-gradient-to-r from-transparent via-purple-400 to-transparent pointer-events-none"
          />

          <motion.button
            whileHover={{ rotate: 90, scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            type="button"
            aria-label="Close modal"
            onClick={resetAndClose}
            className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-gray-200 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </motion.button>

          <motion.div variants={itemVariants} className="text-center mb-5 sm:mb-6">
            <div className="inline-flex items-center gap-2 justify-center">
              <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 text-cyan-400 animate-spin" style={{ animationDuration: '5s' }} />
              <h2 className="text-3xl sm:text-4xl font-black tracking-widest bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                LORNEX
              </h2>
            </div>
            <p className="text-gray-200 text-sm sm:text-base font-medium mt-1.5 sm:mt-2">
              {authMode === 'forgot'
                ? 'Reset your account password'
                : authMode === 'mobile'
                ? otpSent
                  ? `Enter OTP sent to +91 ${mobileNumber}`
                  : 'Sign in quickly using your mobile number'
                : isLogin
                ? 'Welcome back! Sign in to continue'
                : 'Create an account & earn referral rewards'}
            </p>
          </motion.div>

          {errorMsg && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-red-500/15 border border-red-400/50 text-red-300 text-xs sm:text-sm font-semibold text-center">
              {errorMsg}
            </div>
          )}

          {authMode === 'forgot' ? (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 sm:top-4 w-5 h-5 text-cyan-400" />
                <input
                  type="email"
                  autoComplete="email"
                  disabled={resetSent}
                  placeholder="Registered Email Address"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 sm:py-3.5 rounded-xl bg-[#050811] border-2 border-white/20 text-white placeholder-gray-400 text-base font-semibold focus:border-cyan-400 focus:outline-none disabled:opacity-60"
                />
              </div>

              {resetSent && (
                <>
                  <div className="relative">
                    <KeyRound className="absolute left-4 top-3.5 sm:top-4 w-5 h-5 text-purple-400" />
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="6-Digit Reset Code"
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 sm:py-3.5 rounded-xl bg-[#050811] border-2 border-purple-400/60 text-white placeholder-gray-400 text-base font-bold focus:outline-none"
                    />
                  </div>
                  {demoResetHint && (
                    <p className="text-xs text-cyan-300 font-bold text-center">
                      Demo Reset Code: {demoResetHint}
                    </p>
                  )}
                  <div className="relative">
                    <Lock className="absolute left-4 top-3.5 sm:top-4 w-5 h-5 text-cyan-400" />
                    <input
                      type="password"
                      autoComplete="new-password"
                      placeholder="New Password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 sm:py-3.5 rounded-xl bg-[#050811] border-2 border-white/20 text-white placeholder-gray-400 text-base font-semibold focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 font-bold text-base sm:text-lg text-white cursor-pointer active:scale-95 transition-transform disabled:opacity-60"
              >
                {loading ? 'Please wait...' : resetSent ? 'Update Password' : 'Send Reset Code'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('email');
                  setResetSent(false);
                  setErrorMsg('');
                }}
                className="w-full py-2 text-sm font-bold text-cyan-300 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Sign In
              </button>
            </form>
          ) : authMode === 'mobile' ? (
            <form onSubmit={handleMobileSubmit} className="space-y-4 sm:space-y-5">
              <motion.div variants={itemVariants} className="relative group">
                <div className="absolute left-4 top-3 sm:top-3.5 flex items-center gap-1.5 text-purple-400 font-bold text-base sm:text-lg select-none">
                  <Smartphone className="w-5 h-5" />
                  <span>+91</span>
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={10}
                  disabled={otpSent}
                  placeholder="10-digit Mobile Number"
                  required
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                  className="w-full pl-24 pr-4 py-3 sm:py-3.5 rounded-xl bg-[#050811] border-2 border-white/20 text-white placeholder-gray-400 text-base sm:text-lg font-semibold tracking-wider focus:border-purple-400 focus:outline-none transition-colors disabled:opacity-60"
                />
              </motion.div>

              {otpSent && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative group"
                >
                  <ShieldCheck className="absolute left-4 top-3.5 sm:top-4 w-5 h-5 text-cyan-400" />
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    className="w-full pl-12 pr-4 py-3 sm:py-3.5 rounded-xl bg-[#050811] border-2 border-cyan-400/60 text-white placeholder-gray-400 text-base sm:text-lg font-bold tracking-[0.25em] focus:border-cyan-400 focus:outline-none transition-colors"
                  />
                  <div className="flex justify-between items-center mt-2 text-xs text-gray-300 px-1">
                    <span className="text-cyan-300 font-bold">
                      {demoOtpHint ? `OTP: ${demoOtpHint}` : 'Enter received OTP'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtp('');
                        setDemoOtpHint('');
                      }}
                      className="text-purple-300 font-bold hover:underline cursor-pointer"
                    >
                      Change Number
                    </button>
                  </div>
                </motion.div>
              )}

              <motion.button
                variants={itemVariants}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                type="submit"
                disabled={loading}
                className="w-full py-3.5 sm:py-4 rounded-xl bg-gradient-to-r from-purple-600 via-blue-500 to-cyan-500 font-bold text-base sm:text-lg text-white flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Verifying...' : otpSent ? 'Verify & Sign In' : 'Send OTP'} <ArrowRight className="w-5 h-5" />
              </motion.button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('email');
                  setOtpSent(false);
                  setOtp('');
                  setErrorMsg('');
                }}
                className="w-full py-2 text-sm font-bold text-cyan-300 hover:text-cyan-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Email & Password
              </button>
            </form>
          ) : (
            <form onSubmit={handleEmailSubmit} className="space-y-3.5 sm:space-y-4">
              {!isLogin && (
                <motion.div variants={itemVariants} className="relative group">
                  <User className="absolute left-4 top-3.5 sm:top-4 w-5 h-5 text-cyan-400 group-focus-within:text-cyan-300 transition-colors" />
                  <input
                    type="text"
                    autoComplete="name"
                    placeholder="Full Name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 sm:py-3.5 rounded-xl bg-[#050811] border-2 border-white/20 text-white placeholder-gray-400 text-base font-semibold tracking-wide focus:border-cyan-400 focus:outline-none transition-colors"
                  />
                </motion.div>
              )}

              <motion.div variants={itemVariants} className="relative group">
                <Mail className="absolute left-4 top-3.5 sm:top-4 w-5 h-5 text-cyan-400 group-focus-within:text-cyan-300 transition-colors" />
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="Email Address"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 sm:py-3.5 rounded-xl bg-[#050811] border-2 border-white/20 text-white placeholder-gray-400 text-base font-semibold tracking-wide focus:border-cyan-400 focus:outline-none transition-colors"
                />
              </motion.div>

              <motion.div variants={itemVariants} className="relative group">
                <Lock className="absolute left-4 top-3.5 sm:top-4 w-5 h-5 text-cyan-400 group-focus-within:text-cyan-300 transition-colors" />
                <input
                  type="password"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  placeholder="Password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 sm:py-3.5 rounded-xl bg-[#050811] border-2 border-white/20 text-white placeholder-gray-400 text-base font-semibold tracking-wide focus:border-cyan-400 focus:outline-none transition-colors"
                />
              </motion.div>

              {!isLogin && (
                <motion.div variants={itemVariants} className="relative group">
                  <Gift className="absolute left-4 top-3.5 w-5 h-5 text-purple-400" />
                  <input
                    type="text"
                    placeholder="Referral Code (Optional)"
                    value={formData.referralCode}
                    onChange={(e) => setFormData({ ...formData, referralCode: e.target.value.toUpperCase() })}
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-[#050811] border border-white/20 text-white placeholder-gray-400 text-sm font-bold uppercase focus:border-purple-400 focus:outline-none"
                  />
                </motion.div>
              )}

              {isLogin && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('forgot');
                      setErrorMsg('');
                    }}
                    className="text-xs font-bold text-cyan-300 hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              <motion.button
                variants={itemVariants}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                type="submit"
                disabled={loading}
                className="w-full py-3.5 sm:py-4 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 font-bold text-base sm:text-lg text-white flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Sign Up'} <ArrowRight className="w-5 h-5" />
              </motion.button>
            </form>
          )}

          {authMode !== 'forgot' && (
            <>
              <motion.div variants={itemVariants} className="flex items-center my-4 sm:my-5">
                <div className="flex-grow border-t border-white/20"></div>
                <span className="px-3 text-xs font-bold text-gray-300 uppercase tracking-wider">Or continue with</span>
                <div className="flex-grow border-t border-white/20"></div>
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-2.5 sm:space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02, borderColor: 'rgba(6,182,212,0.6)' }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  disabled={loading}
                  onClick={handleGoogleButtonClick}
                  className="w-full py-3 sm:py-3.5 px-4 rounded-xl bg-[#050811] border border-white/20 flex items-center justify-center gap-3 text-sm sm:text-base text-white font-semibold transition-all cursor-pointer disabled:opacity-60"
                >
                  <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
                  {loading ? 'Connecting to Google...' : 'Continue with Google'}
                </motion.button>

                {authMode !== 'mobile' && (
                  <motion.button
                    whileHover={{ scale: 1.02, borderColor: 'rgba(168,85,247,0.6)' }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => {
                      setAuthMode('mobile');
                      setErrorMsg('');
                    }}
                    className="w-full py-3 sm:py-3.5 px-4 rounded-xl bg-[#050811] border border-white/20 flex items-center justify-center gap-3 text-sm sm:text-base text-white font-semibold transition-all cursor-pointer"
                  >
                    <Smartphone className="w-5 h-5 text-purple-400" />
                    Continue with Mobile Number
                  </motion.button>
                )}
              </motion.div>
            </>
          )}

          {authMode === 'email' && (
            <motion.div variants={itemVariants} className="mt-4 sm:mt-5 text-center text-sm sm:text-base text-gray-200">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-cyan-300 font-bold hover:underline cursor-pointer"
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AuthModal;