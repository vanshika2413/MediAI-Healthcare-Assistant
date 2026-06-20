import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Users, 
  MessageSquare, 
  Activity, 
  FileText, 
  Loader2, 
  ShieldCheck, 
  Clock, 
  Sparkles,
  PieChart as PieIcon,
  TrendingUp
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';

interface Stats {
  totals: {
    users: number;
    chats: number;
    symptomChecks: number;
    reports: number;
  };
  actionDistribution: { name: string; value: number }[];
  registrationTrend: { date: string; users: number }[];
  recentActivity: {
    _id: string;
    action: string;
    timestamp: string;
    user: {
      name: string;
      email: string;
    };
  }[];
}

const COLORS = ['#2563EB', '#22C55E', '#A855F7', '#F59E0B', '#EF4444', '#0F172A'];

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/api/admin/stats');
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Unauthorized: Only system administrators are allowed to load analytics.');
    } finally {
      setLoading(false);
    }
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'login': return { text: 'Login Session', color: 'bg-slate-100 text-slate-700' };
      case 'chat': return { text: 'Chat Message', color: 'bg-blue-100 text-blue-700' };
      case 'symptom_check': return { text: 'Symptom Check', color: 'bg-emerald-100 text-emerald-700' };
      case 'report_analysis': return { text: 'Report Analysis', color: 'bg-purple-100 text-purple-700' };
      case 'medicine_lookup': return { text: 'Drug Lookup', color: 'bg-amber-100 text-amber-700' };
      case 'profile_update': return { text: 'Profile Update', color: 'bg-sky-100 text-sky-700' };
      default: return { text: action, color: 'bg-slate-100 text-slate-500' };
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
        <span className="mt-3 text-slate-500 font-medium">Aggregating global telemetry data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center bg-slate-50 border border-slate-100 rounded-3xl p-12 max-w-xl mx-auto space-y-4">
        <ShieldCheck size={40} className="text-danger mx-auto" />
        <h4 className="font-bold text-textMain text-lg">System Access Denied</h4>
        <p className="text-xs text-slate-500 leading-relaxed">
          {error}
        </p>
        <div className="pt-2">
          <button
            onClick={() => window.location.href = '/dashboard'}
            className="bg-primary hover:bg-primary-dark text-white font-bold text-xs px-5 py-3 rounded-xl shadow-premium transition-all cursor-pointer"
          >
            Go to Patient Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-textMain tracking-tight">Admin System Telemetry</h1>
          <p className="text-slate-500 text-sm mt-0.5">Audit patient registration counts, activity frequencies, and model queries.</p>
        </div>
        <div className="text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-bold self-start sm:self-auto">
          <ShieldCheck size={16} />
          <span>System Integrity Secure</span>
        </div>
      </div>

      {stats && (
        <div className="space-y-6">
          {/* Totals Metric cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-card p-6 border border-borderColor rounded-3xl shadow-premium flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Total Patients</span>
                <span className="text-3xl font-extrabold text-textMain block">{stats.totals.users}</span>
              </div>
              <div className="bg-primary/10 p-3.5 rounded-2xl text-primary">
                <Users size={24} />
              </div>
            </div>

            <div className="bg-card p-6 border border-borderColor rounded-3xl shadow-premium flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">AI Chats Logged</span>
                <span className="text-3xl font-extrabold text-textMain block">{stats.totals.chats}</span>
              </div>
              <div className="bg-blue-100 text-blue-600 p-3.5 rounded-2xl">
                <MessageSquare size={24} />
              </div>
            </div>

            <div className="bg-card p-6 border border-borderColor rounded-3xl shadow-premium flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Symptom Checker Audits</span>
                <span className="text-3xl font-extrabold text-textMain block">{stats.totals.symptomChecks}</span>
              </div>
              <div className="bg-emerald-100 text-emerald-600 p-3.5 rounded-2xl">
                <Activity size={24} />
              </div>
            </div>

            <div className="bg-card p-6 border border-borderColor rounded-3xl shadow-premium flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Reports Processed</span>
                <span className="text-3xl font-extrabold text-textMain block">{stats.totals.reports}</span>
              </div>
              <div className="bg-purple-100 text-purple-600 p-3.5 rounded-2xl">
                <FileText size={24} />
              </div>
            </div>
          </div>

          {/* Graphs Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie Chart action distribution */}
            <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium flex flex-col h-[380px]">
              <h3 className="font-bold text-textMain text-sm uppercase tracking-wider flex items-center gap-1.5 mb-4">
                <PieIcon size={16} className="text-primary" /> Action Type Share
              </h3>
              <div className="flex-1 min-h-0">
                {stats.actionDistribution.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.actionDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {stats.actionDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    No transactions captured yet.
                  </div>
                )}
              </div>
            </div>

            {/* Bar Chart registration Trend */}
            <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium flex flex-col h-[380px]">
              <h3 className="font-bold text-textMain text-sm uppercase tracking-wider flex items-center gap-1.5 mb-4">
                <TrendingUp size={16} className="text-primary" /> Patient Signups (Last 7 Days)
              </h3>
              <div className="flex-1 min-h-0">
                {stats.registrationTrend.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.registrationTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                      <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="users" fill="#2563EB" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    No patient signups logged in the last week.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Ledger logs */}
          <div className="bg-card p-6 rounded-3xl border border-borderColor shadow-premium space-y-4">
            <h3 className="font-bold text-textMain text-sm uppercase tracking-wider flex items-center gap-1.5">
              <Clock size={16} className="text-primary" /> Live Audit Ledger
            </h3>

            <div className="border border-borderColor rounded-2xl overflow-hidden overflow-x-auto bg-white">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-borderColor text-xs font-bold text-slate-500 uppercase">
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Patient Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Transaction Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderColor text-sm text-slate-600">
                  {stats.recentActivity.map((log) => {
                    const actionBadge = getActionLabel(log.action);
                    return (
                      <tr key={log._id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3.5 px-4 text-xs text-slate-500">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-textMain">
                          {log.user?.name || 'Deleted Account'}
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {log.user?.email || 'N/A'}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${actionBadge.color}`}>
                            {actionBadge.text}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
