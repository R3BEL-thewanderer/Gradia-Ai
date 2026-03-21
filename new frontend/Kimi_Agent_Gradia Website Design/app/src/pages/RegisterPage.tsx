import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Chrome } from 'lucide-react';
import { useAuth } from '../lib/auth';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    const result = await register(name, email, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setErrorMsg(result.error || 'Registration failed. Please try again.');
    }
    setIsLoading(false);
  };

  const handleGoogleSignup = () => {
    // Google OAuth will be integrated separately
    setErrorMsg('Google signup is not yet configured. Please use email/password.');
  };

  return (
    <div className="min-h-screen bg-[#2B3C43] flex items-center justify-center p-6">
      {/* Grain overlay */}
      <div className="grain-overlay" />

      {/* Back to home link */}
      <Link
        to="/"
        className="absolute top-6 left-6 flex items-center gap-2 text-[rgba(246,247,251,0.6)] hover:text-[#F6F7FB] transition-colors z-10"
      >
        <div className="w-10 h-10 rounded-xl bg-[#F4B23A] flex items-center justify-center">
          <span className="text-[#2B3C43] font-bold text-xl font-display">G</span>
        </div>
        <span className="font-semibold">Gradia</span>
      </Link>

      {/* Register card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-[rgba(246,247,251,0.05)] backdrop-blur-xl rounded-[32px] p-8 border border-[rgba(246,247,251,0.1)] shadow-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#F6F7FB] mb-2">Create account</h1>
            <p className="text-[rgba(246,247,251,0.6)]">Start your learning journey today</p>
          </div>

          {/* Google signup */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={handleGoogleSignup}
            disabled={isLoading}
            className="w-full py-3.5 px-4 rounded-xl bg-[rgba(246,247,251,0.08)] border border-[rgba(246,247,251,0.15)] text-[#F6F7FB] font-medium flex items-center justify-center gap-3 hover:bg-[rgba(246,247,251,0.12)] transition-colors mb-6 disabled:opacity-50"
          >
            <Chrome className="w-5 h-5" />
            Continue with Google
          </motion.button>

          {/* Divider */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-[rgba(246,247,251,0.1)]" />
            <span className="text-[rgba(246,247,251,0.4)] text-sm">or</span>
            <div className="flex-1 h-px bg-[rgba(246,247,251,0.1)]" />
          </div>

          {/* Error message */}
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
              {errorMsg}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgba(246,247,251,0.4)]" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.15)] text-[#F6F7FB] placeholder:text-[rgba(246,247,251,0.3)] focus:outline-none focus:border-[#F4B23A] focus:ring-1 focus:ring-[#F4B23A] transition-all"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgba(246,247,251,0.4)]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.15)] text-[#F6F7FB] placeholder:text-[rgba(246,247,251,0.3)] focus:outline-none focus:border-[#F4B23A] focus:ring-1 focus:ring-[#F4B23A] transition-all"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgba(246,247,251,0.4)]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.15)] text-[#F6F7FB] placeholder:text-[rgba(246,247,251,0.3)] focus:outline-none focus:border-[#F4B23A] focus:ring-1 focus:ring-[#F4B23A] transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[rgba(246,247,251,0.4)] hover:text-[#F6F7FB] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Terms */}
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="terms"
                className="mt-1 w-4 h-4 rounded border-[rgba(246,247,251,0.2)] bg-[rgba(246,247,251,0.05)] text-[#F4B23A] focus:ring-[#F4B23A]"
                required
              />
              <label htmlFor="terms" className="text-sm text-[rgba(246,247,251,0.6)]">
                I agree to the{' '}
                <Link to="#" className="text-[#F4B23A] hover:underline">Terms of Service</Link>
                {' '}and{' '}
                <Link to="#" className="text-[#F4B23A] hover:underline">Privacy Policy</Link>
              </label>
            </div>

            {/* Submit */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-[#F4B23A] text-[#2B3C43] font-semibold rounded-xl flex items-center justify-center gap-2 hover:shadow-[0_8px30px_rgba(244,178,58,0.35)] transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-[#2B3C43] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </motion.button>
          </form>

          {/* Login link */}
          <p className="text-center mt-6 text-[rgba(246,247,251,0.6)]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#F4B23A] font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>

      {/* Decorative elements */}
      <div className="absolute top-20 right-20 w-64 h-64 rounded-full bg-[rgba(244,178,58,0.1)] blur-[100px] pointer-events-none" />
      <div className="absolute bottom-20 left-20 w-48 h-48 rounded-full bg-[rgba(127,161,181,0.15)] blur-[80px] pointer-events-none" />
    </div>
  );
};

export default RegisterPage;
