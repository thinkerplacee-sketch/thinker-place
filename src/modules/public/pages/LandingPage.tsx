import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, BrainCircuit, ShieldCheck, Zap, Workflow, Target, Play } from 'lucide-react';
import { cn } from '../../../lib/utils';

export function LandingPage() {
  return (
    <div className="flex flex-col w-full relative">
      {/* 1. CINEMATIC HERO SECTION */}
      <section className="relative pt-32 pb-40 overflow-hidden flex flex-col items-center justify-center min-h-[90vh]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-tr from-indigo-500/20 to-cyan-400/20 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.015] mix-blend-overlay pointer-events-none" />
        
        <div className="max-w-[1000px] mx-auto px-6 relative z-10 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="text-5xl md:text-7xl lg:text-8xl font-display text-slate-900 tracking-tight leading-[1.05] mb-8"
            style={{ fontWeight: 'bold', fontSize: '73px', textAlign: 'center' }}
          >
            THINK • CREATE <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-cyan-500 to-indigo-600 animate-gradient-x">
               • IMPLEMENT
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="text-[21px] text-[#0b0b0b] font-normal max-w-3xl mx-auto mb-12 leading-relaxed"
            style={{ fontFamily: 'Georgia' }}
          >
            Building the next generation of innovators across STEM, Robotics, Automation, and Future Learning Systems.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/careers" className="w-full sm:w-auto px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3">
               Open Positions <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 3. FEATURE ECOSYSTEM */}
      <section className="py-32 bg-slate-50 border-t border-slate-200/60 relative overflow-hidden">
         <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-cyan-400/10 to-transparent rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-[1400px] mx-auto px-6 md:px-8 relative z-10">
           <div className="mb-20 cursor-default">
             <h2 className="text-3xl md:text-5xl font-display text-slate-900 mb-6 tracking-tight max-w-xl text-left" style={{ fontFamily: 'Georgia', fontStyle: 'normal' }}>Enterprise Recruitment Infrastructure.</h2>
             <p className="text-[20px] text-[#0b0b0b] max-w-2xl text-left" style={{ fontFamily: 'Georgia' }}>A comprehensive hiring ecosystem engineered for scalability, precision, and operational efficiency.</p>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             {[
               { title: "Screening Engine", icon: Target, desc: "Evaluate problem-solving ability and readiness using advanced candidate insights." },
               { title: "Skills Evaluation", icon: Zap, desc: "Assess real-world, engineering, and technical problem-solving capabilities through assessments." },
               { title: "Unified Hiring Workspace", icon: Workflow, desc: "Manage the complete recruitment pipeline from screening to onboarding inside one operational ecosystem." },
               { title: "Executive Command Center", icon: ShieldCheck, desc: "Enable strategic hiring decisions with deeper insights and executive-level operational visibility." },
               { title: "Workforce Onboarding", icon: Target, desc: "Transform selected candidates into mission-ready team members with seamless operational integration." },
               { title: "Recruitment Analytics", icon: Sparkles, desc: "Monitor talent quality, hiring velocity, scoring, and recruitment health through realtime analytics." },
             ].map((feature, i) => (
               <motion.div 
                 key={i}
                 initial={{ opacity: 0, y: 20 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true, margin: "-100px" }}
                 transition={{ duration: 0.5, delay: i * 0.1 }}
                 className="group bg-white p-8 rounded-3xl border border-slate-200/60 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1 transition-all"
               >
                 <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-indigo-600 mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                   <feature.icon className="w-6 h-6" />
                 </div>
                 <h3 className="text-[21px] font-bold text-slate-900 mb-3" style={{ fontFamily: 'Georgia' }}>{feature.title}</h3>
                 <p className="text-[17px] text-[#0b0b0b] leading-relaxed" style={{ fontFamily: 'Georgia' }}>{feature.desc}</p>
               </motion.div>
             ))}
           </div>
         </div>
      </section>

      {/* 4. STATS & IMPACT */}
      <section className="py-32 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-900/50 to-cyan-900/50" />
        <div className="max-w-[1400px] mx-auto px-6 md:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 text-center md:text-left">
            {[
               { value: "85%", label: "Placement Accuracy" },
               { value: "3x", label: "Faster Hiring" },
               { value: "10k+", label: "Evaluations Processed" },
               { value: "40 hrs", label: "Time Saved Weekly" },
            ].map((stat, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="flex flex-col gap-2"
              >
                <div className="text-6xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">
                  {stat.value}
                </div>
                <div className="text-lg font-bold text-slate-400 uppercase tracking-wide">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FINAL CTA */}
      <section className="py-40 bg-white relative overflow-hidden text-center flex flex-col items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-indigo-50/50 pointer-events-none" />
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative z-10 max-w-3xl mx-auto px-6"
        >
          <div className="w-20 h-20 mx-auto rounded-3xl bg-indigo-600 flex items-center justify-center text-white shadow-2xl shadow-indigo-500/30 mb-8">
            <Target className="w-10 h-10" />
          </div>
          <h2 className="text-4xl md:text-6xl font-display font-bold text-slate-900 tracking-tight mb-6" style={{ fontFamily: 'Georgia' }}>
            Scale Your Technical Workforce
          </h2>
          <p className="text-[21px] text-[#0b0b0b] mb-12 max-w-2xl mx-auto" style={{ fontFamily: 'Georgia' }}>
            Join Thinker Place in shaping the next generation of engineers, creators, and technology leaders.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/careers" className="w-full sm:w-auto px-10 py-5 bg-slate-900 text-white rounded-2xl font-bold shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3">
               Open Positions <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
