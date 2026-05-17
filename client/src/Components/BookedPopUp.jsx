import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Clock, UserCheck, MapPin, CheckCircle, Navigation } from 'lucide-react';

const BookingSuccessModal = ({ isOpen, ride, onClose, onViewRides }) => {
  const getStatusConfig = (status) => {
    switch (status) {
      case 'PENDING': return { icon: Clock, label: 'Finding Driver...', color: 'text-amber-500', bg: 'bg-amber-500/10' };
      case 'DRIVER_ASSIGNED': return { icon: UserCheck, label: 'Driver Assigned', color: 'text-blue-500', bg: 'bg-blue-500/10' };
      case 'DRIVER_ARRIVING': return { icon: MapPin, label: 'Driver Arriving', color: 'text-indigo-500', bg: 'bg-indigo-500/10' };
      case 'ONGOING': return { icon: Navigation, label: 'Trip Ongoing', color: 'text-emerald-500', bg: 'bg-emerald-500/10' };
      case 'COMPLETED': return { icon: CheckCircle, label: 'Trip Completed', color: 'text-green-600', bg: 'bg-green-600/10' };
      default: return { icon: Check, label: 'Confirmed', color: 'text-emerald-600', bg: 'bg-emerald-600/10' };
    }
  };

  const statusConfig = getStatusConfig(ride?.status);
  const StatusIcon = statusConfig.icon;

  return (
    <AnimatePresence>
      {isOpen && ride && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-zinc-900/60 dark:bg-black/80 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="bg-white dark:bg-zinc-900 rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl border border-zinc-200 dark:border-zinc-800 text-center relative overflow-hidden"
          >
            <div className={`w-20 h-20 mx-auto ${statusConfig.bg} ${statusConfig.color} rounded-3xl flex items-center justify-center mb-6 shadow-lg`}>
                <StatusIcon size={40} className="animate-pulse" />
            </div>

            <h3 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight mb-1">
              {statusConfig.label}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-8 uppercase font-bold tracking-widest">
              Ride ID: {ride.id}
            </p>

            {/* Fare Breakdown */}
            <div className="bg-zinc-50 dark:bg-zinc-950/50 rounded-3xl p-6 space-y-4 text-left mb-8 border border-zinc-100 dark:border-zinc-800/50">
                <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">Trip Fare Breakdown</h4>
                <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-zinc-500">Base Fare</span>
                        <span className="font-bold text-zinc-900 dark:text-white">₹{ride.fareBreakdown?.baseFare}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-zinc-500">Distance ({ride.distance})</span>
                        <span className="font-bold text-zinc-900 dark:text-white">₹{ride.fareBreakdown?.distanceFare}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-zinc-500">Time Charge</span>
                        <span className="font-bold text-zinc-900 dark:text-white">₹{ride.fareBreakdown?.timeCharge}</span>
                    </div>
                    {ride.fareBreakdown?.surgeMultiplier > 1 && (
                        <div className="flex justify-between items-center text-sm text-amber-600 dark:text-amber-400">
                            <span className="flex items-center gap-1 font-bold"><Clock size={12} /> Surge (Peak Hours)</span>
                            <span className="font-black">x{ride.fareBreakdown.surgeMultiplier}</span>
                        </div>
                    )}
                    <div className="pt-3 mt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
                        <span className="font-black text-zinc-900 dark:text-white">Total Amount</span>
                        <span className="text-xl font-black text-emerald-600">₹{ride.fareAmount}</span>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={onClose}
                className="flex-1 py-4 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white rounded-2xl font-black text-sm transition-all active:scale-95"
              >
                Close
              </button>
              <button
                onClick={onViewRides}
                className="flex-1 py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-black text-sm shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
              >
                My Rides
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BookingSuccessModal;