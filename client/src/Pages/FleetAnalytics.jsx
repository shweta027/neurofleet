import React, { useState, useEffect } from "react";
import AdminLayout from "../Components/AdminLayout";
import api from "../utils/api";
import { BarChart as BarChartIcon, TrendingUp, Shield, Map, Activity, Zap, History, Clock } from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const FleetAnalytics = () => {
  const [history, setHistory] = useState([]);
  const [performance, setPerformance] = useState(null);
  const [predictions, setPredictions] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
        try {
            const historyRes = await api.get("/analytics/ride-history");
            const perfRes = await api.get("/analytics/fleet-performance");
            const predRes = await api.get("/predictions/availability");
            setHistory(historyRes.data);
            setPerformance(perfRes.data);
            setPredictions(predRes.data);
        } catch (error) {
            console.error("Failed to load analytics");
        }
    };
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const predictionChartData = {
    labels: predictions.map(p => p.label),
    datasets: [
      {
        label: 'Predicted Availability',
        data: predictions.map(p => p.availableVehicles),
        borderColor: 'rgb(79, 70, 229)',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Demand Forecast',
        data: predictions.map(p => p.demandForecast),
        borderColor: 'rgb(244, 63, 94)',
        borderDash: [5, 5],
        tension: 0.4,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0,0,0,0.05)',
        }
      },
      x: {
        grid: {
          display: false,
        }
      }
    }
  };

  return (
    <AdminLayout>
      <div className="p-8 bg-zinc-50 dark:bg-zinc-950 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <header className="mb-10">
            <h1 className="text-4xl font-black text-zinc-900 dark:text-white tracking-tighter uppercase italic">
              Intelligence <span className="text-indigo-600">Hub</span>
            </h1>
            <p className="text-zinc-500 font-medium mt-2">Advanced Fleet Performance & Ride Analytics</p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            {/* Performance Comparison */}
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-[2.5rem] p-8 border border-zinc-200 dark:border-zinc-800 shadow-xl">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-xl font-black flex items-center gap-2">
                        <TrendingUp className="text-indigo-600" />
                        Fleet Performance Comparison
                    </h2>
                    <select className="bg-zinc-100 dark:bg-zinc-800 border-none rounded-xl text-xs font-bold px-4 py-2">
                        <option>Last 30 Days</option>
                        <option>Last Quarter</option>
                    </select>
                </div>

                <div className="space-y-8">
                    {performance?.labels.map((label, idx) => (
                        <div key={label} className="space-y-2">
                            <div className="flex justify-between text-xs font-black uppercase tracking-widest text-zinc-500">
                                <span>{label} Efficiency</span>
                                <span className="text-indigo-600">{performance.efficiency[idx]}%</span>
                            </div>
                            <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-gradient-to-r from-indigo-600 to-violet-500 rounded-full transition-all duration-1000"
                                    style={{ width: `${performance.efficiency[idx]}%` }}
                                ></div>
                            </div>
                            <div className="flex gap-4 text-[10px] font-bold text-zinc-400">
                                <span className="flex items-center gap-1"><Shield size={10}/> Uptime: {performance.uptime[idx]}%</span>
                                <span className="flex items-center gap-1"><Zap size={10}/> CO2 Saved: {performance.co2Saved[idx]}kg</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Quick Stats */}
            <div className="space-y-6">
                <div className="bg-indigo-600 rounded-[2rem] p-8 text-white shadow-2xl relative overflow-hidden group">
                    <Activity className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-125 transition-transform duration-500" size={120} />
                    <h3 className="text-xs font-black uppercase tracking-widest opacity-70 mb-1">Total Trips Analyzed</h3>
                    <p className="text-4xl font-black">{history.length}</p>
                    <div className="mt-6 flex items-center gap-2 text-xs font-bold bg-white/10 w-fit px-3 py-1 rounded-full">
                        <TrendingUp size={12} /> +12.5% vs last week
                    </div>
                </div>
                <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-8 border border-zinc-200 dark:border-zinc-800 shadow-lg">
                    <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-6 flex items-center gap-2">
                        <Map size={14} className="text-indigo-600" /> Top Destinations
                    </h3>
                    <div className="space-y-4">
                        {performance?.topDestinations?.map((dest, i) => (
                            <div key={i} className="flex justify-between items-center">
                                <span className="text-sm font-bold">{dest.name}</span>
                                <span className="text-xs bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded-lg">{dest.count} trips</span>
                            </div>
                        ))}
                        {(!performance?.topDestinations || performance.topDestinations.length === 0) && (
                            <p className="text-xs text-zinc-500 italic">Calculating travel trends...</p>
                        )}
                    </div>
                </div>
            </div>
          </div>

          {/* Fleet Availability Prediction */}
          <div className="bg-white dark:bg-zinc-900 rounded-[2.5rem] p-8 border border-zinc-200 dark:border-zinc-800 shadow-xl mb-12">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-black flex items-center gap-2">
                    <Clock className="text-indigo-600" />
                    Fleet Availability Prediction (24h)
                </h2>
                <div className="flex gap-4 text-[10px] font-bold">
                    <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-indigo-600"></div> Predicted Available</span>
                    <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-rose-500"></div> Demand Forecast</span>
                </div>
            </div>
            <div className="h-64 w-full">
                <Line data={predictionChartData} options={chartOptions} />
            </div>
          </div>

          {/* Ride History Table */}
          <div className="bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden">
            <div className="p-8 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                <h2 className="text-xl font-black flex items-center gap-2">
                    <History className="text-indigo-600" />
                    Ride History Analytics
                </h2>
                <button className="text-xs font-black uppercase tracking-widest text-indigo-600 hover:underline">Download Report</button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-zinc-50 dark:bg-zinc-800/30">
                        <tr>
                            <th className="px-8 py-4 text-[10px] font-black uppercase text-zinc-500">Trip ID</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase text-zinc-500">Route</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase text-zinc-500">Status</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase text-zinc-500">Timestamp</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                        {history.map(trip => (
                            <tr key={trip.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                                <td className="px-8 py-5 font-bold text-zinc-400 text-sm">#{trip.id}</td>
                                <td className="px-8 py-5">
                                    <div className="flex items-center gap-3">
                                        <div className="text-sm font-bold">{trip.pickup}</div>
                                        <div className="h-px w-4 bg-zinc-300"></div>
                                        <div className="text-sm font-bold text-indigo-600">{trip.destination}</div>
                                    </div>
                                </td>
                                <td className="px-8 py-5">
                                    <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-[10px] font-black uppercase rounded-full">
                                        {trip.status}
                                    </span>
                                </td>
                                <td className="px-8 py-5 text-sm text-zinc-500">{new Date(trip.date).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default FleetAnalytics;
