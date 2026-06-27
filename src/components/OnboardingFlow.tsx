import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, CheckCircle2, ShieldCheck, ArrowRight, UserCircle2 } from 'lucide-react';

interface OnboardingFlowProps {
  onComplete: (email: string) => void;
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [step, setStep] = useState<'splash' | 'register' | 'congrats'>('splash');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  useEffect(() => {
    if (step === 'splash') {
      const timer = setTimeout(() => {
        setStep('register');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password && acceptedTerms) {
      setStep('congrats');
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] bg-slate-900 flex items-center justify-center overflow-hidden">
      <AnimatePresence mode="wait">
        {step === 'splash' && (
          <motion.div
            key="splash"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center"
          >
            <h1 className="text-4xl font-bold text-white tracking-tight">
              TimeGiG
            </h1>
          </motion.div>
        )}

        {step === 'register' && (
          <motion.div
            key="register"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-sm px-6"
          >
            <div className="mb-6 text-center">
              <h2 className="text-3xl font-bold text-white mb-2">Create Account</h2>
              <p className="text-slate-400">Join the TimeGiG community today</p>
              <div className="mt-3 px-3.5 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-left text-xs text-indigo-300 leading-relaxed flex items-center gap-2">
                <span>🌙</span>
                <span><b>Already Employed?</b> You can use TimeGiG to find part-time side gigs and make extra cash in your spare time!</span>
              </div>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Email Address</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-800 border border-slate-700 rounded-2xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Password</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-800 border border-slate-700 rounded-2xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    required
                    checked={acceptedTerms}
                    onChange={e => setAcceptedTerms(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors">
                    I accept the <button type="button" className="text-indigo-400 hover:underline">Terms and Conditions</button> and Privacy Policy
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={!email || !password || !acceptedTerms}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-900/40 transition-all flex items-center justify-center gap-2 mt-6"
              >
                Register Account
                <ArrowRight size={20} />
              </button>
            </form>
          </motion.div>
        )}

        {step === 'congrats' && (
          <motion.div
            key="congrats"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm px-6 text-center"
          >
            <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 relative">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 12, delay: 0.2 }}
              >
                <CheckCircle2 size={64} className="text-emerald-500" />
              </motion.div>
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-emerald-500 rounded-full"
              />
            </div>
            
            <h2 className="text-4xl font-black text-white mb-3">Congratulations!</h2>
            <p className="text-slate-400 text-lg mb-8">
              Your account has been created successfully. Let's set up your profile to get started.
            </p>

            <button
              onClick={() => onComplete(email)}
              className="w-full py-4 bg-white text-slate-900 rounded-2xl font-bold text-lg hover:bg-slate-100 transition-all flex items-center justify-center gap-2"
            >
              <UserCircle2 size={24} />
              Set Up Profile
            </button>
            
            <p className="mt-6 text-emerald-400 font-bold text-sm flex items-center justify-center gap-2">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              Complete your profile to earn 20c
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
