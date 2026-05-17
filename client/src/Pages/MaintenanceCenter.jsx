import React, { useState, useEffect } from "react";
import AdminLayout from "../Components/AdminLayout";
import api from "../utils/api";
import { Wrench, Calendar, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { toast } from "react-toastify";

const MaintenanceCenter = () => {
  const [records, setRecords] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState("");

  useEffect(() => {
    fetchRecords();
    fetchVehicles();
  }, []);

  const fetchRecords = async () => {
    try {
      const response = await api.get("/maintenance");
      setRecords(response.data);
    } catch (error) {
      toast.error("Failed to load maintenance records");
    } finally {
      setLoading(false);
    }
  };

  const fetchVehicles = async () => {
      try {
          const response = await api.get("/vehicles");
          setVehicles(response.data);
      } catch (e) {}
  };

  const scheduleNew = async () => {
    if (!selectedVehicle) return toast.warning("Please select a vehicle");
    try {
        await api.post("/maintenance/schedule", {
            vehicle: { id: selectedVehicle },
            serviceType: "General Checkup",
            scheduledDate: new Date().toISOString().split('T')[0]
        });
        toast.success("New service scheduled!");
        fetchRecords();
    } catch (e) {
        toast.error("Scheduling failed");
    }
  };

  const completeService = async (id) => {
    try {
      await api.put(`/maintenance/${id}/complete?cost=150.0`);
      toast.success("Maintenance marked as completed!");
      fetchRecords();
    } catch (error) {
      toast.error("Update failed");
    }
  };

  return (
    <AdminLayout>
      <div className="p-8 bg-zinc-50 dark:bg-zinc-950 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <header className="mb-10 flex justify-between items-end">
            <div>
              <h1 className="text-4xl font-black text-zinc-900 dark:text-white tracking-tighter uppercase italic">
                Maintenance <span className="text-indigo-600">Hub</span>
              </h1>
              <p className="text-zinc-500 font-medium mt-2">Manage vehicle health and service cycles</p>
            </div>
            <div className="flex items-center gap-3">
              <select 
                value={selectedVehicle}
                onChange={(e) => setSelectedVehicle(e.target.value)}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              >
                <option value="">Select Vehicle...</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>{v.name} ({v.licensePlate})</option>
                ))}
              </select>
              <button 
                onClick={scheduleNew}
                className="px-6 py-3 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-bold text-xs hover:scale-105 transition-transform flex items-center gap-2"
              >
                <Calendar size={14} /> Schedule
              </button>
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <Clock className="text-orange-500 mb-4" size={32} />
                <h3 className="text-2xl font-black">{records.filter(r => r.status === 'SCHEDULED').length}</h3>
                <p className="text-xs text-zinc-500 uppercase font-black">Pending Tasks</p>
            </div>
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <Wrench className="text-indigo-500 mb-4" size={32} />
                <h3 className="text-2xl font-black">{records.filter(r => r.status === 'IN_PROGRESS').length}</h3>
                <p className="text-xs text-zinc-500 uppercase font-black">In Service</p>
            </div>
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <CheckCircle className="text-green-500 mb-4" size={32} />
                <h3 className="text-2xl font-black">{records.filter(r => r.status === 'COMPLETED').length}</h3>
                <p className="text-xs text-zinc-500 uppercase font-black">Completed This Month</p>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-100 dark:border-zinc-800">
                <tr>
                  <th className="px-6 py-4 text-xs font-black uppercase text-zinc-500">Vehicle</th>
                  <th className="px-6 py-4 text-xs font-black uppercase text-zinc-500">Service Type</th>
                  <th className="px-6 py-4 text-xs font-black uppercase text-zinc-500">Scheduled Date</th>
                  <th className="px-6 py-4 text-xs font-black uppercase text-zinc-500">Status</th>
                  <th className="px-6 py-4 text-xs font-black uppercase text-zinc-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="px-6 py-4 font-bold">{record.vehicle?.name || "N/A"}</td>
                    <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full text-xs font-medium">
                            {record.serviceType}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-zinc-500">{record.scheduledDate}</td>
                    <td className="px-6 py-4">
                      <span className={`flex items-center gap-1 text-xs font-bold ${
                        record.status === 'COMPLETED' ? 'text-green-600' : 'text-orange-500'
                      }`}>
                        {record.status === 'COMPLETED' ? <CheckCircle size={14}/> : <AlertCircle size={14}/>}
                        {record.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {record.status !== 'COMPLETED' && (
                        <button 
                          onClick={() => completeService(record.id)}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors"
                        >
                          Mark Complete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {records.length === 0 && !loading && (
              <div className="p-20 text-center text-zinc-400">
                <Wrench className="mx-auto mb-4 opacity-20" size={64} />
                <p>No maintenance records found.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default MaintenanceCenter;
