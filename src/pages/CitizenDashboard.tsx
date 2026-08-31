import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { complaintApi } from '../services/api';
import { Complaint } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { FeedbackModal } from '../components/FeedbackModal';
import {
  PlusCircle,
  ClipboardList,
  ListFilter,
  Clock,
  Loader2,
  CheckCircle2,
  FileText,
  ThumbsUp,
  ArrowRight,
  Sparkles,
  MapPin,
  Calendar,
  MessageSquareHeart,
  ChevronRight,
} from 'lucide-react';

export const CitizenDashboard: React.FC = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaintForFeedback, setSelectedComplaintForFeedback] = useState<Complaint | null>(null);

  const fetchUserComplaints = async () => {
    try {
      setLoading(true);
      const res = await complaintApi.getMyComplaints();
      if (res.success && res.complaints) {
        setComplaints(res.complaints);
      }
    } catch (err) {
      console.error('Error loading dashboard complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserComplaints();
  }, []);

  const total = complaints.length;
  const pending = complaints.filter((c) => c.status === 'Pending').length;
  const inProgress = complaints.filter((c) => c.status === 'In Progress').length;
  const resolved = complaints.filter((c) => c.status === 'Resolved').length;

  // Complaints awaiting citizen feedback
  const pendingFeedbackList = complaints.filter(
    (c) => c.status === 'Resolved' && (c.feedbackPending || !c.feedbackGiven)
  );

  const recentComplaints = complaints.slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Alert Banner for pending feedback or quick actions */}
      {pendingFeedbackList.length > 0 ? (
        <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded-r-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <MessageSquareHeart className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-orange-900">
                Action Required: Rate Your Resolved Repairs
              </p>
              <p className="text-xs text-orange-700 mt-0.5">
                You have {pendingFeedbackList.length} completed resolution(s) awaiting your citizen satisfaction score.
              </p>
            </div>
          </div>
          <button
            onClick={() => setSelectedComplaintForFeedback(pendingFeedbackList[0])}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-lg transition-colors whitespace-nowrap shadow-xs uppercase tracking-wider"
          >
            Review Fix ({pendingFeedbackList.length})
          </button>
        </div>
      ) : (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-blue-900">
                Welcome to your Citizen Command Center, {user?.name || 'Citizen'}
              </p>
              <p className="text-xs text-blue-700 mt-0.5">
                Track live repair status, view assigned municipal crews, and upvote neighborhood priorities.
              </p>
            </div>
          </div>
          <Link
            to="/complaints/new"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors whitespace-nowrap shadow-xs flex items-center gap-1.5 uppercase tracking-wider"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report New Issue</span>
          </Link>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Total Filed</span>
            <div className="w-8 h-8 rounded bg-slate-100 text-slate-700 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-2">{total}</p>
          <p className="text-[11px] text-slate-400 font-medium mt-0.5">Complaints in your records</p>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-yellow-600 uppercase tracking-widest">Pending</span>
            <div className="w-8 h-8 rounded bg-yellow-50 text-yellow-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-yellow-600 mt-2">{pending}</p>
          <p className="text-[11px] text-slate-400 font-medium mt-0.5">Awaiting municipal review</p>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-blue-600 uppercase tracking-widest">In Progress</span>
            <div className="w-8 h-8 rounded bg-blue-50 text-blue-600 flex items-center justify-center">
              <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
            </div>
          </div>
          <p className="text-3xl font-black text-blue-600 mt-2">{inProgress}</p>
          <p className="text-[11px] text-slate-400 font-medium mt-0.5">Work crew dispatched</p>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-green-600 uppercase tracking-widest">Resolved</span>
            <div className="w-8 h-8 rounded bg-green-50 text-green-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-green-600 mt-2">{resolved}</p>
          <p className="text-[11px] text-slate-400 font-medium mt-0.5">Successfully repaired</p>
        </div>
      </div>

      {/* Main Content Split: Complaints List (2/3) + Sidebar (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Complaints List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Recent Civic Reports
              </h2>
              <p className="text-xs text-slate-500">
                Latest complaints filed by your citizen account
              </p>
            </div>
            <Link
              to="/complaints/mine"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 uppercase tracking-wider"
            >
              <span>View All ({total})</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="p-12 bg-white rounded-xl border border-slate-200 text-center">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
              <p className="text-xs text-slate-500">Loading your complaint reports...</p>
            </div>
          ) : recentComplaints.length === 0 ? (
            <div className="p-12 bg-white rounded-xl border border-slate-200 text-center">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400">
                <ClipboardList className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">No complaints reported yet</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4 max-w-sm mx-auto">
                Notice a pothole, garbage overflow, water leak, or dark streetlight? Report it directly to municipal teams.
              </p>
              <Link
                to="/complaints/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Report First Issue</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentComplaints.map((item) => (
                <div
                  key={item._id}
                  className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5 relative group hover:border-slate-300 transition"
                >
                  {/* Upvote / Status Tile */}
                  <div
                    className={`w-14 h-14 rounded-lg flex flex-col items-center justify-center shrink-0 border ${
                      item.status === 'Resolved'
                        ? 'bg-green-50 border-green-200'
                        : 'bg-blue-50 border-blue-100'
                    }`}
                  >
                    <span
                      className={`text-lg font-black leading-none ${
                        item.status === 'Resolved' ? 'text-green-700' : 'text-blue-700'
                      }`}
                    >
                      {item.upvotes}
                    </span>
                    <span
                      className={`text-[9px] font-bold uppercase mt-0.5 ${
                        item.status === 'Resolved' ? 'text-green-600' : 'text-blue-500'
                      }`}
                    >
                      Votes
                    </span>
                  </div>

                  {/* Complaint Details */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={item.status} size="sm" />
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-black uppercase rounded tracking-wider border border-slate-200 italic">
                        {item.category}
                      </span>
                      <PriorityBadge priority={item.priority} score={item.priorityScore} size="sm" />
                    </div>

                    <Link
                      to={`/complaints/${item._id}`}
                      className="block text-sm font-bold text-slate-800 hover:text-blue-600 transition line-clamp-1"
                    >
                      {item.title}
                    </Link>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{item.area}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    {item.status === 'Resolved' && !item.feedbackGiven && (
                      <button
                        onClick={() => setSelectedComplaintForFeedback(item)}
                        className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-lg transition shadow-xs"
                      >
                        Rate Repair
                      </button>
                    )}
                    <Link
                      to={`/complaints/${item._id}`}
                      className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-200 transition"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: Pro Tip & Navigation Sidebar */}
        <div className="space-y-4">
          {/* Quick Actions Card */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-700 uppercase tracking-widest">
              Quick Actions
            </h3>
            <div className="space-y-2">
              <Link
                to="/complaints/new"
                className="w-full py-2.5 px-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-between transition shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <PlusCircle className="w-4 h-4" />
                  <span>Report New Complaint</span>
                </div>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                to="/complaints"
                className="w-full py-2.5 px-3.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-between transition"
              >
                <div className="flex items-center gap-2">
                  <ListFilter className="w-4 h-4" />
                  <span>Browse Public Feed</span>
                </div>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                to="/complaints/mine"
                className="w-full py-2.5 px-3.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-between transition"
              >
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-4 h-4" />
                  <span>My Complaint History</span>
                </div>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Pro Tip Card from Theme */}
          <div className="bg-blue-900 rounded-xl p-5 text-white flex flex-col justify-between shadow-inner relative overflow-hidden space-y-4">
            <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-blue-800/40 rounded-full blur-xl pointer-events-none"></div>
            <div>
              <span className="text-[10px] font-black text-blue-300 uppercase tracking-widest block mb-2">
                Civic Priority Tip
              </span>
              <p className="text-xs font-medium text-blue-100 leading-relaxed">
                Issues with higher community upvotes are automatically elevated in the municipal officer queue using the urgency formula:
              </p>
              <div className="mt-2.5 p-2 bg-blue-950/60 rounded-lg border border-blue-800 text-[11px] font-mono text-blue-200">
                Score = (Upvotes × 2) + Days Open
              </div>
            </div>
            <Link
              to="/complaints"
              className="text-[11px] text-blue-300 hover:text-white font-bold flex items-center gap-1 uppercase tracking-wider"
            >
              <span>Explore & Upvote Feed</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Feedback Modal */}
      {selectedComplaintForFeedback && (
        <FeedbackModal
          complaint={selectedComplaintForFeedback}
          isOpen={true}
          onClose={() => setSelectedComplaintForFeedback(null)}
          onSuccess={(updated) => {
            setComplaints((prev) =>
              prev.map((c) => (c._id === updated._id ? updated : c))
            );
          }}
        />
      )}
    </div>
  );
};
