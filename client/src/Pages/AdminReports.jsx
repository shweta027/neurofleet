import React, { useState } from 'react';
import AdminLayout from '../Components/AdminLayout';
import { FileText, Download, PieChart, Users, Car, DollarSign, Calendar } from 'lucide-react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const AdminReports = () => {
    const [generating, setGenerating] = useState(null);

    const reportTypes = [
        {
            id: 'fleet_summary',
            title: 'Fleet Operational Summary',
            description: 'Comprehensive overview of all vehicles, their status, and recent activity.',
            icon: Car,
            color: 'bg-blue-500',
            endpoint: '/reports/fleet/summary',
            filename: 'fleet_summary.pdf'
        },
        {
            id: 'revenue_report',
            title: 'Financial & Revenue Report',
            description: 'Detailed analysis of earnings, fuel costs, and maintenance expenses.',
            icon: DollarSign,
            color: 'bg-emerald-500',
            endpoint: '/reports/fleet/summary', // Reusing for demo, could be different
            filename: 'revenue_analysis.pdf'
        },
        {
            id: 'user_analytics',
            title: 'User Engagement Analytics',
            description: 'Insights into user behavior, most active customers, and feedback trends.',
            icon: Users,
            color: 'bg-indigo-500',
            endpoint: '/reports/fleet/summary',
            filename: 'user_analytics.pdf'
        },
        {
            id: 'maintenance_log',
            title: 'Maintenance & Health Log',
            description: 'Track vehicle service history, upcoming repairs, and health scores.',
            icon: Activity,
            color: 'bg-rose-500',
            endpoint: '/reports/fleet/summary',
            filename: 'maintenance_log.pdf'
        }
    ];

    const downloadReport = async (report) => {
        setGenerating(report.id);
        try {
            const response = await api.get(report.endpoint, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', report.filename);
            document.body.appendChild(link);
            link.click();
            toast.success(`${report.title} generated successfully!`);
        } catch (error) {
            console.error("Report generation failed", error);
            toast.error("Failed to generate report. Please try again.");
        } finally {
            setGenerating(null);
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-8 animate-in fade-in duration-700">
                <header>
                    <h1 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tighter">
                        Report Management
                    </h1>
                    <p className="text-zinc-500 dark:text-zinc-400 font-medium">
                        Generate and export detailed operational and analytical reports
                    </p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {reportTypes.map((report) => (
                        <div key={report.id} className="bg-white dark:bg-zinc-900 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 p-8 shadow-xl hover:shadow-2xl transition-all group">
                            <div className="flex items-start justify-between mb-6">
                                <div className={`${report.color} p-4 rounded-2xl text-white shadow-lg shadow-${report.color.split('-')[1]}-500/30`}>
                                    <report.icon size={28} />
                                </div>
                                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded-full">
                                    PDF Format
                                </div>
                            </div>
                            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">{report.title}</h3>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-8 leading-relaxed">
                                {report.description}
                            </p>
                            <button
                                onClick={() => downloadReport(report)}
                                disabled={generating === report.id}
                                className="w-full flex items-center justify-center gap-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-black py-4 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                            >
                                {generating === report.id ? (
                                    <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <Download size={18} />
                                        GENERATE REPORT
                                    </>
                                )}
                            </button>
                        </div>
                    ))}
                </div>

                <div className="bg-indigo-600 rounded-[2.5rem] p-10 text-white relative overflow-hidden">
                    <PieChart className="absolute -right-10 -bottom-10 opacity-10" size={240} />
                    <div className="relative z-10 max-w-xl">
                        <h2 className="text-2xl font-black mb-4">Custom Report Schedule</h2>
                        <p className="text-indigo-100 mb-8 font-medium">
                            Need automated weekly or monthly reports? Configure your delivery preferences and we'll send them straight to your inbox.
                        </p>
                        <button className="bg-white text-indigo-600 font-black px-8 py-4 rounded-2xl shadow-xl hover:bg-indigo-50 transition-colors flex items-center gap-2">
                            <Calendar size={18} />
                            CONFIGURE SCHEDULER
                        </button>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminReports;
