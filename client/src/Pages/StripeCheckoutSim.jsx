import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ShieldCheck, CreditCard, ChevronLeft } from "lucide-react";

const StripeCheckoutSim = () => {
  const [searchParams] = useSearchParams();
  const tripId = searchParams.get("trip_id") || "none";
  const amount = searchParams.get("amount") || "0";

  const [cardNum, setCardNum] = useState("4242 4242 4242 4242");
  const [expiry, setExpiry] = useState("12/28");
  const [cvv, setCvv] = useState("321");
  const [name, setName] = useState("Jane Doe");
  const [processing, setProcessing] = useState(false);

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      window.location.href = `/user/wallet?status=success&trip_id=${tripId}&session_id=mock_stripe_approved`;
    }, 1500);
  };

  const handleCancel = () => {
    window.location.href = `/user/wallet?status=cancel`;
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-4">
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl -z-10 animate-pulse delay-700"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl bg-zinc-900/50 border border-zinc-800 backdrop-blur-md rounded-[2.5rem] overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2"
      >
        {/* Left Side: Summary Panel */}
        <div className="p-8 md:p-12 bg-zinc-900/30 border-r border-zinc-800/60 flex flex-col justify-between space-y-8">
          <div>
            <div className="flex items-center gap-2 mb-8">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-3 py-1 rounded-full">
                Stripe Checkout Sim
              </span>
            </div>

            <div className="space-y-4">
              <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider block">
                Pay NeuroFleetX
              </span>
              <span className="text-5xl font-black tracking-tight text-white block">
                ₹{parseFloat(amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-zinc-950/40 border border-zinc-800 rounded-2xl p-4 space-y-3 text-xs font-semibold">
              <div className="flex justify-between">
                <span className="text-zinc-500">Trip reference:</span>
                <span className="text-zinc-300">Trip #{tripId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Secure simulated gateway:</span>
                <span className="text-indigo-400 flex items-center gap-1">
                  <ShieldCheck size={12} /> Powered by Stripe
                </span>
              </div>
            </div>

            <button
              onClick={handleCancel}
              className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300 transition font-bold"
            >
              <ChevronLeft size={14} /> Back to Merchant
            </button>
          </div>
        </div>

        {/* Right Side: Credit Card Fields */}
        <div className="p-8 md:p-12 space-y-6 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-black tracking-tight mb-2">Pay with Card</h2>
            <p className="text-xs text-zinc-400">Complete transaction securely via sandbox.</p>
          </div>

          {/* Form */}
          <div className="space-y-4 text-left">
            <div>
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">
                Card Number
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={cardNum}
                  onChange={(e) => setCardNum(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 pl-11 text-sm font-semibold text-white focus:outline-none focus:border-indigo-500 transition"
                  placeholder="4242 4242 4242 4242"
                />
                <CreditCard size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">
                  Expiration
                </label>
                <input
                  type="text"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold text-white focus:outline-none focus:border-indigo-500 transition"
                  placeholder="MM / YY"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">
                  CVC
                </label>
                <input
                  type="password"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold text-white focus:outline-none focus:border-indigo-500 transition"
                  placeholder="123"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">
                Cardholder Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold text-white focus:outline-none focus:border-indigo-500 transition"
                placeholder="Jane Doe"
              />
            </div>
          </div>

          <div className="space-y-4">
            <button
              onClick={handlePay}
              disabled={processing}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold tracking-widest uppercase transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
            >
              {processing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Authorizing Payment...
                </>
              ) : (
                `Pay ₹${parseFloat(amount).toFixed(0)}`
              )}
            </button>
            <p className="text-[9px] text-zinc-500 text-center uppercase tracking-wider font-bold">
              Simulated sandbox node (sk_test_mode)
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default StripeCheckoutSim;
