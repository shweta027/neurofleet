import React, { useState, useEffect } from "react";
import AdminLayout from "../Components/AdminLayout";
import api from "../utils/api";
import { Bell, Clock, User, AlertTriangle } from "lucide-react";

const SignalCenter = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const response = await api.get("/alerts");
        setAlerts(response.data);
      } catch (error) {
        console.error("Failed to fetch alerts", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Signal Center</h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">View and manage all broadcasted alerts</p>
          </div>
          <div className="bg-rose-100 dark:bg-rose-900/30 px-4 py-2 rounded-lg flex items-center gap-2">
            <AlertTriangle className="text-rose-600 dark:text-rose-400 w-5 h-5" />
            <span className="text-rose-700 dark:text-rose-300 font-medium">{alerts.length} Total Signals</span>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : (
          <div className="grid gap-4">
            {alerts.length === 0 ? (
              <div className="bg-white dark:bg-zinc-900 p-12 text-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700">
                <p className="text-zinc-500">No signals broadcasted yet.</p>
              </div>
            ) : (
              alerts.map((alert) => (
                <div 
                  key={alert.id} 
                  className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                        <Bell className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <h3 className="font-bold text-lg text-zinc-900 dark:text-white">{alert.title}</h3>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <Clock className="w-3 h-3" />
                      {new Date(alert.timestamp).toLocaleString('en-US', { 
                        month: 'short', 
                        day: '2-digit', 
                        year: 'numeric', 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </div>
                  <p className="text-zinc-700 dark:text-zinc-300 mb-4 ml-11">
                    {alert.message}
                  </p>
                  <div className="flex items-center gap-2 ml-11 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    <User className="w-3 h-3" />
                    Broadcasted by: {alert.sender}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default SignalCenter;
