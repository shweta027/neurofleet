import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  Settings, Save, Shield, Sliders, Database, RefreshCw, 
  Moon, Sun, DollarSign, Bell, Lock, AlertTriangle, Cpu
} from "lucide-react";
import AdminLayout from "../Components/AdminLayout";
import { toast } from "react-toastify";

const AdminSettings = () => {
  // 1. General Config State
  const [baseFareMultiplier, setBaseFareMultiplier] = useState(1.2);
  const [searchRadius, setSearchRadius] = useState(15);
  const [surgeEnabled, setSurgeEnabled] = useState(true);
  const [surgeMultiplier, setSurgeMultiplier] = useState(1.5);
  const [currency, setCurrency] = useState("INR");

  // 2. Security Config State
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState(30);
  const [logLevel, setLogLevel] = useState("INFO");

  // 3. UI Config State
  const [themeMode, setThemeMode] = useState("dark");
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  // Sync / Backup Loader
  const [syncing, setSyncing] = useState(false);

  const handleSyncDatabase = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      toast.success("H2 In-Memory Database synchronized with local cache!", {
        position: "top-right",
      });
    }, 2000);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    toast.success("System configurations updated successfully!", {
      icon: "⚙️",
      position: "top-right",
    });
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-8 pb-12 text-zinc-800 dark:text-zinc-100">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800/80 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest bg-indigo-500/10 px-3 py-1 rounded-full">
                System Control Center
              </span>
            </div>
            <h1 className="text-3xl font-black tracking-tight dark:text-white flex items-center gap-2">
              <Settings className="w-8 h-8 text-indigo-500 animate-spin-slow" />
              Global Settings
            </h1>
            <p className="text-sm text-zinc-500">Configure global fare equations, surge patterns, database replication levels, and security layers.</p>
          </div>

          <button
            onClick={handleSaveSettings}
            className="flex items-center justify-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white rounded-2xl text-sm font-bold shadow-lg shadow-indigo-500/20 active:scale-95 transition"
          >
            <Save size={16} />
            Commit Changes
          </button>
        </div>

        {/* Setting Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* Module 1: Fleet & Fare Parameters */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/60 p-6 md:p-8 rounded-[2rem] shadow-xl space-y-6"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-850">
              <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-500">
                <Sliders size={20} />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight">Fare & Fleet Algorithm</h3>
                <p className="text-[11px] text-zinc-500">Tune operational multipliers and search parameters.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block mb-2">
                  Base Fare Multiplier (x)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={baseFareMultiplier}
                  onChange={(e) => setBaseFareMultiplier(parseFloat(e.target.value))}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block mb-2">
                  Safety Search Radius (km)
                </label>
                <input
                  type="number"
                  value={searchRadius}
                  onChange={(e) => setSearchRadius(parseInt(e.target.value))}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl">
                <div>
                  <h4 className="text-xs font-black">Neural Surge Pricing</h4>
                  <p className="text-[10px] text-zinc-500">Scale price based on real-time traffic density.</p>
                </div>
                <button
                  onClick={() => setSurgeEnabled(!surgeEnabled)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none ${
                    surgeEnabled ? "bg-indigo-600" : "bg-zinc-300 dark:bg-zinc-800"
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 ${
                      surgeEnabled ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {surgeEnabled && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="pt-2"
                >
                  <label className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block mb-2">
                    Peak Surge Cap Multiplier
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={surgeMultiplier}
                    onChange={(e) => setSurgeMultiplier(parseFloat(e.target.value))}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-indigo-500 transition"
                  />
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Module 2: Security & Governance */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/60 p-6 md:p-8 rounded-[2rem] shadow-xl space-y-6"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-850">
              <div className="p-2.5 bg-rose-500/10 rounded-xl text-rose-500">
                <Shield size={20} />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight">Security & Auth</h3>
                <p className="text-[11px] text-zinc-500">Manage identity governance and compliance policies.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl">
                <div>
                  <h4 className="text-xs font-black flex items-center gap-1.5">
                    Multi-Factor Authentication (MFA)
                    <span className="text-[8px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded-full font-bold">Recommended</span>
                  </h4>
                  <p className="text-[10px] text-zinc-500">Enforce secondary security verification code.</p>
                </div>
                <button
                  onClick={() => setMfaEnabled(!mfaEnabled)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none ${
                    mfaEnabled ? "bg-rose-500" : "bg-zinc-300 dark:bg-zinc-800"
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 ${
                      mfaEnabled ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div>
                <label className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block mb-2">
                  Session Expiration (Minutes)
                </label>
                <input
                  type="number"
                  value={sessionTimeout}
                  onChange={(e) => setSessionTimeout(parseInt(e.target.value))}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-rose-500 transition"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block mb-2">
                  Logging Severity Target
                </label>
                <select
                  value={logLevel}
                  onChange={(e) => setLogLevel(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-rose-500 transition"
                >
                  <option value="INFO">INFO (Minimal Audit footprint)</option>
                  <option value="WARN">WARN (Log anomalies and faults only)</option>
                  <option value="DEBUG">DEBUG (Detailed call traces - High load)</option>
                </select>
              </div>
            </div>
          </motion.div>

          {/* Module 3: Database & Orchestrations */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/60 p-6 md:p-8 rounded-[2rem] shadow-xl space-y-6"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-850">
              <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-500">
                <Database size={20} />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight">Database Replication</h3>
                <p className="text-[11px] text-zinc-500">Perform maintenance runs on the H2 data buffer.</p>
              </div>
            </div>

            <div className="p-5 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="text-emerald-500 w-5 h-5 mt-0.5 shrink-0" />
                <div>
                  <h4 className="text-xs font-black text-emerald-500">In-Memory Hot Standby</h4>
                  <p className="text-[10px] text-emerald-600/80 dark:text-emerald-400/60 mt-1 leading-relaxed">
                    Database is actively buffered in local process memory (`jdbc:h2:mem:neurodb`). Fast, secure, and hot-swappable.
                  </p>
                </div>
              </div>

              <button
                onClick={handleSyncDatabase}
                disabled={syncing}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/10 disabled:bg-zinc-800 disabled:text-zinc-650"
              >
                <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
                {syncing ? "Synching Hot Cache..." : "Sync Hot Memory Pool"}
              </button>
            </div>
          </motion.div>

          {/* Module 4: System Parameters & Localization */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/60 p-6 md:p-8 rounded-[2rem] shadow-xl space-y-6"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-850">
              <div className="p-2.5 bg-purple-500/10 rounded-xl text-purple-500">
                <Cpu size={20} />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight">System & Interface</h3>
                <p className="text-[11px] text-zinc-500">Manage localization currencies and site-wide status modes.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block mb-2">
                  Site-Wide Base Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-purple-500 transition"
                >
                  <option value="INR">Indian Rupee (₹ INR)</option>
                  <option value="USD">US Dollar ($ USD)</option>
                  <option value="EUR">Euro (€ EUR)</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl">
                <div>
                  <h4 className="text-xs font-black flex items-center gap-1.5">
                    Platform Maintenance Mode
                    <span className="text-[8px] bg-rose-500/10 text-rose-500 px-2 py-0.5 rounded-full font-bold">Locks API</span>
                  </h4>
                  <p className="text-[10px] text-zinc-500">Disable frontend client access during updates.</p>
                </div>
                <button
                  onClick={() => setMaintenanceMode(!maintenanceMode)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none ${
                    maintenanceMode ? "bg-rose-500" : "bg-zinc-300 dark:bg-zinc-800"
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 ${
                      maintenanceMode ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
