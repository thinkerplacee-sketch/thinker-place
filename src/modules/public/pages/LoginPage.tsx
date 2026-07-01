import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  BrainCircuit, 
  Mail, 
  Lock, 
  ArrowRight, 
  Eye, 
  EyeOff,
  AlertCircle,
  CheckCircle,
  Sparkles,
  ArrowLeft,
  Terminal,
  Activity,
  Cpu,
  Layers,
  ChevronRight,
  Bot,
  Database
} from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';

const ROTATING_MESSAGES = [
  {
    category: "GLOBAL CAREER PATHWAYS",
    title: "Sculpting the Future of Distinguished Careers",
    desc: "Thinker Place HireSync connects world-class developers with distinguished, high-impact career positions."
  },
  {
    category: "INDIVIDUAL HARMONY",
    title: "Empowering Creative Excellence",
    desc: "Go beyond standard portfolios with authentic, interactive assessments and deep visual profiles."
  },
  {
    category: "STRATEGIC SUCCESS",
    title: "Prestigious Partner Integrations",
    desc: "Delivering beautiful visual workspaces for continuous alignment and delightful talent discovery."
  }
];

export function LoginPage() {
  const navigate = useNavigate();
  const { signIn, sendPasswordReset, user, role } = useAuth();

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // UI state managers
  const [activeMessage, setActiveMessage] = useState(0);
  const [isResetting, setIsResetting] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);

  // Rotating left messages
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveMessage((prev) => (prev + 1) % ROTATING_MESSAGES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  // Secure redirection sync
  useEffect(() => {
    if (user && role && !isSubmitLoading) {
      handleRedirect();
    }
  }, [user, role]);

  const handleRedirect = () => {
    const intendedAction = sessionStorage.getItem('intendedAction');
    const returnPath = sessionStorage.getItem('returnPath');
    if (intendedAction === 'apply' && returnPath) {
      sessionStorage.removeItem('intendedAction');
      sessionStorage.removeItem('jobId');
      sessionStorage.removeItem('jobTitle');
      sessionStorage.removeItem('returnPath');
      navigate(returnPath);
    } else {
      navigate('/dashboard');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitLoading(true);

    try {
      const userProfile = await signIn(email, password);
      // Perfect short graceful delay for luxurious transition
      setTimeout(() => {
        setIsSubmitLoading(false);
        handleRedirect();
      }, 700);
    } catch (err: any) {
      setIsSubmitLoading(false);
      const friendlyError = err.message || '';
      if (friendlyError.includes('auth/invalid-credential')) {
        setErrorMsg('The email address or password provided is incorrect.');
      } else if (friendlyError.includes('auth/user-not-found')) {
        setErrorMsg('No user account is registered under this email.');
      } else if (friendlyError.includes('auth/wrong-password')) {
        setErrorMsg('Invalid login credentials. Please try again.');
      } else if (friendlyError.includes('identity')) {
        setErrorMsg('No user profile verified for this identity. Sign up first.');
      } else {
        setErrorMsg(friendlyError || 'Authentication could not be completed.');
      }
    }
  };

  const handlePasswordResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await sendPasswordReset(resetEmail);
      setResetSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to issue password reset. Verify the email address is correct.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0C0F17] flex items-center justify-center font-sans selection:bg-indigo-500/30 selection:text-white overflow-hidden relative p-4 sm:p-6 md:p-8">
      
      {/* KINETIC CINEMATIC LUXURY GRADIENT MESH BACKGROUND */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Ambient base gradients */}
        <div className="absolute inset-0 bg-[#0A0C16]" />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#0C0E1C] via-[#090A11] to-[#1E122D]" />
        
        {/* Ultra-soft elegant atmospheric light leaks instead of hard grids */}
        <div className="absolute inset-0 opacity-[0.35] bg-[radial-gradient(ellipse_at_30%_15%,rgba(99,102,241,0.18),transparent_55%),radial-gradient(ellipse_at_80%_85%,rgba(217,70,239,0.15),transparent_55%)]" />
        
        {/* Cinematic top/bottom high-end subtle reflections */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/15 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-fuchsia-500/10 to-transparent" />

        {/* Ambient Luxurious Aurora Drift Orbs */}
        <motion.div 
          animate={{
            x: [0, 90, -60, 0],
            y: [0, -110, 70, 0],
            scale: [1, 1.25, 0.9, 1],
            rotate: [0, 90, 180, 360]
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -top-50 -left-30 w-[650px] h-[650px] rounded-full bg-indigo-600/15 blur-[150px]" 
        />

        <motion.div 
          animate={{
            x: [0, -100, 80, 0],
            y: [0, 120, -90, 0],
            scale: [1, 0.85, 1.15, 1],
            rotate: [360, 270, 180, 0]
          }}
          transition={{
            duration: 34,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-1/4 -right-50 w-[700px] h-[700px] rounded-full bg-gradient-to-br from-cyan-500/18 via-indigo-600/12 to-purple-600/10 blur-[130px]" 
        />

        <motion.div 
          animate={{
            x: [0, 70, -70, 0],
            y: [0, 60, 100, 0],
            scale: [1, 1.12, 0.92, 1],
          }}
          transition={{
            duration: 26,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -bottom-50 left-1/4 w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-fuchsia-600/15 to-indigo-500/12 blur-[150px]" 
        />

        {/* Slowly floating glowing background light flares */}
        <motion.div 
          animate={{
            opacity: [0.12, 0.32, 0.12],
            x: ['-10%', '110%'],
            y: ['20%', '60%']
          }}
          transition={{
            duration: 24,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute w-96 h-96 rounded-full bg-cyan-400/8 blur-[100px]"
        />

        <motion.div 
          animate={{
            opacity: [0.1, 0.28, 0.1],
            x: ['110%', '-10%'],
            y: ['70%', '30%']
          }}
          transition={{
            duration: 28,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute w-80 h-80 rounded-full bg-fuchsia-400/6 blur-[90px]"
        />

        {/* Soft floating spark elements */}
        <div className="absolute inset-0">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={`spark-${i}`}
              initial={{ 
                opacity: Math.random() * 0.35 + 0.1, 
                x: Math.random() * 100 + "%", 
                y: Math.random() * 100 + "%",
                scale: Math.random() * 0.6 + 0.4
              }}
              animate={{
                y: ["-10%", "110%"],
                opacity: [0, 0.4, 0.4, 0]
              }}
              transition={{
                duration: Math.random() * 22 + 18,
                repeat: Infinity,
                delay: Math.random() * -20,
                ease: "linear"
              }}
              className="absolute w-1.5 h-1.5 bg-cyan-400/20 rounded-full blur-[0.5px]"
            />
          ))}
        </div>

        {/* Luxury Glowing Cinematic Particles Drifting Softly (Robot, Chip, Database) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(12)].map((_, i) => {
            const IconComponent = [Bot, Cpu, Database][i % 3];
            const size = [42, 48, 56][i % 3];
            const delayOffset = i * 3.5;
            
            // Soft random spawning positions
            const initialXPercent = 5 + (i * 8.5);
            
            const glowStyles = [
              "text-cyan-300/40 border-cyan-400/20 bg-cyan-950/10 shadow-[0_0_20px_rgba(34,211,238,0.15)]",
              "text-indigo-300/40 border-indigo-400/20 bg-indigo-950/10 shadow-[0_0_20px_rgba(99,102,241,0.15)]",
              "text-fuchsia-300/40 border-fuchsia-400/20 bg-fuchsia-950/10 shadow-[0_0_20px_rgba(217,70,239,0.15)]"
            ][i % 3];

            return (
              <motion.div
                key={`drifter-${i}`}
                initial={{ 
                  x: `${initialXPercent}%`, 
                  y: '112vh',
                  rotate: Math.random() * 360,
                  opacity: 0,
                  scale: 0.7
                }}
                animate={{
                  y: ['112vh', '-15vh'],
                  x: [`${initialXPercent}%`, `${initialXPercent + (Math.random() * 16 - 8)}%`],
                  rotate: [Math.random() * 360, Math.random() * 360 + (i % 2 === 0 ? 180 : -180)],
                  opacity: [0, 0.75, 0.75, 0],
                  scale: [0.75, 1.05, 0.85]
                }}
                transition={{
                  duration: Math.random() * 18 + 26, // Luxurious floating ease
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: delayOffset
                }}
                className={`absolute p-3 rounded-2xl border backdrop-blur-[3px] flex items-center justify-center transition-colors duration-500 ${glowStyles}`}
                style={{ width: size, height: size }}
              >
                <IconComponent className="w-full h-full filter drop-shadow-[0_0_6px_rgba(255,255,255,0.15)]" strokeWidth={1} />
              </motion.div>
            );
          })}
        </div>

        {/* Cinematic Shimmering Aurora Ribbon Backdrop (Replaces technical chart lines) */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.22] pointer-events-none">
          <svg width="100%" height="100%" className="absolute inset-0 w-full h-full">
            <defs>
              <linearGradient id="auroraRibbonGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22D3EE" stopOpacity="0" />
                <stop offset="40%" stopColor="#818CF8" stopOpacity="0.4" />
                <stop offset="60%" stopColor="#D946EF" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="auroraRibbonGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#D946EF" stopOpacity="0" />
                <stop offset="30%" stopColor="#22D3EE" stopOpacity="0.3" />
                <stop offset="70%" stopColor="#818CF8" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#D946EF" stopOpacity="0" />
              </linearGradient>
              <filter id="glowFilter">
                <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            <motion.path 
              d="M -200 600 Q 200 200 700 600 T 1600 200" 
              fill="none" 
              stroke="url(#auroraRibbonGrad1)" 
              strokeWidth="4" 
              filter="url(#glowFilter)"
              animate={{
                d: [
                  "M -200 600 Q 200 200 700 600 T 1600 200",
                  "M -200 500 Q 300 400 800 500 T 1600 400",
                  "M -200 600 Q 200 200 700 600 T 1600 200"
                ]
              }}
              transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.path 
              d="M -200 300 Q 400 700 900 300 T 2000 700" 
              fill="none" 
              stroke="url(#auroraRibbonGrad2)" 
              strokeWidth="2.5" 
              filter="url(#glowFilter)"
              animate={{
                d: [
                  "M -200 300 Q 400 700 900 300 T 2000 700",
                  "M -200 450 Q 200 150 700 450 T 2000 150",
                  "M -200 300 Q 400 700 900 300 T 2000 700"
                ]
              }}
              transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
            />
          </svg>
        </div>
      </div>

      {/* CORE SPLIT WORKSPACE GRID CONTAINER */}
      <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center min-h-[calc(100vh-4rem)]">
        
        {/* LEFT COLLATERAL: GLOWING PREMIUM HOLOGRAPHIC COMPANION & BRANDING */}
        <div className="col-span-1 lg:col-span-7 flex flex-col justify-center items-start space-y-8 p-2 sm:p-4 select-none">
          {/* Elegant Cinematic Greeting Badge */}
          {/* Removed badge */}

          {/* Master Cinematic Headings */}
          <div className="space-y-4 max-w-xl">
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#F1F5F9] tracking-tight leading-[1.12]"
            >
              Where Aspirations <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-indigo-300 to-fuchsia-400 drop-shadow-[0_0_30px_rgba(168,85,247,0.3)] font-sans">
                Align Seamlessly.
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="text-slate-300/90 font-light text-sm md:text-base leading-relaxed max-w-lg"
            >
              Access the intelligent recruitment platform connecting leading organizations with top engineering and STEM talent. Streamlined for professional hiring workflows.
            </motion.p>
          </div>

          {/* DYNAMIC HOLOGRAPHIC GEOMETRIC COMPANION (Redesigned as luxury orbital prism) */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full flex items-center justify-center lg:justify-start pt-6"
          >
            {/* Ambient luxury radial glow */}
            <div className="absolute top-1/2 left-1/2 lg:left-48 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-tr from-cyan-500/10 via-indigo-500/10 to-transparent rounded-full blur-[90px] pointer-events-none animate-pulse" />
            
            <div className="relative w-full max-w-[390px] aspect-square flex items-center justify-center">
              
              <div className="absolute inset-0 flex items-center justify-center">
                {/* Outermost clean planetary orbits with slowly rotating indicators */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 32, repeat: Infinity, ease: "linear" }}
                  className="absolute w-[330px] h-[330px] rounded-full border border-white/[0.04] flex items-center justify-center"
                >
                  <div className="absolute -top-1 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_15px_#22d3ee] animate-pulse" />
                </motion.div>

                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
                  className="absolute w-[270px] h-[270px] rounded-full border border-white/[0.04] flex items-center justify-center"
                >
                  <div className="absolute -bottom-1 w-2 h-2 rounded-full bg-fuchsia-400 shadow-[0_0_15px_#d946ef] animate-pulse" />
                </motion.div>

                {/* The Refractive Glass Prism Structure */}
                <motion.div
                  animate={{
                    y: [0, -12, 0],
                    rotate: [0, 2, -2, 0],
                  }}
                  transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="relative w-[220px] h-[220px] flex items-center justify-center"
                >
                  {/* Chromatic spectral dispersion background blur */}
                  <div className="absolute inset-4 bg-gradient-to-tr from-cyan-500/20 via-indigo-505/15 to-fuchsia-500/20 rounded-3xl blur-2xl opacity-50 mix-blend-screen pointer-events-none" />

                  {/* Layer 3: Back angled Frosted Glass panel */}
                  <div className="absolute w-[180px] h-[180px] rounded-3xl bg-slate-950/10 border border-white/[0.04] backdrop-blur-xl rotate-[12deg] shadow-lg flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent" />
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:1rem_1rem]" />
                  </div>

                  {/* Layer 2: Middle Glass Reflector */}
                  <div className="absolute w-[186px] h-[186px] rounded-[2.2rem] bg-slate-900/15 border border-white/[0.08] backdrop-blur-md -rotate-[6deg] shadow-xl overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-cyan-500/10 to-transparent" />
                    {/* Chromatical specular highlight reflection line */}
                    <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#22D3EE]/30 to-transparent" />
                  </div>

                  {/* Layer 1: Front Pristine Glass Refraction Card */}
                  <div className="absolute w-[166px] h-[200px] rounded-2xl bg-gradient-to-b from-white/[0.08] to-white/[0.01] border border-white/20 backdrop-blur-2xl shadow-[0_25px_60px_rgba(0,0,0,0.5)] flex flex-col justify-between p-4 overflow-hidden group">
                    {/* Animated bright sleek light reflection sweep */}
                    <motion.div 
                      animate={{
                        x: ['-100%', '200%'],
                      }}
                      transition={{
                        duration: 3.8,
                        repeat: Infinity,
                        repeatDelay: 5,
                        ease: "easeInOut"
                      }}
                      className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12 pointer-events-none" 
                    />
                    
                    {/* Tiny glowing lens reflector dot */}
                    <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-white/65 shadow-[0_0_8px_rgba(255,255,255,0.8)]" />

                    {/* Prism Header */}
                    <div className="flex items-center justify-between">
                      <div className="w-5.5 h-5.5 rounded-md bg-white/[0.06] border border-white/[0.12] flex items-center justify-center shrink-0">
                        <Sparkles className="w-3 h-3 text-cyan-200" />
                      </div>
                      <span className="text-[7.5px] font-black tracking-[0.22em] text-[#818CF8]/80 uppercase font-sans">
                        TACTILE PRISM
                      </span>
                    </div>

                    {/* Graphic abstraction rings inside physical prism */}
                    <div className="my-auto relative h-16 flex items-center justify-center">
                      <div className="absolute w-12 h-12 rounded-full border border-white/10 flex items-center justify-center">
                        <div className="absolute w-8 h-8 rounded-full border border-dashed border-white/[0.08] flex items-center justify-center">
                          <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-cyan-400 via-indigo-500 to-fuchsia-400 opacity-50 filter blur-[2px] animate-pulse" />
                        </div>
                      </div>
                      {/* Interactive horizontal optical laser line */}
                      <div className="absolute w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                    </div>

                    {/* Slabs bottom information */}
                    <div className="flex flex-col space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-slate-300 font-sans tracking-wide">Thinker Place</span>
                        <span className="text-[7px] font-mono text-slate-400/60">REF.1023-X</span>
                      </div>
                      <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          animate={{ width: ['20%', '85%', '20%'] }}
                          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                          className="h-full bg-gradient-to-r from-cyan-400 to-fuchsia-400 rounded-full" 
                        />
                      </div>
                    </div>
                  </div>

                  {/* Tiny ambient floating glass crystals */}
                  <motion.div 
                    animate={{ y: [0, -6, 0], rotate: [15, 26, 15] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -top-7 -right-5 w-6 h-6 rounded-lg bg-gradient-to-tr from-white/10 to-transparent border border-white/20 backdrop-blur-md shadow-md"
                  />
                  <motion.div 
                    animate={{ y: [0, 6, 0], rotate: [-10, -22, -10] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    className="absolute -bottom-6 -left-4 w-7 h-7 rounded-xl bg-gradient-to-br from-white/10 to-transparent border border-white/[0.15] backdrop-blur-md shadow-lg"
                  />
                </motion.div>
              </div>

            </div>
          </motion.div>

          {/* Minimal clean feature list below cosmic prism */}
          <div className="grid grid-cols-2 gap-6 pt-6 max-w-lg w-full text-slate-300">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-cyan-500/15 flex items-center justify-center text-cyan-300 shrink-0 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-widest font-sans">Curated Partners</h4>
                <p className="text-[10.5px] text-slate-400 mt-0.5 leading-snug">Tailored premium roles</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-fuchsia-500/15 flex items-center justify-center text-fuchsia-300 shrink-0 shadow-[0_0_12px_rgba(217,70,239,0.2)]">
                <Layers className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-widest font-sans">Artful Profiles</h4>
                <p className="text-[10.5px] text-slate-400 mt-0.5 leading-snug">Aesthetic portfolio reviews</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLLATERAL: GLOWING PREMIUM SIGN IN COMPACT WORKSPACE */}
        <motion.div 
          initial={{ opacity: 0, x: 45, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 50, damping: 15, delay: 0.2 }}
          className="col-span-1 lg:col-span-12 lg:col-start-8 col-span-1 lg:col-span-5 flex flex-col justify-center items-center lg:items-end w-full relative min-h-[500px]"
        >
          
          <div className="relative w-full max-w-[420px]">
            
            {/* Header Block with logo */}
            <div className="mb-6 select-none flex flex-col items-center lg:items-start lg:pl-2">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-white/10 to-white/5 border border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.3)] flex items-center justify-center text-cyan-300 backdrop-blur-md mb-3.5 group hover:scale-105 transition-all duration-300">
                <Sparkles className="w-5.5 h-5.5 text-cyan-300" />
              </div>
              
              <h2 className="font-heading font-bold text-[#F1F5F9] text-xl tracking-tight leading-none font-sans">
                Thinker Place <span className="text-cyan-400 font-extrabold">ARMS</span>
              </h2>
              <span className="text-[8px] font-black tracking-[0.3em] text-indigo-300 block mt-2">
                EXCLUSIVE SYSTEM ACCESS
              </span>
              <p className="text-[#94A3B8] font-light text-xs mt-3.5 leading-relaxed max-w-sm">
                {isResetting 
                  ? "Request secure recovery access to restore your personalized profile." 
                  : "Welcome back. Sign in to enter your curated organization dashboard."}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {!isResetting ? (
                // PREMIUM GLASSMORPHIC CARD - HIGH DESIGN - FROSTED TEXTURES & VIBRANT DIFFUSE GLOWS
                <motion.div 
                  key="login-view"
                  initial={{ opacity: 0, scale: 0.95, y: 30 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -30 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full"
                >
                  {/* Floating luxury frame with animated shadow overlays */}
                  <motion.div
                    animate={{
                      y: [0, -6, 0],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 6,
                      ease: "easeInOut"
                    }}
                    whileHover={{
                      y: -8,
                      scale: 1.01,
                      borderColor: "rgba(255,255,255,0.18)",
                      boxShadow: "0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(99,102,241,0.15)",
                    }}
                    className="bg-slate-950/60 backdrop-blur-2xl border border-white/10 shadow-[0_0_55px_rgba(34,211,238,0.1)] hover:shadow-[0_0_80px_rgba(6,182,212,0.25)] rounded-2xl p-6 sm:p-8 relative overflow-hidden group/card transition-all duration-500"
                  >
                    {/* Dynamic highlight glowing lines inside card border */}
                    <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#22D3EE]/30 to-transparent group-hover/card:via-[#22D3EE]/80 transition-all duration-700 pointer-events-none" />
                    <div className="absolute -top-24 -right-24 w-48 h-48 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none" />

                    {sessionStorage.getItem('intendedAction') === 'apply' && sessionStorage.getItem('jobTitle') && (
                      <div className="mb-6 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-center">
                        <p className="text-indigo-200 text-sm font-medium">You are applying for: <span className="font-bold text-white">{sessionStorage.getItem('jobTitle')}</span></p>
                      </div>
                    )}

                    {errorMsg && (
                      <motion.div 
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 p-3.5 rounded-xl bg-rose-950/40 border border-rose-800/50 flex items-start gap-2.5 shadow-sm"
                      >
                        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-xs font-bold text-rose-200">Authentication Failed</h4>
                          <p className="text-[11px] text-rose-300/90 font-medium mt-0.5 leading-relaxed">{errorMsg}</p>
                        </div>
                      </motion.div>
                    )}

                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                      {/* EMAIL ADDRESS */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-extrabold text-[#94A3B8] uppercase tracking-widest font-sans">Email Address</label>
                        <div className="relative group/field">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Mail className="h-4 w-4 text-slate-400 group-focus-within/field:text-cyan-400 transition-colors" />
                          </div>
                          <input 
                            type="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full pl-9 pr-3 h-[44px] bg-white/5 hover:bg-white/10 focus:bg-white/5 border border-white/10 rounded-xl focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-400 outline-none transition-all font-semibold text-white text-xs placeholder:font-normal placeholder:text-slate-500 shadow-sm" 
                            placeholder="name@company.com" 
                          />
                        </div>
                      </div>

                      {/* PASSWORD */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] font-extrabold text-[#94A3B8] uppercase tracking-widest font-sans">Password</label>
                          <button 
                            type="button" 
                            onClick={() => {
                              setIsResetting(true);
                              setErrorMsg('');
                            }}
                            className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300 transition-colors focus:outline-none"
                          >
                            Forgot?
                          </button>
                        </div>
                        <div className="relative group/field">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Lock className="h-4 w-4 text-slate-400 group-focus-within/field:text-cyan-400 transition-colors" />
                          </div>
                          <input 
                            type={showPassword ? "text" : "password"} 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full pl-9 pr-10 h-[44px] bg-white/5 hover:bg-white/10 focus:bg-white/5 border border-white/10 rounded-xl focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-400 outline-none transition-all font-semibold text-white text-xs placeholder:font-normal shadow-sm" 
                            placeholder="••••••••" 
                          />
                          <button 
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 outline-none"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {/* REMEMBER ME CHIP */}
                      <div className="flex items-center justify-between py-0.5">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input 
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="w-3.5 h-3.5 rounded border-white/10 bg-white/5 text-cyan-500 focus:ring-cyan-500/20 focus:ring-offset-0 transition-colors"
                          />
                          <span className="text-[11px] font-semibold text-slate-400">Keep me signed in</span>
                        </label>
                      </div>

                      {/* PREMIUM CONCISE BUTTON STYLE WITH SHIFTING HOVER GLOWS */}
                      <button type="submit" disabled={isSubmitLoading} className="w-full cursor-pointer h-[44px]">
                        <motion.div 
                          whileHover={{ scale: 1.02, boxShadow: "0 0 25px rgba(34, 211, 238, 0.4)" }}
                          whileTap={{ scale: 0.985 }}
                          className="w-full h-full bg-gradient-to-r from-cyan-500 to-indigo-500 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                        >
                          {isSubmitLoading ? (
                            <>
                              <svg className="w-3.5 h-3.5 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                              </svg>
                              <span>Verifying Identity...</span>
                            </>
                          ) : (
                            <>
                              <span>Verify & Sign In</span>
                              <ArrowRight className="w-3.5 h-3.5 text-white" />
                            </>
                          )}
                        </motion.div>
                      </button>
                    </form>

                    {/* REGISTER REDIRECT */}
                    <div className="mt-6 pt-4 border-t border-white/5 text-center">
                      <p className="text-[11px] text-slate-400 font-medium">
                        New to Thinker Place?{' '}
                        <Link to="/register" className="font-bold text-cyan-400 hover:text-cyan-300 transition-colors">
                          Create Candidate Account
                        </Link>
                      </p>
                    </div>
                  </motion.div>
                </motion.div>
              ) : (
                // PASSWORD RESET SLAB
                <motion.div 
                  key="reset-view"
                  initial={{ opacity: 0, scale: 0.97, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: -15 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full"
                >
                  <motion.div
                    animate={{
                      y: [0, -6, 0],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 6,
                      ease: "easeInOut"
                    }}
                    whileHover={{
                      y: -10,
                      scale: 1.015,
                      transition: { duration: 0.3, ease: "easeOut" }
                    }}
                    className="bg-slate-950/60 backdrop-blur-2xl border border-white/10 shadow-[0_0_55px_rgba(34,211,238,0.1)] hover:shadow-[0_0_80px_rgba(6,182,212,0.25)] rounded-2xl p-6 sm:p-8 relative overflow-hidden group/card transition-all duration-500"
                  >
                    <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#22D3EE]/30 to-transparent group-hover/card:via-[#22D3EE]/80 transition-all duration-700 pointer-events-none" />

                    {resetSuccess ? (
                      <div className="text-left py-1">
                        <div className="w-9 h-9 rounded-full bg-emerald-950/40 border border-emerald-800/50 flex items-center justify-center text-emerald-400 mb-3 shadow-md">
                          <CheckCircle className="w-5 h-5" />
                        </div>
                        <h3 className="text-xs font-bold text-white leading-tight">Reset Link Issued</h3>
                        <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                          If the address <span className="font-bold text-slate-200">{resetEmail}</span> is authorized, a password recovery sequence will arrive momentarily.
                        </p>
                        <button 
                          onClick={() => {
                            setIsResetting(false);
                            setResetSuccess(false);
                            setResetEmail('');
                          }} 
                          className="mt-4 w-full h-[38px] bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer font-sans"
                        >
                          Return to Sign In
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handlePasswordResetSubmit} className="space-y-3.5">
                        {errorMsg && (
                          <div className="p-3 bg-rose-950/40 border border-rose-800/50 rounded-xl text-[11px] flex gap-2 items-start">
                            <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                            <span className="text-rose-300 font-medium leading-relaxed">{errorMsg}</span>
                          </div>
                        )}
                        
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-extrabold text-[#94A3B8] uppercase tracking-widest font-sans">Verification Email</label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Mail className="h-4 w-4 text-slate-400" />
                            </div>
                            <input 
                              type="email" 
                              value={resetEmail}
                              onChange={(e) => setResetEmail(e.target.value)}
                              required
                              className="w-full pl-9 pr-3 h-[44px] bg-white/5 border border-white/10 rounded-xl focus:ring-4 focus:ring-cyan-400/10 focus:border-cyan-400 outline-none transition-all font-semibold text-white text-xs placeholder:font-normal" 
                              placeholder="you@domain.com" 
                            />
                          </div>
                        </div>

                        <button type="submit" className="w-full h-[44px] cursor-pointer">
                          <motion.div 
                            whileHover={{ scale: 1.02, boxShadow: "0 0 25px rgba(34, 211, 238, 0.4)" }}
                            whileTap={{ scale: 0.985 }}
                            className="w-full h-full bg-gradient-to-r from-cyan-500 to-indigo-500 text-white rounded-xl font-bold font-sans text-xs flex items-center justify-center gap-1.5"
                          >
                            Send Reset Link <Sparkles className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
                          </motion.div>
                        </button>

                        <button 
                          type="button" 
                          onClick={() => {
                            setIsResetting(false);
                            setErrorMsg('');
                          }}
                          className="w-full h-[38px] border border-white/10 hover:bg-white/5 text-slate-400 rounded-lg font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer font-sans"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" /> Back
                        </button>
                      </form>
                    )}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Dynamic rotating message beneath the card on the right side logic */}
            <div className="mt-8 text-center lg:text-left px-2">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMessage}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                  className="max-w-[340px] lg:max-w-none"
                >
                  <span className="text-[9px] font-extrabold uppercase tracking-[0.25em] text-cyan-400 font-mono block mb-1">
                    {ROTATING_MESSAGES[activeMessage].category}
                  </span>
                  <p className="text-[11px] font-medium text-slate-400/90 leading-relaxed">
                    {ROTATING_MESSAGES[activeMessage].desc}
                  </p>
                </motion.div>
              </AnimatePresence>
              {/* Symmetrical dots indicator for rotation */}
              <div className="flex items-center justify-center lg:justify-start gap-1.5 mt-3.5">
                {ROTATING_MESSAGES.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveMessage(idx)}
                    className={`h-1 rounded-full transition-all duration-300 ${activeMessage === idx ? 'w-4 bg-cyan-400' : 'w-1 bg-white/20'}`}
                  />
                ))}
              </div>
            </div>

            {/* Premium encrypted license node */}
            <div className="mt-12 w-full text-center lg:text-left text-[10px] text-slate-500 font-medium select-none flex flex-col items-center lg:items-start gap-1">
              <span>© {new Date().getFullYear()} Thinker Place Corporation. All connections are securely encrypted.</span>
              <span className="font-sans text-[8px] font-bold text-cyan-400/80 uppercase tracking-widest bg-white/[0.03] px-3 py-1 rounded-full border border-white/[0.04] shadow-sm">
                SECURE CONNECTION ESTABLISHED
              </span>
            </div>

          </div>

        </motion.div>

      </div>
    </div>
  );
}
