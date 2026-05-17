import React from "react";
import AdminLayout from "../Components/AdminLayout";

import {
  Activity,
  Bell,
  BrainCircuitIcon,
  CloudLightning,
  FileText,
  MapIcon,
  MapPinCheckIcon,
  PlayCircleIcon,
  Route,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import {
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiNavigation,
  FiTrendingDown,
  FiTrendingUp,
  FiTruck,
  FiUsers,
} from "react-icons/fi";
import FleetHeatmap from "../Components/FleetHeatMap";
import KpiCards from "../Components/KPICards";
import HourlyChart from "../Components/HourlyChart";
import Loading from "../Components/Loading";
import { useEffect } from "react";
import { useState } from "react";
import api from "../utils/api";
import { toast } from "react-toastify";

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalFleet: 0,
    activeVehicles: 0,
    electrification: 0,
    needsService: 0,
  });
  const [vehicles, setVehicles] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get("admin/dashboard/kpi");
        setStats(response.data);
        setVehicles(response.data.vehicles || []);
      } catch (error) {
        console.error("Failed to load KPI", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const activePercent = stats.totalFleet > 0 ? (stats.activeVehicles / stats.totalFleet) * 100 : 0;
  const servicePercent = stats.totalFleet > 0 ? (stats.needsService / stats.totalFleet) * 100 : 0;

  const [isOptimizing, setIsOptimizing] = useState(false);
  const [aiStats, setAiStats] = useState({
    status: 'Offline',
    optimizedCount: 0,
    confidence: 0,
  });
  const [alertMessage, setAlertMessage] = useState("");

  const runNeuralRouting = async () => {
    setIsOptimizing(true);
    try {
      const fleetResponse = await api.get('/vehicles');
      const realFleetData = fleetResponse.data;
      setVehicles(realFleetData);

      const response = await fetch('https://neuroengine-p4lv.onrender.com/api/ai/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicles: realFleetData })
      });

      if (!response.ok) throw new Error("AI Engine unreachable");

      const data = await response.json();
      setAiStats({
        status: 'Online',
        optimizedCount: data.activeRoutesOptimized,
        confidence: data.aiConfidenceScore
      });

      toast.success(`Neural Routing Complete! Saved ${data.co2SavedKg}kg of CO2.`);
    } catch (error) {
      console.error(error);
      toast.error("Neural Engine is offline. Please start the Python server.");
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await api.get('/export/users/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'users_analytics.csv');
      document.body.appendChild(link);
      link.click();
      toast.success("CSV Exported successfully!");
    } catch (error) {
      console.error("CSV Export failed", error);
      toast.error("Failed to export CSV");
    }
  };

  const handleExportPDF = async () => {
    try {
      const response = await api.get('/export/users/pdf', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'users_report.pdf');
      document.body.appendChild(link);
      link.click();
      toast.success("PDF Downloaded successfully!");
    } catch (error) {
      console.error("PDF Download failed", error);
      toast.error("Failed to download PDF");
    }
  };

  const triggerEmergencyAlert = async () => {
    if (!alertMessage.trim()) {
        toast.error("Please enter an alert message");
        return;
    }
    try {
      await api.post('/alerts/trigger', {
        title: "Fleet Emergency",
        message: alertMessage,
        email: "satis@gmail.com" 
      });
      toast.warning("Broadcast System Alert Sent!");
      setAlertMessage(""); // Clear after sending
    } catch (error) {
      console.error("Alert trigger failed", error);
      toast.error("Failed to broadcast alert");
    }
  };

  const kpiData = [
    {
      title: "Total Fleet",
      value: stats.totalFleet.toString(),
      trend: "Synced",
      trendDirection: "up",
      icon: <FiTruck size={24} />,
      color: "blue",
      progress: 100,
    },
    {
      title: "Active on Road",
      value: stats.activeVehicles.toString(),
      trend: "Live",
      trendDirection: "up",
      icon: <Activity size={24} />,
      color: "green",
      progress: activePercent,
    },
    {
      title: "Electrification",
      value: `${stats.electrification}%`,
      trend: "EV Ratio",
      trendDirection: "up",
      icon: <CloudLightning size={24} />,
      color: "purple",
      progress: stats.electrification,
    },
    {
      title: "Maintenance",
      value: stats.needsService.toString(),
      trend: "Service queue",
      trendDirection: "down",
      icon: <Wrench size={24} />,
      color: "red",
      progress: servicePercent,
    },
    {
      title: "AI Routes",
      value: isOptimizing ? "..." : aiStats.optimizedCount.toString(),
      trend: aiStats.status === 'Offline' ? "Offline" : `${aiStats.confidence}% Confidence`,
      trendDirection: aiStats.status === 'Offline' ? "down" : "up",
      icon: <Route size={24} className={isOptimizing ? "animate-spin" : ""} />,
      color: aiStats.status === 'Offline' ? "zinc" : "indigo",
      progress: aiStats.status === 'Offline' ? 0 : aiStats.confidence,
    },
  ];

  const [predictions, setPredictions] = useState([]);

  useEffect(() => {
    const fetchPredictions = async () => {
        try {
            const res = await api.get('/predictions/availability');
            setPredictions(res.data);
        } catch (error) {
            console.error("Failed to fetch predictions", error);
        }
    };
    fetchPredictions();
    const interval = setInterval(fetchPredictions, 10000);
    return () => clearInterval(interval);
  }, []);

  const downloadFleetReport = async () => {
    try {
      const response = await api.get('/reports/fleet/summary', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'fleet_operational_report.pdf');
      document.body.appendChild(link);
      link.click();
      toast.success("Operational Report Downloaded!");
    } catch (error) {
      toast.error("Failed to download report");
    }
  };

  const handleExportPredictionsCSV = async () => {
    try {
      const response = await api.get('/export/predictions/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'fleet_predictions.csv');
      document.body.appendChild(link);
      link.click();
      toast.success("Predictions exported successfully!");
    } catch (error) {
      console.error("Predictions export failed", error);
      toast.error("Failed to export predictions");
    }
  };

  if (loading) return <Loading />;

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            Urban Mobility Insights
          </h1>
          <div className="flex gap-3">
            <button
              onClick={downloadFleetReport}
              className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm transition-colors flex items-center gap-2"
            >
              <Bell size={16} />
              Fleet Report
            </button>
            <button
              onClick={() => window.location.href = '/admin/reports'}
              className="px-4 py-2 text-sm font-medium bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg shadow-sm hover:scale-105 transition-all flex items-center gap-2"
            >
              <FileText size={16} />
              Report Management
            </button>
            <button
              onClick={handleExportCSV}
              className="px-4 py-2 text-sm font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
            >
              Export Users
            </button>
            <button
              onClick={handleExportPredictionsCSV}
              className="px-4 py-2 text-sm font-medium bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            >
              Export Predictions
            </button>
          </div>
        </div>

        {/* Prediction Section */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-5">
            <h2 className="text-lg font-semibold mb-4 text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
                <Sparkles className="text-amber-500" />
                Fleet Availability Forecast (Next 24h)
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-9 gap-4">
                {predictions.map((p, i) => (
                    <div key={i} className="flex flex-col items-center p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800">
                        <span className="text-[10px] uppercase font-bold text-zinc-400">{p.time}</span>
                        <span className="text-lg font-black text-indigo-600 dark:text-indigo-400">{p.availableVehicles}</span>
                        <div className="w-full bg-zinc-200 dark:bg-zinc-700 h-1 mt-2 rounded-full overflow-hidden">
                            <div className="bg-indigo-500 h-full" style={{ width: `${(p.availableVehicles / stats.totalFleet) * 100}%` }}></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
          <button
            onClick={runNeuralRouting}
            disabled={isOptimizing}
            className="group relative flex items-center gap-3 px-6 py-3 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-full font-black text-xs uppercase tracking-widest shadow-2xl hover:scale-105 transition-all active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
          >
            <BrainCircuitIcon size={16} className={isOptimizing ? "animate-pulse text-rose-50" : "group-hover:text-indigo-500 transition-colors"} />
            {isOptimizing ? "Calculating..." : "Run Neural Engine"}
          </button>

          <button
            onClick={async () => {
                try {
                    await api.post('/trips/auto-assign');
                    toast.success("Automated Driver Assignment Complete!");
                } catch (error) {
                    toast.error("Assignment failed");
                }
            }}
            className="flex items-center gap-3 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-black text-xs uppercase tracking-widest shadow-lg transition-all active:scale-95"
          >
            <Users className="w-4 h-4" />
            Auto-Assign Drivers
          </button>

          <div className="flex-1 max-w-md flex items-center gap-2">
            <input 
              type="text" 
              value={alertMessage}
              onChange={(e) => setAlertMessage(e.target.value)}
              placeholder="Type broadcast message..."
              className="flex-1 px-4 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all text-zinc-900 dark:text-zinc-100"
            />
            <button
                onClick={triggerEmergencyAlert}
                className="flex items-center gap-3 px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-full font-black text-xs uppercase tracking-widest shadow-lg transition-all active:scale-95 whitespace-nowrap"
            >
                <Bell className="w-4 h-4 animate-bounce" />
                Broadcast Alert
            </button>
          </div>
        </div>

        <div className="dashboard-wrapper mb-2">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8">
            {kpiData.map((kpi, index) => (
              <KpiCards
                key={index}
                title={kpi.title}
                value={kpi.value}
                icon={kpi.icon}
                trend={kpi.trend}
                trendDirection={kpi.trendDirection}
                color={kpi.color}
                progress={kpi.progress}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-125">
          <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-5 flex flex-col">
            <h2 className="text-lg font-semibold mb-4 text-zinc-800 dark:text-zinc-100">
              Vehicle Heatmap
            </h2>
            <div className="flex-1 rounded-lg overflow-hidden relative border border-zinc-100 dark:border-zinc-800">
              <FleetHeatmap vehicles={vehicles} />
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-5 flex flex-col">
            <h2 className="text-lg font-semibold mb-4 text-zinc-800 dark:text-zinc-100">
              Hourly Activity
            </h2>
            <div className="flex-1 relative">
              <HourlyChart />
            </div>
          </div>
        </div>

        {/* Live Operations Monitor */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                        <Activity className="text-rose-500 animate-pulse" />
                        Live Operations Monitor
                    </h2>
                    <p className="text-xs text-zinc-500 font-medium">Real-time fleet lifecycle tracking</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div>
                    System Online
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {vehicles.filter(v => v.status === 'IN_USE').slice(0, 6).map((vehicle, idx) => {
                    const statuses = ['DRIVER_ASSIGNED', 'DRIVER_ARRIVING', 'ONGOING', 'COMPLETED'];
                    const currentStatus = statuses[idx % statuses.length];
                    
                    return (
                        <div key={idx} className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 transition-all hover:border-indigo-500/30">
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <p className="text-[10px] font-black text-zinc-400 uppercase">{vehicle.licensePlate || 'NF-LIVE'}</p>
                                    <h4 className="font-bold text-zinc-900 dark:text-white">{vehicle.name || vehicle.model}</h4>
                                </div>
                                <span className={`px-2 py-1 rounded-md text-[8px] font-black uppercase tracking-tighter ${
                                    currentStatus === 'ONGOING' ? 'bg-emerald-500 text-white' :
                                    currentStatus === 'DRIVER_ARRIVING' ? 'bg-amber-500 text-white' :
                                    'bg-indigo-500 text-white'
                                }`}>
                                    {currentStatus.replace('_', ' ')}
                                </span>
                            </div>
                            
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                                    <MapIcon size={12} className="text-indigo-500" />
                                    <span className="truncate">{vehicle.currentLocation}</span>
                                </div>
                                <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                                    <CloudLightning size={12} className="text-emerald-500" />
                                    <span>Battery: {vehicle.batteryLevel}%</span>
                                </div>
                            </div>
                            
                            <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                                <div className="flex -space-x-2">
                                    <div className="w-6 h-6 rounded-full bg-zinc-200 dark:bg-zinc-700 border-2 border-white dark:border-zinc-900 flex items-center justify-center text-[8px] font-bold">DR</div>
                                    <div className="w-6 h-6 rounded-full bg-indigo-500 border-2 border-white dark:border-zinc-900 flex items-center justify-center text-[8px] text-white font-bold">U</div>
                                </div>
                                <button className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 hover:underline">Track Neural Path</button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
