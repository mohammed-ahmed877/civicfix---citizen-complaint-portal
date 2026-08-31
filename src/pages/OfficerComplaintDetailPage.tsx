import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { complaintApi } from '../services/api';
import { Complaint, ComplaintStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Loader2,
  Star,
  MapPin,
  Calendar,
  User as UserIcon,
  ThumbsUp,
  AlertTriangle,
  MessageSquare,
  Save,
} from 'lucide-react';

export const OfficerComplaintDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form edit states
  const [selectedStatus, setSelectedStatus] = useState<ComplaintStatus>('Pending');
  const [remark, setRemark] = useState('');
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const fetchDetails = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await complaintApi.getComplaintById(id);
      if (res.success && res.complaint) {
        setComplaint(res.complaint);
        setSelectedStatus(res.complaint.status);
        setRemark(res.complaint.officerRemark || '');
      } else {
        setError(res.message || 'Complaint not found.');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to retrieve complaint.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint) return;

    setSaving(true);
    setSuccessMessage('');
    setError('');

    try {
      const res = await complaintApi.updateStatus(complaint._id, {
        status: selectedStatus,
        officerRemark: remark,
      });

      if (res.success && res.complaint) {
        setComplaint(res.complaint);
        setSuccessMessage('Complaint status and officer remarks updated successfully.');
        setTimeout(() => setSuccessMessage(''), 4000);
      } else {
        setError(res.message || 'Update failed.');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error updating complaint.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-600 animate-spin mb-3" />
        <p className="text-xs font-bold text-slate-500">Loading complaint record for officer review...</p>
      </div>
    );
  }

  if (error && !complaint) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-black text-slate-900">Complaint Not Found</h2>
        <p className="text-xs text-slate-500 mt-1 mb-6">{error}</p>
        <Link
          to="/officer/dashboard"
          className="px-5 py-2.5 bg-purple-600 text-white rounded-lg font-bold text-xs hover:bg-purple-700 transition inline-flex items-center gap-2 uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Officer Console</span>
        </Link>
      </div>
    );
  }

  if (!complaint) return null;

  const authorName =
    typeof complaint.createdBy === 'string'
      ? 'Citizen'
      : complaint.createdBy?.name || 'Citizen';

  const authorEmail =
    typeof complaint.createdBy === 'string'
      ? 'citizen@civicfix.com'
      : complaint.createdBy?.email || 'citizen@civicfix.com';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to="/officer/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 p-2 hover:bg-white rounded-lg transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Officer Dashboard</span>
        </Link>

        <span className="text-[10px] font-mono text-slate-400">
          Record ID: {complaint._id}
        </span>
      </div>

      {successMessage && (
        <div className="p-4 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="p-4 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Complaint Information */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={complaint.status} size="md" />
                <PriorityBadge
                  priority={complaint.priority}
                  score={complaint.priorityScore}
                  showScore={true}
                />
                <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-black uppercase rounded tracking-wider border border-slate-200 italic">
                  {complaint.category}
                </span>
              </div>

              <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-snug">
                {complaint.title}
              </h1>

              <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-xs text-slate-500 pt-2 border-t border-slate-100">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <strong>Locality:</strong> {complaint.area}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <strong>Filed:</strong> {new Date(complaint.createdAt).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1 font-semibold text-blue-700">
                  <ThumbsUp className="w-3.5 h-3.5 text-blue-500" />
                  {complaint.upvotes} Upvotes
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-widest">
                Full Problem Statement
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-lg border border-slate-100">
                {complaint.description}
              </p>
            </div>

            {/* Author Information */}
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between text-xs">
              <div>
                <span className="font-black text-slate-400 uppercase tracking-widest block text-[10px]">
                  Filing Citizen
                </span>
                <p className="font-bold text-slate-800 text-sm mt-0.5">{authorName}</p>
                <p className="text-slate-500 text-xs">{authorEmail}</p>
              </div>
              <div className="text-right">
                <span className="font-black text-slate-400 uppercase tracking-widest block text-[10px]">
                  Calculated Urgency
                </span>
                <p className="font-mono text-sm font-black text-purple-700 mt-0.5">
                  Score: {complaint.priorityScore}
                </p>
              </div>
            </div>

            {/* Citizen Feedback if submitted */}
            {complaint.feedbackGiven && (
              <div className="p-5 bg-green-50 rounded-lg border border-green-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-green-900 text-xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    Citizen Resolution Rating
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
                    <span className="ml-1 text-xs font-bold text-slate-800">
                      {complaint.feedbackRating}/5
                    </span>
                  </div>
                </div>
                {complaint.feedbackComment && (
                  <p className="text-green-950 text-xs italic bg-white/60 p-3 rounded-lg border border-green-100">
                    "{complaint.feedbackComment}"
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Officer Action Box */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-purple-200 shadow-sm p-6 space-y-5">
            <div className="flex items-center gap-2 text-purple-900 font-bold text-sm">
              <ShieldCheck className="w-5 h-5 text-purple-600" />
              <span>Officer Workflow Control</span>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              {/* Status Selector */}
              <div>
                <label className="block text-[11px] font-black text-slate-700 uppercase tracking-widest mb-1.5">
                  Update Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as ComplaintStatus)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-bold focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-hidden bg-white text-slate-900"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
                <p className="text-[10px] text-slate-400 mt-1">
                  Setting to "Resolved" enables the citizen to rate repair quality.
                </p>
              </div>

              {/* Officer Remark */}
              <div>
                <label className="block text-[11px] font-black text-slate-700 uppercase tracking-widest mb-1.5">
                  Official Public Remark
                </label>
                <textarea
                  rows={4}
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  placeholder="e.g. Dispatched maintenance truck. Asphalt patched and road opened for traffic."
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-hidden resize-none text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 px-4 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-sm disabled:opacity-50 transition flex items-center justify-center gap-2 uppercase tracking-wider"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating Record...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save & Publish Status</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
