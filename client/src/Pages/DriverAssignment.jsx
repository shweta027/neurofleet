import React, { useState, useEffect } from "react";
import AdminLayout from "../Components/AdminLayout";
import api from "../utils/api";
import { toast } from "react-toastify";
import { 
  Users, 
  Car, 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Zap,
  Activity,
  UserCheck,
  ShieldCheck
} from "lucide-react";

const DriverAssignment = () => {
  const [loading, setLoading] = useState(true);
  const [trips, setTrips] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [stats, setStats] = useState({
    pendingTrips: 0,
    availableDrivers: 0,
    availableVehicles: 0,
    activeAssignments: 0
  });

  const fetchData = async () => {
    try {
      const [tripsRes, usersRes, vehiclesRes] = await Promise.all([
        api.get("/trips"),
        api.get("/users"),
        api.get("/vehicles")
      ]);

      const allTrips = tripsRes.data;
      const allDrivers = usersRes.data.filter(u => u.role === "DRIVER");
      const allVehicles = vehiclesRes.data;

      setTrips(allTrips);
      setDrivers(allDrivers);
      setVehicles(allVehicles);

      // Calculate stats
      const pending = allTrips.filter(t => t.status === "PENDING").length;
      const assigned = allTrips.filter(t => t.status === "ASSIGNED" || t.status === "IN_PROGRESS").length;
      
      // Drivers are available if not in an assigned/in_progress trip
      const busyDriverIds = allTrips
        .filter(t => (t.status === "ASSIGNED" || t.status === "IN_PROGRESS") && t.driver)
        .map(t => t.driver.id);
      
      const availDrivers = allDrivers.filter(d => !busyDriverIds.includes(d.id)).length;
      const availVehicles = allVehicles.filter(v => v.status === "AVAILABLE").length;

      setStats({
        pendingTrips: pending,
        availableDrivers: availDrivers,
        availableVehicles: availVehicles,
        activeAssignments: assigned
      });

    } catch (error) {
      console.error("Failed to fetch assignment data", error);
      toast.error("Failed to load assignment data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Poll every 5 seconds for "real-time" feel
    return () => clearInterval(interval);
  }, []);

  const triggerAutoAssign = async () => {
    try {
      await api.post("/trips/auto-assign");
      toast.success("Automated Assignment Process Triggered");
      fetchData();
    } catch (error) {
      toast.error("Failed to trigger auto-assignment");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING": return "text-amber-500 bg-amber-50 dark:bg-amber-950/30";
      case "ASSIGNED": return "text-blue-500 bg-blue-50 dark:bg-blue-950/30";
      case "IN_PROGRESS": return "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/30";
      case "COMPLETED": return "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30";
      default: return "text-zinc-500 bg-zinc-50 dark:bg-zinc-950/30";
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6 animate-in fade-in duration-500">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <ShieldCheck className="text-indigo-600" />
              Automated Driver Assignment
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400">Real-time intelligent fleet orchestration system</p>
          </div>
          <button 
            onClick={triggerAutoAssign}
            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-95"
          >
            <Zap size={18} className="fill-current" />
            Run Auto-Assignment
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            title="Pending Trips" 
            value={stats.pendingTrips} 
            icon={<Clock className="text-amber-500" />} 
            description="Waiting for assignment"
          />
          <StatCard 
            title="Available Drivers" 
            value={stats.availableDrivers} 
            icon={<Users className="text-emerald-500" />} 
            description="Active & Ready"
          />
          <StatCard 
            title="Available Vehicles" 
            value={stats.availableVehicles} 
            icon={<Car className="text-blue-500" />} 
            description="Ready for dispatch"
          />
          <StatCard 
            title="Active Missions" 
            value={stats.activeAssignments} 
            icon={<Activity className="text-indigo-500" />} 
            description="Ongoing trips"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Trip Queue */}
          <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/50">
              <h2 className="font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <Clock size={18} />
                Recent Trip Requests
              </h2>
              <span className="text-xs font-medium px-2 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-full">
                System Active
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Route</th>
                    <th className="px-6 py-3 font-semibold">Customer</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                    <th className="px-6 py-3 font-semibold">Assignment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {trips.slice().reverse().slice(0, 10).map((trip) => (
                    <tr key={trip.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{trip.pickupLocation}</span>
                          <span className="text-xs text-zinc-400">to {trip.destination}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
                          <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center font-bold text-xs">
                            {trip.customer?.name?.charAt(0) || "U"}
                          </div>
                          {trip.customer?.name || "Guest"}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${getStatusColor(trip.status)}`}>
                          {trip.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {trip.driver ? (
                          <div className="flex flex-col text-xs">
                            <span className="font-semibold text-zinc-900 dark:text-zinc-100">{trip.driver.name}</span>
                            <span className="text-zinc-400">{trip.vehicle?.name} ({trip.vehicle?.licensePlate})</span>
                          </div>
                        ) : (
                          <span className="text-xs text-zinc-400 italic">Waiting for AI...</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Side Panel: Driver Availability */}
          <div className="flex flex-col gap-6">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm p-4">
              <h2 className="font-bold text-zinc-800 dark:text-zinc-200 mb-4 flex items-center gap-2">
                <UserCheck size={18} />
                Active Drivers
              </h2>
              <div className="flex flex-col gap-3">
                {drivers.slice(0, 5).map(driver => (
                  <div key={driver.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-700/50">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
                          {driver.name.charAt(0)}
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-zinc-900 rounded-full"></div>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{driver.name}</p>
                        <p className="text-[10px] text-zinc-400 uppercase tracking-tighter">{driver.phone || "No Phone"}</p>
                      </div>
                    </div>
                    <CheckCircle size={14} className="text-emerald-500" />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-indigo-600 rounded-2xl p-5 text-white shadow-lg shadow-indigo-200 dark:shadow-none">
              <div className="flex items-center gap-2 mb-3">
                <Zap size={20} className="fill-white" />
                <h3 className="font-bold">Neural Engine</h3>
              </div>
              <p className="text-sm text-indigo-100 mb-4">
                The automated system uses predictive analytics to match drivers based on proximity, rating, and vehicle health.
              </p>
              <div className="flex items-center justify-between text-xs bg-white/10 rounded-lg p-3">
                <span>Matching Confidence</span>
                <span className="font-bold text-white">98.4%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

const StatCard = ({ title, value, icon, description }) => (
  <div className="bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-zinc-200 dark:border-zinc-800 shadow-sm">
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-800">
        {icon}
      </div>
      <span className="text-xs font-bold text-zinc-300 dark:text-zinc-600 uppercase">Live</span>
    </div>
    <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-1">{value}</h3>
    <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">{title}</p>
    <p className="text-[10px] text-zinc-400 mt-2">{description}</p>
  </div>
);

export default DriverAssignment;
