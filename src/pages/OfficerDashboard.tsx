import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { complaintApi, aiApi } from '../services/api';
import { Complaint, SummaryStats, ComplaintStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import {
  ShieldCheck,
  Sparkles,
  Download,
  Search,
  Filter,
  AlertTriangle,
  Clock,
  Loader2,
  CheckCircle2,
  Star,
  FileText,
  MapPin,
  Calendar,
  ThumbsUp,
  ArrowUpDown,
  ExternalLink,
  MessageSquare,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';

export const OfficerDashboard: React.FC = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [stats, setStats] = useState<SummaryStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // AI Briefing State
  const [aiSummary, setAiSummary] = useState<string>('');
  const [aiSource, setAiSource] = useState<string>('');
  const [generatingAi, setGeneratingAi] = useState(false);

  // Inline status update state
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [remarkModalComplaint, setRemarkModalComplaint] = useState<Complaint | null>(null);
  const [inlineRemark, setInlineRemark] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsRes, complaintsRes] = await Promise.all([
        complaintApi.getStats(),
        complaintApi.getComplaints(),
      ]);

      if (statsRes.success && statsRes.stats) {
        setStats(statsRes.stats);
      }
      if (complaintsRes.success && complaintsRes.complaints) {
        setComplaints(complaintsRes.complaints);
      }
    } catch (err) {
      console.error('Error loading officer dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle AI Briefing Generation
  const handleGenerateAiSummary = async () => {
    if (!stats) return;
    try {
      setGeneratingAi(true);
      const res = await aiApi.getOfficerSummary(stats);
      if (res.success && res.summary) {
        setAiSummary(res.summary);
        setAiSource(res.source || 'gemini');
      }
    } catch (err) {
      console.error('Error generating AI briefing:', err);
    } finally {
      setGeneratingAi(false);
    }
  };

  // Inline status change handler
  const handleStatusChange = async (complaintId: string, newStatus: ComplaintStatus) => {
    try {
      setUpdatingId(complaintId);
      const res = await complaintApi.updateStatus(complaintId, { status: newStatus });
      if (res.success && res.complaint) {
        setComplaints((prev) =>
          prev.map((c) => (c._id === complaintId ? res.complaint : c))
        );
        // Refresh summary metrics
        const statsRes = await complaintApi.getStats();
        if (statsRes.success && statsRes.stats) setStats(statsRes.stats);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Inline remark submission handler
  const handleSaveRemark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remarkModalComplaint) return;

    try {
      setUpdatingId(remarkModalComplaint._id);
      const res = await complaintApi.updateStatus(remarkModalComplaint._id, {
        officerRemark: inlineRemark,
      });

      if (res.success && res.complaint) {
        setComplaints((prev) =>
          prev.map((c) => (c._id === remarkModalComplaint._id ? res.complaint : c))
        );
        setRemarkModalComplaint(null);
        setInlineRemark('');
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save remark.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter complaints
  const filtered = complaints.filter((c) => {
    if (statusFilter !== 'All' && c.status !== statusFilter) return false;
    if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
    if (priorityFilter !== 'All' && c.priority !== priorityFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchTitle = c.title.toLowerCase().includes(q);
      const matchArea = c.area.toLowerCase().includes(q);
      const matchDesc = c.description.toLowerCase().includes(q);
      if (!matchTitle && !matchArea && !matchDesc) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header & Officer Actions */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-lg bg-purple-600 text-white flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>Municipal Officer Operations</span>
                <span className="px-2 py-0.5 text-[10px] font-black uppercase bg-purple-100 text-purple-700 rounded-md tracking-wider">
                  Duty Console
                </span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage civic workflow, dispatch repair crews, review dynamic priorities, and audit citizen ratings.
              </p>
            </div>
          </div>
        </div>

        {/* Action buttons: Export CSV & Refresh */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <a
            href={complaintApi.exportCsvUrl}
            download="civicfix_complaints_export.csv"
            className="flex-1 md:flex-none px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition flex items-center justify-center gap-2 uppercase tracking-wider"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </a>

          <button
            onClick={loadData}
            title="Refresh portal data"
            className="p-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Metrics Summary Grid */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Total Filed</span>
            <p className="text-2xl font-black text-slate-900 mt-1">{stats.total}</p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[10px] font-black text-yellow-700 uppercase tracking-widest block">Pending</span>
            <p className="text-2xl font-black text-yellow-700 mt-1">{stats.pending}</p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[10px] font-black text-blue-700 uppercase tracking-widest block">In Progress</span>
            <p className="text-2xl font-black text-blue-700 mt-1">{stats.inProgress}</p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[10px] font-black text-green-700 uppercase tracking-widest block">Resolved</span>
            <p className="text-2xl font-black text-green-700 mt-1">{stats.resolved}</p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-rose-200 bg-rose-50/30 shadow-sm">
            <span className="text-[10px] font-black text-rose-700 uppercase tracking-widest block">Critical</span>
            <p className="text-2xl font-black text-rose-700 mt-1">{stats.critical}</p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-purple-200 bg-purple-50/30 shadow-sm">
            <span className="text-[10px] font-black text-purple-700 uppercase tracking-widest block">Avg Rating</span>
            <p className="text-2xl font-black text-purple-900 mt-1">
              {stats.avgRating > 0 ? `${stats.avgRating} ★` : 'N/A'}
            </p>
          </div>
        </div>
      )}

      {/* AI Daily Briefing / Smart Insights Section */}
      <div className="bg-slate-900 text-white rounded-xl p-5 shadow-sm border border-slate-800 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-black tracking-tight text-white uppercase">
                AI Municipal Officer Briefing
              </h2>
              <p className="text-[11px] text-slate-400">
                Powered by Gemini API • Synthesizes real-time complaint urgency & area hotspots
              </p>
            </div>
          </div>

          <button
            onClick={handleGenerateAiSummary}
            disabled={generatingAi}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow-xs transition flex items-center gap-1.5 whitespace-nowrap uppercase tracking-wider"
          >
            {generatingAi ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>{aiSummary ? 'Refresh Briefing' : 'Generate Briefing'}</span>
              </>
            )}
          </button>
        </div>

        {aiSummary ? (
          <div className="bg-slate-800/80 rounded-lg p-4 border border-slate-700 text-xs text-slate-200 leading-relaxed animate-in fade-in">
            <p className="whitespace-pre-line">{aiSummary}</p>
            <div className="mt-3 pt-2 border-t border-slate-700 flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>Source: {aiSource === 'gemini' ? 'Google Gemini AI' : 'Municipal Engine'}</span>
              <span>Generated: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        ) : (
          <div className="bg-slate-800/40 rounded-lg p-3.5 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <p>Click <strong className="text-slate-200 font-bold">"Generate Briefing"</strong> to synthesize today's critical hotspots, priority backlogs, and recommended crew dispatch allocations.</p>
          </div>
        )}
      </div>

      {/* Complaint Operations Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Table Filter Controls */}
        <div className="p-5 border-b border-slate-100 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900">
                Civic Complaints Roster ({filtered.length})
              </h3>
              <p className="text-xs text-slate-500">
                Directly change resolution statuses and append official municipal remarks.
              </p>
            </div>

            {/* Quick Status Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {['All', 'Pending', 'In Progress', 'Resolved'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    statusFilter === tab
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search area, title, text..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs outline-hidden focus:ring-2 focus:ring-purple-500 text-slate-900 bg-white"
              />
            </div>

            <div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white font-medium"
              >
                <option value="All">All Categories</option>
                <option value="Road">Road</option>
                <option value="Garbage">Garbage</option>
                <option value="Water">Water</option>
                <option value="Electricity">Electricity</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white font-medium"
              >
                <option value="All">All Priorities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table Body */}
        {loading ? (
          <div className="py-20 text-center">
            <Loader2 className="w-8 h-8 text-purple-600 animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">Loading municipal records...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-500 text-xs">
            No complaints match the specified filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Priority & Status</th>
                  <th className="px-5 py-3">Complaint Title & Locality</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Upvotes</th>
                  <th className="px-5 py-3">Workflow Action</th>
                  <th className="px-5 py-3 text-right">Remarks & Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => {
                  const isUpdating = updatingId === item._id;

                  return (
                    <tr key={item._id} className="hover:bg-slate-50/70 transition">
                      {/* Priority & Status Badges */}
                      <td className="px-5 py-3.5 space-y-1">
                        <div>
                          <PriorityBadge priority={item.priority} score={item.priorityScore} size="sm" showScore={true} />
                        </div>
                        <div>
                          <StatusBadge status={item.status} size="sm" />
                        </div>
                      </td>

                      {/* Complaint Title & Locality */}
                      <td className="px-5 py-3.5 max-w-xs">
                        <Link
                          to={`/officer/complaints/${item._id}`}
                          className="font-bold text-slate-900 hover:text-purple-600 transition line-clamp-1 block leading-snug"
                        >
                          {item.title}
                        </Link>
                        <p className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{item.area}</span>
                          <span>•</span>
                          <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                        </p>
                      </td>

                      {/* Category */}
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-bold text-[10px] uppercase rounded border border-slate-200">
                          {item.category}
                        </span>
                      </td>

                      {/* Upvotes */}
                      <td className="px-5 py-3.5">
                        <span className="font-bold text-slate-900 flex items-center gap-1 text-xs">
                          <ThumbsUp className="w-3 h-3 text-blue-500" />
                          <span>{item.upvotes}</span>
                        </span>
                      </td>

                      {/* Workflow Status Selector */}
                      <td className="px-5 py-3.5">
                        <select
                          disabled={isUpdating}
                          value={item.status}
                          onChange={(e) => handleStatusChange(item._id, e.target.value as ComplaintStatus)}
                          className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-bold bg-white outline-hidden focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>

                      {/* Remarks & Detail Action */}
                      <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setRemarkModalComplaint(item);
                            setInlineRemark(item.officerRemark || '');
                          }}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] rounded-md transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>{item.officerRemark ? 'Edit Note' : '+ Note'}</span>
                        </button>

                        <Link
                          to={`/officer/complaints/${item._id}`}
                          className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-[11px] rounded-md transition inline-flex items-center gap-1"
                        >
                          <span>Manage</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Officer Remark Modal */}
      {remarkModalComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in duration-200">
            <div>
              <div className="flex items-center gap-1.5 text-purple-700 font-bold text-xs uppercase tracking-wider mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Municipal Officer Remark</span>
              </div>
              <h3 className="text-base font-black text-slate-900">
                Attach Official Remark to Complaint
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                {remarkModalComplaint.title} ({remarkModalComplaint.area})
              </p>
            </div>

            <form onSubmit={handleSaveRemark} className="space-y-4">
              <div>
                <label className="block text-[11px] font-black text-slate-700 uppercase tracking-widest mb-1.5">
                  Official Public Notes / Dispatch Status
                </label>
                <textarea
                  rows={4}
                  required
                  value={inlineRemark}
                  onChange={(e) => setInlineRemark(e.target.value)}
                  placeholder="e.g. Work crew dispatched with asphalt compactor. Estimated completion within 24 hours."
                  className="w-full p-3 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-hidden resize-none bg-white text-slate-900"
                />
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setRemarkModalComplaint(null)}
                  className="flex-1 py-2 px-4 rounded-lg border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingId === remarkModalComplaint._id}
                  className="flex-1 py-2 px-4 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 uppercase tracking-wider"
                >
                  {updatingId === remarkModalComplaint._id ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    'Save Remark'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
