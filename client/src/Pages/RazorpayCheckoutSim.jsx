import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, CreditCard, ChevronLeft, Smartphone, Landmark, Wallet, CheckCircle, QrCode, RefreshCw } from "lucide-react";

const RazorpayCheckoutSim = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("order_id") || "order_mock_" + Date.now();
  const tripId = searchParams.get("trip_id") || "none";
  const amount = searchParams.get("amount") || "0";

  const [activeTab, setActiveTab] = useState("upi"); // upi, card, netbanking, wallet
  const [upiMode, setUpiMode] = useState("qr"); // qr, app
  const [upiId, setUpiId] = useState("8421249290@ybl");
  const [selectedUpiApp, setSelectedUpiApp] = useState("phonepe"); // phonepe, gpay, paytm, bhim

  const [cardNum, setCardNum] = useState("4242 4242 4242 4242");
  const [expiry, setExpiry] = useState("12/28");
  const [cvv, setCvv] = useState("321");
  const [name, setName] = useState("User Demo");

  const [processingState, setProcessingState] = useState("idle"); // idle, securing, redirecting, notifying, success
  const [timer, setTimer] = useState(299); // 5 minute timer for QR

  // Format timer MM:SS
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  useEffect(() => {
    if (activeTab === "upi" && upiMode === "qr") {
      const interval = setInterval(() => {
        setTimer((prev) => (prev > 0 ? prev - 1 : 299));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [activeTab, upiMode]);

  // Selected UPI address for Shweta Nagraj Purvi (8421249290)
  const getUpiAddress = () => {
    if (selectedUpiApp === "phonepe") return "8421249290@ybl";
    if (selectedUpiApp === "gpay") return "8421249290@okaxis";
    if (selectedUpiApp === "paytm") return "8421249290@paytm";
    return "8421249290@ibl";
  };

  const upiAddress = getUpiAddress();
  const upiUrl = `upi://pay?pa=${upiAddress}&pn=SHWETA NAGRAJ PURVI&am=${parseFloat(amount).toFixed(2)}&cu=INR&tn=Recharge_Wallet_${orderId}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(upiUrl)}&color=0f172a&bgcolor=f8fafc`;

  const handlePay = () => {
    setProcessingState("securing");
    
    setTimeout(() => {
      setProcessingState("redirecting");
      setTimeout(() => {
        setProcessingState("notifying");
        setTimeout(() => {
          setProcessingState("success");
          setTimeout(() => {
            const mockPaymentId = "pay_rzp_" + Math.random().toString(36).substring(7);
            window.location.href = `/user/wallet?rzp_status=success&rzp_order_id=${orderId}&rzp_payment_id=${mockPaymentId}&rzp_amount=${amount}&rzp_trip_id=${tripId}`;
          }, 1500);
        }, 2000);
      }, 1500);
    }, 1500);
  };

  const handleCancel = () => {
    window.location.href = `/user/wallet?status=cancel`;
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-4 overflow-hidden relative">
      {/* Dynamic Background Gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -z-10 animate-pulse delay-700"></div>

      <AnimatePresence mode="wait">
        {processingState === "idle" ? (
          <motion.div
            key="checkout-form"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-4xl bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2"
          >
            {/* Left Side: Summary Panel */}
            <div className="p-8 md:p-12 bg-zinc-900/40 border-r border-zinc-800/50 flex flex-col justify-between space-y-8">
              <div>
                <div className="flex items-center gap-2 mb-8">
                  <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest bg-purple-500/10 px-3 py-1 rounded-full">
                    Razorpay Checkout Sim
                  </span>
                </div>

                <div className="space-y-4">
                  <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider block">
                    Pay Shweta Nagraj Purvi
                  </span>
                  <span className="text-5xl font-black tracking-tight text-white block">
                    ₹{parseFloat(amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-zinc-950/60 border border-zinc-800/60 rounded-2xl p-4 space-y-3 text-xs font-semibold">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Order ID:</span>
                    <span className="text-zinc-300 font-mono text-[11px]">{orderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Payee UPI:</span>
                    <span className="text-purple-400 font-mono text-[11px]">{upiAddress}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Secure simulated gateway:</span>
                    <span className="text-purple-400 flex items-center gap-1 font-bold">
                      <ShieldCheck size={12} /> Live Scan Active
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

            {/* Right Side: Razorpay Methods */}
            <div className="p-8 md:p-12 space-y-6 flex flex-col justify-between">
              <div>
                <h2 className="text-xl font-black tracking-tight mb-1">Select Payment Method</h2>
                <p className="text-xs text-zinc-400">Scan & pay with GPay/PhonePe or type details.</p>
              </div>

              {/* Segment Tabs */}
              <div className="flex bg-zinc-950/60 p-1 rounded-xl border border-zinc-800/80">
                {[
                  { id: "upi", label: "UPI / QR Code", icon: QrCode },
                  { id: "card", label: "Card", icon: CreditCard },
                  { id: "netbanking", label: "Netbanking", icon: Landmark },
                  { id: "wallet", label: "Wallet", icon: Wallet }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition ${
                      activeTab === tab.id
                        ? "bg-zinc-800 text-white shadow-md border border-zinc-700/60"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <tab.icon size={12} />
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Contents */}
              <div className="min-h-[220px] flex flex-col justify-center">
                {activeTab === "upi" && (
                  <div className="space-y-4">
                    {/* UPI Mode Selector */}
                    <div className="flex bg-zinc-950/40 p-1 rounded-lg border border-zinc-800 text-xs">
                      <button
                        onClick={() => setUpiMode("qr")}
                        className={`flex-1 py-1.5 rounded-md font-bold uppercase tracking-wider text-[9px] ${
                          upiMode === "qr" ? "bg-purple-600 text-white" : "text-zinc-500"
                        }`}
                      >
                        Scan PhonePe / GPay QR
                      </button>
                      <button
                        onClick={() => setUpiMode("app")}
                        className={`flex-1 py-1.5 rounded-md font-bold uppercase tracking-wider text-[9px] ${
                          upiMode === "app" ? "bg-purple-600 text-white" : "text-zinc-500"
                        }`}
                      >
                        Type UPI ID
                      </button>
                    </div>

                    {upiMode === "qr" ? (
                      <div className="flex flex-col items-center justify-center text-center space-y-3">
                        <div className="grid grid-cols-3 gap-1.5 w-full max-w-xs mb-1">
                          {[
                            { id: "phonepe", name: "PhonePe", activeColor: "bg-purple-500/20 text-purple-400 border-purple-500/50" },
                            { id: "gpay", name: "GPay (Google)", activeColor: "bg-blue-500/20 text-blue-400 border-blue-500/50" },
                            { id: "paytm", name: "Paytm", activeColor: "bg-sky-500/20 text-sky-400 border-sky-500/50" }
                          ].map((app) => (
                            <button
                              key={app.id}
                              onClick={() => setSelectedUpiApp(app.id)}
                              className={`py-1.5 px-2 border rounded-lg text-[9px] font-black uppercase tracking-wider transition ${
                                selectedUpiApp === app.id
                                  ? app.activeColor
                                  : "border-zinc-800 bg-zinc-950/30 text-zinc-500 hover:border-zinc-700"
                              }`}
                            >
                              {app.name}
                            </button>
                          ))}
                        </div>

                        <div className="relative p-2.5 bg-white rounded-2xl shadow-lg border-4 border-purple-500/20 overflow-hidden">
                          <img
                            src={qrCodeUrl}
                            alt="UPI QR Code"
                            className="w-[140px] h-[140px] select-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-center gap-1.5 text-[9px] text-purple-400 font-extrabold tracking-wider uppercase">
                            <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-ping"></span>
                            Scan QR Code with PhonePe or GPay App
                          </div>
                          <p className="text-[9px] text-zinc-400 font-bold uppercase">
                            Payee Name: <span className="text-zinc-200">SHWETA NAGRAJ PURVI</span>
                          </p>
                          <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">
                            QR expires in <span className="text-zinc-300 font-mono">{formatTime(timer)}</span>
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: "phonepe", name: "PhonePe", color: "border-purple-500/30 bg-purple-500/5 text-purple-400" },
                            { id: "gpay", name: "Google Pay", color: "border-blue-500/30 bg-blue-500/5 text-blue-400" },
                            { id: "paytm", name: "Paytm", color: "border-sky-500/30 bg-sky-500/5 text-sky-400" }
                          ].map((app) => (
                            <button
                              key={app.id}
                              onClick={() => {
                                setSelectedUpiApp(app.id);
                                if (app.id === "phonepe") setUpiId("8421249290@ybl");
                                else if (app.id === "gpay") setUpiId("8421249290@okaxis");
                                else setUpiId("8421249290@paytm");
                              }}
                              className={`p-3 border rounded-xl flex flex-col items-center gap-1 transition ${
                                selectedUpiApp === app.id
                                  ? `${app.color} border-2 scale-105`
                                  : "border-zinc-800 bg-zinc-950/40 text-zinc-400 hover:border-zinc-700"
                              }`}
                            >
                              <span className="text-[10px] font-black tracking-tight">{app.name}</span>
                            </button>
                          ))}
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">
                            UPI ID
                          </label>
                          <input
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold text-white focus:outline-none focus:border-purple-500 transition"
                            placeholder="8421249290@ybl"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "card" && (
                  <div className="space-y-3 text-left">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">
                        Card Number
                      </label>
                      <input
                        type="text"
                        value={cardNum}
                        onChange={(e) => setCardNum(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-purple-500 transition"
                        placeholder="4242 4242 4242 4242"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">
                          Expiry
                        </label>
                        <input
                          type="text"
                          value={expiry}
                          onChange={(e) => setExpiry(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-purple-500 transition"
                          placeholder="MM/YY"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">
                          CVV
                        </label>
                        <input
                          type="password"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-purple-500 transition"
                          placeholder="123"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "netbanking" && (
                  <div className="grid grid-cols-3 gap-2">
                    {["SBI", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Bank", "Yes Bank"].map((bank) => (
                      <button
                        key={bank}
                        onClick={handlePay}
                        className="p-3 border border-zinc-800 bg-zinc-950/40 rounded-xl text-[10px] font-bold text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/40 transition text-center"
                      >
                        {bank}
                      </button>
                    ))}
                  </div>
                )}

                {activeTab === "wallet" && (
                  <div className="grid grid-cols-2 gap-2">
                    {["Paytm Wallet", "PhonePe Wallet", "Amazon Pay", "Mobikwik"].map((wallet) => (
                      <button
                        key={wallet}
                        onClick={handlePay}
                        className="p-3 border border-zinc-800 bg-zinc-950/40 rounded-xl text-[10px] font-bold text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/40 transition text-center"
                      >
                        {wallet}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Pay Button */}
              <div className="space-y-4">
                <button
                  onClick={handlePay}
                  className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold tracking-widest uppercase transition flex items-center justify-center gap-2 shadow-lg shadow-purple-600/20"
                >
                  {activeTab === "upi" && upiMode === "qr"
                    ? "Verify Mobile Scanner / Success"
                    : `Pay Securely ₹${parseFloat(amount).toFixed(0)}`}
                </button>
                <p className="text-[9px] text-zinc-500 text-center uppercase tracking-wider font-bold">
                  Simulated sandbox transaction powered by Razorpay API v2
                </p>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="processing"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8 text-center flex flex-col items-center justify-center space-y-6 shadow-2xl min-h-[400px]"
          >
            {processingState !== "success" ? (
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 border-4 border-purple-500/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-t-purple-500 rounded-full animate-spin"></div>
              </div>
            ) : (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1, type: "spring", stiffness: 200 }}
                className="text-green-400"
              >
                <CheckCircle size={80} className="drop-shadow-[0_0_15px_rgba(74,222,128,0.3)]" />
              </motion.div>
            )}

            <div className="space-y-2">
              <h3 className="text-lg font-black tracking-tight">
                {processingState === "securing" && "Securing Tunnel..."}
                {processingState === "redirecting" && (activeTab === "upi" && upiMode === "qr" ? "Verifying UPI Scanner..." : `Contacting ${selectedUpiApp.toUpperCase()}...`)}
                {processingState === "notifying" && (activeTab === "upi" && upiMode === "qr" ? "Confirming Merchant Settlement..." : "Waiting for Approval...")}
                {processingState === "success" && "Payment Approved!"}
              </h3>
              <p className="text-xs text-zinc-400 max-w-xs mx-auto">
                {processingState === "securing" && "Establishing 256-bit SSL connection with banking node..."}
                {processingState === "redirecting" && (activeTab === "upi" && upiMode === "qr" ? "Syncing transaction hashes with UPI provider..." : "Redirecting request payload to original UPI PSP application...")}
                {processingState === "notifying" && (activeTab === "upi" && upiMode === "qr" ? "Retrieving confirmation block from bank ledger..." : `Please open your ${selectedUpiApp.toUpperCase()} application on your mobile phone to approve the transaction.`)}
                {processingState === "success" && "Transaction completed and verified successfully! Directing back..."}
              </p>
            </div>

            {processingState === "notifying" && (
              <div className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl p-3 text-[10px] text-zinc-500 font-bold uppercase tracking-wider">
                {activeTab === "upi" && upiMode === "qr" ? "UPI Scanner Status: Paid" : "Simulating Push Notification: App Approved"}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RazorpayCheckoutSim;
