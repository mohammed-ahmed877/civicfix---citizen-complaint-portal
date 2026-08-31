import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { complaintApi } from '../services/api';
import { Complaint, ComplaintStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { FeedbackModal } from '../components/FeedbackModal';
import {
  ClipboardList,
  PlusCircle,
  MapPin,
  Calendar,
  ThumbsUp,
  MessageSquare,
  Star,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Filter,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';

export const MyComplaintsPage: React.FC = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedForFeedback, setSelectedForFeedback] = useState<Complaint | null>(null);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await complaintApi.getMyComplaints();
      if (res.success && res.complaints) {
        setComplaints(res.complaints);
      }
    } catch (err) {
      console.error('Error fetching my complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const filtered = complaints.filter((c) => {
    if (statusFilter === 'All') return true;
    return c.status === statusFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                My Filed Complaints
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Track status updates, municipal remarks, and citizen feedback on all your reports.
              </p>
            </div>
          </div>
        </div>

        <Link
          to="/complaints/new"
          className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition flex items-center gap-2 uppercase tracking-wider"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report Problem</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {['All', 'Pending', 'In Progress', 'Resolved'].map((tab) => {
          const count =
            tab === 'All'
              ? complaints.length
              : complaints.filter((c) => c.status === tab).length;
          return (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${
                statusFilter === tab
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <span>{tab}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                  statusFilter === tab
                    ? 'bg-slate-700 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Complaints Grid / List */}
      {loading ? (
        <div className="py-20 text-center bg-white rounded-xl border border-slate-200">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">Loading your complaint reports...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-xl border border-slate-200 max-w-lg mx-auto p-8">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400">
            <ClipboardList className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">No {statusFilter !== 'All' ? statusFilter : ''} complaints found</h3>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            {statusFilter === 'All'
              ? "You haven't submitted any complaints yet. Report an issue to notify municipal staff."
              : `You currently have zero complaints with status "${statusFilter}".`}
          </p>
          <Link
            to="/complaints/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>File a Complaint</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((complaint) => {
            const isResolved = complaint.status === 'Resolved';
            const feedbackNeeded = isResolved && (!complaint.feedbackGiven || complaint.feedbackPending);

            return (
              <div
                key={complaint._id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:border-slate-300 transition p-5 flex flex-col justify-between space-y-4"
              >
                {/* Top Badges */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={complaint.status} size="sm" />
                      <PriorityBadge
                        priority={complaint.priority}
                        score={complaint.priorityScore}
                        size="sm"
                      />
                    </div>
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-black uppercase rounded tracking-wider border border-slate-200 italic">
                      {complaint.category}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <Link
                      to={`/complaints/${complaint._id}`}
                      className="text-base font-bold text-slate-900 hover:text-blue-600 transition block leading-snug"
                    >
                      {complaint.title}
                    </Link>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {complaint.description}
                    </p>
                  </div>

                  {/* Meta Details */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{complaint.area}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(complaint.createdAt).toLocaleDateString()}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-semibold text-slate-700">
                      <ThumbsUp className="w-3.5 h-3.5 text-blue-500" />
                      <span>{complaint.upvotes}</span>
                    </span>
                  </div>

                  {/* Officer Remark if present */}
                  {complaint.officerRemark && (
                    <div className="p-2.5 bg-purple-50/70 rounded-lg border border-purple-100 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-purple-900 mb-0.5 text-[11px]">
                        <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                        <span>Official Remark:</span>
                      </div>
                      <p className="text-purple-950 italic text-[11px]">{complaint.officerRemark}</p>
                    </div>
                  )}

                  {/* Citizen Feedback Rating Display if already submitted */}
                  {complaint.feedbackGiven && (
                    <div className="p-2.5 bg-emerald-50 rounded-lg border border-emerald-200 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-900 flex items-center gap-1 text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Feedback Submitted
                        </span>
                        <div className="flex items-center text-amber-500">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-3.5 h-3.5 ${
                                (complaint.feedbackRating || 0) >= star
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                              }`}
                            />
                          ))}
                          <span className="ml-1 text-[11px] font-bold text-slate-700">
                            {complaint.feedbackRating}/5
                          </span>
                        </div>
                      </div>
                      {complaint.feedbackComment && (
                        <p className="text-emerald-950 italic text-[11px]">
                          "{complaint.feedbackComment}"
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Bottom Action / Feedback Prompt */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  {feedbackNeeded ? (
                    <div className="flex items-center justify-between w-full bg-orange-50 p-2 rounded-lg border border-orange-200">
                      <span className="text-xs font-bold text-orange-900">
                        Was your issue resolved?
                      </span>
                      <button
                        onClick={() => setSelectedForFeedback(complaint)}
                        className="px-3 py-1 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-md shadow-xs transition flex items-center gap-1"
                      >
                        <Star className="w-3 h-3 fill-white" />
                        <span>Rate Repair</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between w-full">
                      <span className="text-[10px] text-slate-400 font-mono">
                        ID: {complaint._id.slice(0, 8)}
                      </span>
                      <Link
                        to={`/complaints/${complaint._id}`}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition flex items-center gap-1"
                      >
                        <span>View Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Feedback Submission Modal */}
      {selectedForFeedback && (
        <FeedbackModal
          complaint={selectedForFeedback}
          isOpen={true}
          onClose={() => setSelectedForFeedback(null)}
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
