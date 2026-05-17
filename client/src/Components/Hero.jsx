import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowRight, Shield, Zap, Navigation, BarChart3, Wrench, 
  Wallet, Layers, Sparkles, Activity, FileText, CheckCircle2, Lock, X 
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const Hero = () => {
  const navigate = useNavigate();
  const [showAuthModal, setShowAuthModal] = useState(false);

  return (
    <section className="bg-gradient-to-b from-slate-50 via-blue-50/40 to-violet-50/50 min-h-screen text-zinc-800 overflow-hidden relative">
      
      {/* Dynamic colorful decorative blur orbs */}
      <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-blue-300/20 rounded-full blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute bottom-20 right-1/4 w-[600px] h-[600px] bg-purple-300/20 rounded-full blur-3xl -z-10 animate-pulse delay-1000"></div>
      <div className="absolute top-1/3 right-10 w-[300px] h-[300px] bg-pink-300/15 rounded-full blur-3xl -z-10 animate-pulse delay-500"></div>

      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 md:px-16 py-6 border-b border-zinc-200/40 backdrop-blur-md sticky top-0 z-[1000]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <span className="text-white font-black text-sm tracking-tighter">NF</span>
          </div>
          <h1 className="text-xl font-black tracking-tight text-zinc-950">
            Neuro<span className="text-indigo-600">FleetX</span>
          </h1>
        </div>

        <div className="hidden md:flex gap-8 text-xs font-bold uppercase tracking-wider text-zinc-500 items-center">
          <a href="#features" className="hover:text-indigo-600 transition">Features</a>
          <button 
            onClick={() => setShowAuthModal(true)} 
            className="hover:text-indigo-600 transition uppercase text-xs font-bold tracking-wider"
          >
            Platform
          </button>
          <a href="#metrics" className="hover:text-indigo-600 transition">Metrics</a>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={() => navigate("/login")}
            className="text-zinc-600 bg-white/80 border border-zinc-200/80 px-5 py-2 rounded-full text-xs font-black uppercase tracking-wider hover:bg-zinc-100 shadow-sm transition"
          >
            Login
          </button>
          <button
            onClick={() => navigate("/login")}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-5 py-2 rounded-full text-xs font-black uppercase tracking-wider hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-600/25 transition"
          >
            Launch Fleet
          </button>
        </div>
      </nav>

      {/* Hero Body */}
      <main className="max-w-7xl mx-auto px-6 sm:px-10 md:px-16 pt-16 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left Side: Copywriting */}
        <div className="lg:col-span-7 space-y-8 max-w-2xl text-left">
          
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 border border-indigo-200/80 bg-indigo-50/60 px-4 py-1.5 rounded-full text-xs font-bold text-indigo-600"
          >
            <Sparkles size={12} className="animate-spin-slow" />
            <span>Next-Gen AI Mobility Platform</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-zinc-950 leading-[1.1]"
          >
            Next-Gen Urban <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500">
              Fleet Optimization
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg text-zinc-500 leading-relaxed font-medium"
          >
            Revolutionizing urban transport with real-time AI tracking, predictive telemetry, integrated mobile wallet QR scanners, and automated path optimization.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap gap-4"
          >
            <button
              onClick={() => navigate("/login")}
              className="px-8 py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white rounded-2xl text-xs font-black uppercase tracking-wider hover:opacity-95 shadow-xl shadow-indigo-600/20 active:scale-95 transition flex items-center gap-2"
            >
              Launch My Fleet
              <ArrowRight size={14} />
            </button>
            
            <button
              onClick={() => navigate("/login")}
              className="px-8 py-4 bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 rounded-2xl text-xs font-black uppercase tracking-wider shadow-md active:scale-95 transition"
            >
              View Demo
            </button>
          </motion.div>

          {/* Subtitle tag details */}
          <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest pt-2">
            OPTIMIZING WITH 20+ NEURO-FACTORS: Historical Trends, Charging Availability, Driver Scores, and more.
          </div>
        </div>

        {/* Right Side: Colorful 3D circular radar simulator */}
        <div className="lg:col-span-5 flex justify-center items-center relative min-h-[460px]">
          
          {/* Radar background container with spinning circles */}
          <div className="w-[340px] h-[340px] md:w-[400px] md:h-[400px] rounded-full border border-zinc-200/80 bg-white/40 shadow-2xl relative flex items-center justify-center">
            
            {/* Spinning Radar Ring 1 */}
            <div className="absolute inset-4 rounded-full border border-dashed border-indigo-200 animate-spin-slow"></div>
            
            {/* Pulsing Radar Ring 2 */}
            <div className="absolute inset-12 rounded-full border border-indigo-100 bg-indigo-50/10 flex items-center justify-center">
              <span className="w-16 h-16 rounded-full bg-indigo-500/10 animate-ping absolute"></span>
              
              {/* Central glowing core sphere */}
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 shadow-xl shadow-indigo-500/40 relative flex items-center justify-center">
                <Navigation size={18} className="text-white animate-pulse" />
              </div>
            </div>

            {/* Float Card 1: 98.4% Efficiency */}
            <motion.div
              initial={{ x: -60, y: -60, opacity: 0 }}
              animate={{ x: -100, y: -90, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="absolute bg-white/90 border border-zinc-200/60 p-3 rounded-2xl shadow-xl flex items-center gap-3 backdrop-blur-md"
            >
              <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-500">
                <Activity size={16} />
              </div>
              <div className="text-left">
                <p className="text-[9px] font-bold text-zinc-400 uppercase">System Health</p>
                <p className="text-xs font-black text-zinc-950">98.4% Efficiency</p>
              </div>
            </motion.div>

            {/* Float Card 2: Smart Routing */}
            <motion.div
              initial={{ x: 60, y: -30, opacity: 0 }}
              animate={{ x: 110, y: -40, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="absolute bg-white/90 border border-zinc-200/60 p-3 rounded-2xl shadow-xl flex items-center gap-3 backdrop-blur-md"
            >
              <div className="p-2 bg-purple-500/10 rounded-xl text-purple-500">
                <Navigation size={16} />
              </div>
              <div className="text-left">
                <p className="text-[9px] font-bold text-zinc-400 uppercase">Optimization</p>
                <p className="text-xs font-black text-zinc-950">Smart Routing Active</p>
              </div>
            </motion.div>

            {/* Float Card 3: AI Mission Prompt */}
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 130, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="absolute bg-white/90 border border-zinc-200/80 p-4 rounded-2xl shadow-2xl w-56 text-left backdrop-blur-md"
            >
              <div className="flex items-center gap-2 mb-2 pb-2 border-b border-zinc-100">
                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-pulse"></span>
                <span className="text-[9px] font-black uppercase text-indigo-600 tracking-wider">AI MISSION PROMPT v4.2</span>
              </div>
              
              <div className="grid grid-cols-2 gap-y-1.5 text-[8px] font-extrabold text-zinc-500 uppercase">
                <div className="flex items-center gap-1">
                  <CheckCircle2 size={8} className="text-emerald-500" />
                  Traffic Density
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle2 size={8} className="text-emerald-500" />
                  Peak Hour Sync
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle2 size={8} className="text-emerald-500" />
                  Road Type AI
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle2 size={8} className="text-emerald-500" />
                  Distance Logic
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle2 size={8} className="text-emerald-500" />
                  Weather Matrix
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle2 size={8} className="text-emerald-500" />
                  Health Status
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </main>

      {/* Metrics Bar Section */}
      <section id="metrics" className="bg-white border-y border-zinc-200/80 py-12 shadow-sm relative z-10">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="space-y-1">
            <p className="text-4xl font-black text-indigo-600">500+</p>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Active Vehicles</p>
          </div>
          <div className="space-y-1">
            <p className="text-4xl font-black text-purple-600">12M</p>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Optimized KMS</p>
          </div>
          <div className="space-y-1">
            <p className="text-4xl font-black text-pink-500">30%</p>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Fuel Saved</p>
          </div>
          <div className="space-y-1">
            <p className="text-4xl font-black text-blue-600">24/7</p>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">AI Monitoring</p>
          </div>
        </div>
      </section>

      {/* Advanced Modules Section */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-24 space-y-16 text-center relative z-10">
        <div className="space-y-4">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-zinc-950">
            Advanced <span className="text-indigo-600">Modules</span>
          </h2>
          <p className="text-sm text-zinc-500 max-w-xl mx-auto">
            Explore state-of-the-art telemetry controllers and payment ecosystems loaded natively into the platform.
          </p>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              title: "Auth & Security",
              desc: "Role-based access control with JWT encryption for Administrators, Managers, and Drivers.",
              icon: Shield,
              color: "text-indigo-600 bg-indigo-500/10 border-indigo-500/20"
            },
            {
              title: "Fleet Telemetry",
              desc: "Real-time vehicle coordinates, status triggers, battery metrics, and GPS streaming telemetry.",
              icon: Zap,
              color: "text-purple-600 bg-purple-500/10 border-purple-500/20"
            },
            {
              title: "AI Routing Optimization",
              desc: "Advanced Suggester mapping optimal paths by checking distance, traffic density, and fuel scores.",
              icon: Navigation,
              color: "text-blue-600 bg-blue-500/10 border-blue-500/20"
            },
            {
              title: "Wallet & UPI Scanner",
              desc: "Direct Razorpay simulators linking UPI QR codes for real-time payee settlement instantly.",
              icon: Wallet,
              color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20"
            },
            {
              title: "PDF Invoice Engine",
              desc: "Automated GST invoices containing itemized fare breakdowns, base rates, and trip distance summaries.",
              icon: FileText,
              color: "text-orange-600 bg-orange-500/10 border-orange-500/20"
            },
            {
              title: "Predictive Health",
              desc: "Machine learning models forecasting maintenance targets before any critical parts trigger failure codes.",
              icon: Wrench,
              color: "text-rose-600 bg-rose-500/10 border-rose-500/20"
            }
          ].map((item, index) => (
            <motion.div
              key={index}
              whileHover={{ y: -8, scale: 1.02 }}
              className="bg-white border border-zinc-200/80 p-8 rounded-[2rem] shadow-md hover:shadow-xl transition-all duration-300 text-left space-y-4"
            >
              <div className={`p-3.5 rounded-2xl w-fit border ${item.color}`}>
                <item.icon size={20} />
              </div>
              <h3 className="text-lg font-black tracking-tight text-zinc-950">{item.title}</h3>
              <p className="text-xs text-zinc-500 leading-relaxed font-medium">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200/80 bg-white py-12 text-center text-zinc-400 text-xs font-bold tracking-wider uppercase">
        <p>&copy; 2026 NeuroFleetX AI Dynamics. All rights reserved.</p>
      </footer>
      <AnimatePresence>
        {showAuthModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-zinc-950/45 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl relative text-center space-y-6 overflow-hidden"
            >
              {/* Top abstract light gradient */}
              <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

              {/* Close Button */}
              <button 
                onClick={() => setShowAuthModal(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 dark:text-zinc-500 transition"
              >
                <X size={16} />
              </button>

              {/* Lock Icon Wrapper */}
              <div className="mx-auto w-16 h-16 rounded-[1.5rem] bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-inner relative mt-4">
                <span className="w-12 h-12 rounded-2xl bg-indigo-500/10 animate-ping absolute"></span>
                <Lock size={28} className="relative" />
              </div>

              {/* Modal Text Content */}
              <div className="space-y-2">
                <h3 className="text-xl font-black tracking-tight text-zinc-950 dark:text-white">
                  Authentication Required
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium">
                  To access the secure command dashboards, active driver task lists, and live traffic controllers, you must log in with your credentials.
                </p>
              </div>

              {/* CTAs */}
              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={() => {
                    setShowAuthModal(false);
                    navigate("/login");
                  }}
                  className="w-full py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white rounded-2xl text-xs font-black uppercase tracking-wider hover:opacity-95 shadow-lg shadow-indigo-600/20 transition active:scale-[0.98]"
                >
                  Proceed to Login
                </button>
                <button
                  onClick={() => setShowAuthModal(false)}
                  className="w-full py-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-850 text-zinc-700 dark:text-zinc-300 rounded-2xl text-xs font-black uppercase tracking-wider transition"
                >
                  Explore Features First
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </section>
  );
};

export default Hero;
