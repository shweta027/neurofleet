import React, { useEffect, useState } from "react";
import UserLayout from "../Components/UserLayout";
import api from "../utils/api";
import { toast } from "react-toastify";
import {
  Wallet,
  CreditCard,
  ArrowUpRight,
  ArrowDownLeft,
  Download,
  Trash2,
  Plus,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  FileText,
  Sparkles,
  Zap
} from "lucide-react";

const WalletCenter = () => {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addAmount, setAddAmount] = useState("");
  const [processing, setProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState("wallet"); // wallet or billing
  const [showMockModal, setShowMockModal] = useState(false);
  const [mockOrderDetails, setMockOrderDetails] = useState(null);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const fetchData = async () => {
    try {
      const [balRes, txRes, tripsRes] = await Promise.all([
        api.get("/payment/wallet/balance"),
        api.get("/payment/wallet/transactions"),
        api.get("/trips/my")
      ]);
      setBalance(balRes.data.balance);
      setTransactions(txRes.data);
      setTrips(tripsRes.data);
    } catch (error) {
      console.error("Failed to load financial data:", error);
      toast.error("Failed to refresh wallet data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Check Stripe checkout redirect results
    const query = new URLSearchParams(window.location.search);
    const status = query.get("status");
    const sessionId = query.get("session_id");
    const tripId = query.get("trip_id");

    if (status === "success" && sessionId) {
      const verifyStripeRedirect = async () => {
        try {
          await api.post("/payment/stripe/verify-session", {
            session_id: sessionId,
            trip_id: tripId || "none"
          });
          toast.success("Stripe payment completed and verified successfully!");
          window.history.replaceState({}, document.title, window.location.pathname);
          fetchData();
        } catch (error) {
          toast.error("Failed to verify Stripe checkout session");
        }
      };
      verifyStripeRedirect();
    } else if (status === "cancel") {
      toast.warning("Stripe payment checkout was cancelled");
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    const rzpStatus = query.get("rzp_status");
    const rzpOrderId = query.get("rzp_order_id");
    const rzpPaymentId = query.get("rzp_payment_id");
    const rzpAmount = query.get("rzp_amount");
    const rzpTripId = query.get("rzp_trip_id") || "none";

    if (rzpStatus === "success" && rzpPaymentId) {
      const verifyRazorpayRedirect = async () => {
        try {
          if (rzpTripId !== "none") {
            await api.post("/payment/verify-payment", {
              razorpay_order_id: rzpOrderId || "order_mock_" + Date.now(),
              razorpay_payment_id: rzpPaymentId,
              razorpay_signature: "mock_signature_approved",
              trip_id: rzpTripId
            });
            toast.success("Razorpay payment for Trip completed and verified successfully!");
          } else {
            await api.post("/payment/wallet/verify-add-funds", {
              razorpay_order_id: rzpOrderId || "order_mock_" + Date.now(),
              razorpay_payment_id: rzpPaymentId,
              razorpay_signature: "mock_signature_approved",
              amount: parseFloat(rzpAmount)
            });
            toast.success("Razorpay Wallet top-up verified successfully! ₹" + rzpAmount);
          }
          window.history.replaceState({}, document.title, window.location.pathname);
          fetchData();
        } catch (error) {
          toast.error("Failed to verify Razorpay transaction");
        }
      };
      verifyRazorpayRedirect();
    }
  }, []);

  const handleAddFundsRazorpay = async () => {
    const amt = parseFloat(addAmount);
    if (!amt || amt <= 0) {
      toast.warning("Please enter a valid amount");
      return;
    }

    setProcessing(true);
    try {
      const res = await api.post("/payment/wallet/add-funds", { amount: amt });
      const order = res.data;

      if (order.isMock) {
        window.location.href = `/razorpay-checkout-sim?order_id=${order.id}&amount=${amt}&trip_id=none`;
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error("Failed to load Razorpay Checkout. Please check network.");
        setProcessing(false);
        return;
      }

      const options = {
        key: order.key,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "NeuroFleetX",
        description: "Top up Neuro Wallet",
        order_id: order.id,
        handler: async function (response) {
          try {
            await api.post("/payment/wallet/verify-add-funds", {
              razorpay_order_id: order.id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              amount: amt
            });
            toast.success("Wallet recharged successfully! ₹" + amt);
            setAddAmount("");
            fetchData();
          } catch (err) {
            toast.error("Payment verification failed");
          }
        },
        prefill: {
          name: "Neuro User",
          email: "user@neurofleet.com",
          contact: "9999999999"
        },
        theme: {
          color: "#6366f1"
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Wallet recharge failed:", error);
      toast.error("Failed to create recharge request");
    } finally {
      setProcessing(false);
    }
  };

  const handleAddFundsStripe = async () => {
    const amt = parseFloat(addAmount);
    if (!amt || amt <= 0) {
      toast.warning("Please enter a valid amount");
      return;
    }

    setProcessing(true);
    try {
      const res = await api.post("/payment/stripe/create-session", {
        amount: amt,
        trip_id: "none"
      });
      const session = res.data;

      if (session.isMock) {
        setMockOrderDetails({ order: { id: session.id }, amount: amt, isStripe: true });
        setShowMockModal(true);
      } else {
        toast.info("Redirecting to Stripe Secure Recharge...");
        window.location.href = session.url;
      }
    } catch (error) {
      console.error("Stripe top-up failed:", error);
      toast.error("Failed to initiate Stripe top-up");
    } finally {
      setProcessing(false);
    }
  };

  const handleMockPaymentSuccess = async () => {
    setShowMockModal(false);
    setProcessing(true);
    try {
      const mockPaymentId = "pay_mock_" + Math.random().toString(36).substring(7);
      if (mockOrderDetails.isStripe) {
        await api.post("/payment/stripe/verify-session", {
          session_id: mockOrderDetails.order.id,
          trip_id: "none",
          amount: mockOrderDetails.amount.toString()
        });
        toast.success("Simulated Stripe Wallet Recharge Successful! Added ₹" + mockOrderDetails.amount);
      } else {
        await api.post("/payment/wallet/verify-add-funds", {
          razorpay_order_id: mockOrderDetails.order.id,
          razorpay_payment_id: mockPaymentId,
          razorpay_signature: "mock_signature_approved",
          amount: mockOrderDetails.amount
        });
        toast.success("Simulated Wallet Recharge Successful! Added ₹" + mockOrderDetails.amount);
      }
      setAddAmount("");
      fetchData();
    } catch (error) {
      toast.error("Recharge verification failed");
    } finally {
      setProcessing(false);
    }
  };

  const handlePayTripWallet = async (tripId, fare) => {
    if (balance < fare) {
      toast.error("Insufficient wallet balance. Please add funds.");
      return;
    }

    try {
      await api.post("/payment/wallet/pay-trip", { trip_id: tripId });
      toast.success("Trip paid successfully via Wallet!");
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to make wallet payment");
    }
  };

  const handlePayTripRazorpay = async (trip) => {
    try {
      const res = await api.post("/payment/create-order", { amount: trip.totalFare });
      const order = res.data;

      if (order.isMock) {
        window.location.href = `/razorpay-checkout-sim?order_id=${order.id}&amount=${trip.totalFare}&trip_id=${trip.id}`;
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error("Failed to load Razorpay Checkout.");
        return;
      }

      const options = {
        key: order.key,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "NeuroFleetX",
        description: "Pay for Trip #" + trip.id,
        order_id: order.id,
        handler: async function (response) {
          try {
            await api.post("/payment/verify-payment", {
              razorpay_order_id: order.id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              trip_id: trip.id.toString()
            });
            toast.success("Trip Paid Successfully!");
            fetchData();
          } catch (err) {
            toast.error("Payment verification failed");
          }
        },
        theme: {
          color: "#4f46e5"
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error("Direct payment initiation failed");
    }
  };

  const handlePayTripStripe = async (trip) => {
    try {
      const res = await api.post("/payment/stripe/create-session", {
        amount: trip.totalFare * 1.05,
        trip_id: trip.id.toString()
      });
      const session = res.data;

      if (session.isMock) {
        await api.post("/payment/stripe/verify-session", {
          session_id: session.id,
          trip_id: trip.id.toString()
        });
        toast.success("Simulated Stripe Card Payment Successful!");
        fetchData();
      } else {
        toast.info("Redirecting to Stripe Secure Checkout...");
        window.location.href = session.url;
      }
    } catch (error) {
      toast.error("Stripe payment initiation failed");
    }
  };

  const handleCancelTrip = async (trip) => {
    const isAssigned = trip.status === "DRIVER_ASSIGNED" || trip.status === "DRIVER_ARRIVING" || trip.status === "ONGOING";
    const msg = isAssigned
      ? "Cancelling this trip will incur a ₹50 fee because a driver has been assigned. Proceed?"
      : "Are you sure you want to cancel this trip?";

    if (!window.confirm(msg)) return;

    try {
      const res = await api.post("/payment/cancel-and-refund", { trip_id: trip.id });
      const refundDetails = res.data;

      if (refundDetails.totalRefunded > 0) {
        toast.success(`Trip Cancelled! ₹${refundDetails.totalRefunded} refunded to your ${refundDetails.paymentMethod}`);
      } else {
        toast.info("Trip Cancelled successfully!");
      }
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to cancel trip");
    }
  };

  const handleDownloadInvoice = async (tripId) => {
    try {
      const response = await api.get(`/payment/invoice/${tripId}/pdf`, {
        responseType: "blob"
      });
      const file = new Blob([response.data], { type: "application/pdf" });
      const fileURL = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = fileURL;
      link.setAttribute("download", `Invoice_Trip_${tripId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      toast.error("Could not download PDF invoice");
    }
  };

  return (
    <UserLayout>
      <div className="mx-auto space-y-8 animate-in fade-in duration-500">
        
        {/* Navigation & Title */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-zinc-950 dark:text-white tracking-tighter">
              Financial Hub
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
              Manage your NeuroWallet, verify invoices, and process cancellations.
            </p>
          </div>
          
          <button
            onClick={fetchData}
            className="flex items-center gap-2 p-2 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Sync Data</span>
          </button>
        </div>

        {/* Dynamic Segment Control */}
        <div className="flex bg-zinc-100 dark:bg-zinc-900 p-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 w-fit">
          <button
            onClick={() => setActiveTab("wallet")}
            className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "wallet"
                ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm"
                : "text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-300"
            }`}
          >
            Neuro Wallet
          </button>
          <button
            onClick={() => setActiveTab("billing")}
            className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "billing"
                ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm"
                : "text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-300"
            }`}
          >
            Invoices & Refunds
          </button>
        </div>

        {activeTab === "wallet" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Wallet Balance Card */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-gradient-to-tr from-indigo-600 via-violet-600 to-pink-500 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-indigo-500/20 relative overflow-hidden h-64 flex flex-col justify-between group hover:scale-[1.01] transition-transform duration-300">
                <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -z-10 group-hover:bg-white/20 transition-all"></div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 animate-pulse text-pink-300" />
                    <span className="text-xs font-bold tracking-widest uppercase opacity-85">NEURO WALLET</span>
                  </div>
                  <CreditCard className="w-8 h-8 opacity-75" />
                </div>

                <div>
                  <span className="text-xs font-semibold opacity-70 block uppercase tracking-wider">Available Balance</span>
                  <span className="text-5xl font-black tracking-tighter">
                    ₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex items-end justify-between border-t border-white/10 pt-4">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold tracking-widest opacity-60 uppercase block">CARD NUMBER</span>
                    <span className="text-sm font-bold tracking-widest font-mono">4000 8820 0092 1042</span>
                  </div>
                  <div className="bg-white/15 px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-1.5 backdrop-blur-md">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider">Active</span>
                  </div>
                </div>
              </div>

              {/* Add Balance Form */}
              <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] p-8 shadow-sm">
                <h3 className="text-lg font-bold text-zinc-950 dark:text-white flex items-center gap-2 mb-4">
                  <Plus className="w-5 h-5 text-indigo-500" /> Top Up Wallet
                </h3>
                <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-zinc-400">₹</span>
                    <input
                      type="number"
                      value={addAmount}
                      onChange={(e) => setAddAmount(e.target.value)}
                      placeholder="Enter amount to add"
                      className="w-full pl-10 pr-4 py-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xl font-black text-zinc-950 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-indigo-500 transition-colors"
                      disabled={processing}
                    />
                  </div>

                  {/* Quick Amounts */}
                  <div className="grid grid-cols-4 gap-3">
                    {[100, 500, 1000, 2000].map((amt) => (
                      <button
                        type="button"
                        key={amt}
                        onClick={() => setAddAmount(amt.toString())}
                        className="py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 dark:hover:bg-indigo-950/20 dark:hover:border-indigo-900 dark:hover:text-indigo-400 transition"
                      >
                        + ₹{amt}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={handleAddFundsStripe}
                      disabled={processing}
                      className="py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white rounded-2xl font-bold text-xs shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2 transition"
                    >
                      {processing ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <CreditCard className="w-4 h-4" /> Stripe Top Up
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleAddFundsRazorpay}
                      disabled={processing}
                      className="py-4 bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 disabled:bg-zinc-600 text-white rounded-2xl font-bold text-xs shadow-lg border border-zinc-800 flex items-center justify-center gap-2 transition"
                    >
                      {processing ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Plus className="w-4 h-4" /> Razorpay Cards/UPI
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Transaction Log */}
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] p-8 shadow-sm flex flex-col h-[520px]">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-zinc-950 dark:text-white">Transaction Logs</h3>
                <p className="text-xs text-zinc-400">Chronological history of credits & debits.</p>
              </div>

              <div className="flex-1 overflow-auto space-y-4 pr-2">
                {transactions.length === 0 ? (
                  <div className="flex flex-col items-center justify-center text-center h-full opacity-60 py-12">
                    <AlertCircle size={28} className="text-zinc-400 mb-2" />
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">No Transactions Yet</span>
                  </div>
                ) : (
                  transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between p-3 rounded-2xl hover:bg-zinc-50 dark:hover:bg-zinc-900 border border-transparent hover:border-zinc-100 dark:hover:border-zinc-800/40 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2.5 rounded-xl ${
                            tx.type === "CREDIT"
                              ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400"
                              : "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400"
                          }`}
                        >
                          {tx.type === "CREDIT" ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-zinc-900 dark:text-white block uppercase tracking-wider">
                            {tx.purpose.replace("_", " ")}
                          </span>
                          <span className="text-[10px] text-zinc-400 font-semibold block">
                            Ref: {tx.referenceId}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span
                          className={`text-sm font-black tracking-tight ${
                            tx.type === "CREDIT" ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
                          }`}
                        >
                          {tx.type === "CREDIT" ? "+" : "-"} ₹{tx.amount}
                        </span>
                        <span className="text-[9px] text-zinc-400 block font-bold">
                          {new Date(tx.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        ) : (
          /* Billing & Refunds Tab */
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] p-8 shadow-sm">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-zinc-950 dark:text-white">Active Bookings & Invoices</h3>
              <p className="text-xs text-zinc-400">Complete list of trips, payment statuses, and invoice generation.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-100 dark:border-zinc-800 text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                    <th className="py-4 px-3">Trip details</th>
                    <th className="py-4 px-3">Status</th>
                    <th className="py-4 px-3">Amount</th>
                    <th className="py-4 px-3">Payment</th>
                    <th className="py-4 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/40 text-sm">
                  {trips.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center opacity-65">
                        <AlertCircle className="w-6 h-6 mx-auto mb-2 text-zinc-400" />
                        <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">No Trips Found</p>
                      </td>
                    </tr>
                  ) : (
                    trips.map((trip) => {
                      const isUnpaid = trip.paymentStatus === "UNPAID";
                      const isCompleted = trip.status === "COMPLETED";
                      const isCancelled = trip.status === "CANCELLED";

                      return (
                        <tr key={trip.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-colors">
                          <td className="py-4 px-3 space-y-1">
                            <span className="font-bold text-zinc-900 dark:text-white block">
                              #{trip.id} - {trip.pickupLocation} to {trip.destination}
                            </span>
                            <span className="text-[10px] text-zinc-400 font-bold block">
                              Booked: {new Date(trip.createdAt).toLocaleString()}
                            </span>
                          </td>
                          <td className="py-4 px-3">
                            <span
                              className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-block ${
                                isCompleted
                                  ? "bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400"
                                  : isCancelled
                                  ? "bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400"
                                  : "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400"
                              }`}
                            >
                              {trip.status}
                            </span>
                          </td>
                          <td className="py-4 px-3 font-black text-zinc-900 dark:text-white">
                            ₹{trip.totalFare}
                          </td>
                          <td className="py-4 px-3">
                            <span
                              className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-block ${
                                trip.paymentStatus === "PAID"
                                  ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400"
                                  : trip.paymentStatus === "REFUNDED"
                                  ? "bg-violet-50 dark:bg-violet-950/20 text-violet-600 dark:text-violet-400"
                                  : "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400"
                              }`}
                            >
                              {trip.paymentStatus}
                            </span>
                            {trip.paymentMethod && (
                              <span className="text-[9px] text-zinc-400 block font-bold mt-1">
                                via {trip.paymentMethod}
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {/* Direct Payment Action */}
                              {isCompleted && isUnpaid && (
                                <>
                                  <button
                                    onClick={() => handlePayTripWallet(trip.id, trip.totalFare)}
                                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition shadow-sm"
                                  >
                                    Pay Wallet
                                  </button>
                                  <button
                                    onClick={() => handlePayTripRazorpay(trip)}
                                    className="px-3 py-1.5 bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 text-white rounded-lg text-xs font-bold border border-zinc-700 transition shadow-sm"
                                  >
                                    Razorpay UPI
                                  </button>
                                  <button
                                    onClick={() => handlePayTripStripe(trip)}
                                    className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 rounded-lg text-xs font-bold transition shadow-sm"
                                  >
                                    Stripe Card
                                  </button>
                                </>
                              )}

                              {/* Cancellation Action */}
                              {!isCompleted && !isCancelled && (
                                <button
                                  onClick={() => handleCancelTrip(trip)}
                                  className="px-3 py-1.5 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/40 rounded-lg text-xs font-bold transition"
                                >
                                  Cancel Ride
                                </button>
                              )}

                              {/* Download Invoice */}
                              {trip.paymentStatus === "PAID" && (
                                <button
                                  onClick={() => handleDownloadInvoice(trip.id)}
                                  className="p-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
                                  title="Download Invoice"
                                >
                                  <Download size={14} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Simulated/Mock Gateway Payment Modal */}
      {showMockModal && mockOrderDetails && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
            
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl text-indigo-600">
                <Zap size={24} className="fill-indigo-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-zinc-950 dark:text-white">Simulated Payment Gateway</h3>
                <p className="text-xs text-zinc-400">Sandbox Environment Active</p>
              </div>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 mb-6 space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-zinc-500">Order ID:</span>
                <span className="text-zinc-900 dark:text-white font-mono">{mockOrderDetails.order.id}</span>
              </div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-zinc-500">Currency:</span>
                <span className="text-zinc-900 dark:text-white">INR (₹)</span>
              </div>
              <div className="flex justify-between text-xs font-semibold pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <span className="text-zinc-900 dark:text-white font-bold">Total Amount:</span>
                <span className="text-indigo-600 dark:text-indigo-400 font-black text-lg">₹{mockOrderDetails.amount}</span>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setShowMockModal(false)}
                className="flex-1 py-3 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition"
              >
                Decline
              </button>
              <button
                onClick={handleMockPaymentSuccess}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/20 transition"
              >
                Approve Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </UserLayout>
  );
};

export default WalletCenter;
