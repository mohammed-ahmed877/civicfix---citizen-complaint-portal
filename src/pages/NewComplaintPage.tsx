import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { complaintApi } from '../services/api';
import { Complaint, ComplaintCategory } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import {
  PlusCircle,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ThumbsUp,
  ExternalLink,
  MapPin,
  FileText,
  Layers,
  ArrowRight,
  Info,
  ShieldCheck,
} from 'lucide-react';

const CATEGORIES: ComplaintCategory[] = ['Road', 'Garbage', 'Water', 'Electricity', 'Other'];

export const NewComplaintPage: React.FC = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('Road');
  const [area, setArea] = useState('');
  const [description, setDescription] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Duplicate detection state
  const [similarComplaints, setSimilarComplaints] = useState<Complaint[]>([]);
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);

  // Debounced duplicate detection when category or area changes
  useEffect(() => {
    if (!area.trim() || area.trim().length < 3) {
      setSimilarComplaints([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setCheckingDuplicates(true);
        const res = await complaintApi.checkSimilar(category, area);
        if (res.success && res.similar) {
          setSimilarComplaints(res.similar);
        }
      } catch (err) {
        console.error('Error checking duplicate complaints:', err);
      } finally {
        setCheckingDuplicates(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [category, area]);

  // Handle quick upvoting an existing similar complaint directly from the form
  const handleUpvoteExisting = async (complaintId: string) => {
    try {
      const res = await complaintApi.toggleUpvote(complaintId);
      if (res.success) {
        setSimilarComplaints((prev) =>
          prev.map((c) => (c._id === complaintId ? res.complaint : c))
        );
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to upvote complaint.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !category || !area.trim() || !description.trim()) {
      setError('Please fill in all complaint details.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await complaintApi.createComplaint({
        title: title.trim(),
        category,
        area: area.trim(),
        description: description.trim(),
      });

      if (res.success) {
        setSuccessMsg('Complaint submitted successfully. Redirecting to your complaints...');
        setTimeout(() => {
          navigate('/complaints/mine');
        }, 1200);
      } else {
        setError(res.message || 'Failed to submit complaint.');
        setSubmitting(false);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-sm">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Report a Civic Complaint
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Submit details about a local problem to notify municipal duty officers and alert neighbors.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="p-4 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Complaint Form */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Category */}
            <div>
              <label className="block text-[11px] font-black text-slate-600 uppercase tracking-widest mb-2">
                1. Select Category *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`py-2 px-3 rounded-lg border text-xs font-bold transition text-center ${
                      category === cat
                        ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Area / Locality */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-black text-slate-600 uppercase tracking-widest">
                  2. Area / Locality *
                </label>
                {checkingDuplicates && (
                  <span className="text-[10px] text-blue-600 font-bold flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Checking for nearby reports...
                  </span>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <MapPin className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. Downtown Sector 4, Greenwood Park, Main St..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden transition text-slate-900 bg-white"
                />
              </div>
              <p className="text-[10px] text-slate-400 font-medium mt-1">
                Enter your neighborhood or street name to enable intelligent duplicate detection.
              </p>
            </div>

            {/* Title */}
            <div>
              <label className="block text-[11px] font-black text-slate-600 uppercase tracking-widest mb-1.5">
                3. Complaint Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Deep hazardous potholes on Main Street & 4th Ave"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden transition text-slate-900 bg-white"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-[11px] font-black text-slate-600 uppercase tracking-widest mb-1.5">
                4. Problem Description *
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the severity, exact location landmarks, potential hazards to pedestrians or traffic, and how long the issue has persisted..."
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden transition resize-none text-slate-900 bg-white"
              />
            </div>

            {/* Submission buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:flex-1 py-2.5 px-6 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm disabled:opacity-50 transition flex items-center justify-center gap-2 uppercase tracking-wider"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting Report...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Complaint Report</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <Link
                to="/dashboard"
                className="w-full sm:w-auto py-2.5 px-5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-xs text-center transition uppercase tracking-wider"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>

        {/* Side Panel: Duplicate Detection & Submission Tips */}
        <div className="space-y-4">
          {/* Duplicate Detection Alert Box */}
          {similarComplaints.length > 0 ? (
            <div className="bg-orange-50 rounded-xl p-5 border border-orange-200 shadow-sm animate-in fade-in">
              <div className="flex items-start gap-2.5 mb-3">
                <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 shrink-0" />
                <div>
                  <h3 className="text-xs font-bold text-orange-900 uppercase tracking-wider">
                    Similar Complaint Found
                  </h3>
                  <p className="text-xs text-orange-800 mt-0.5">
                    Found {similarComplaints.length} active report(s) in {area}. Upvoting existing reports elevates urgency without filing duplicates.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 mt-3">
                {similarComplaints.map((item) => (
                  <div
                    key={item._id}
                    className="p-3 bg-white rounded-lg border border-orange-200 shadow-xs text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <StatusBadge status={item.status} size="sm" />
                      <span className="font-bold text-slate-500 text-[10px]">{item.area}</span>
                    </div>

                    <p className="font-bold text-slate-900 line-clamp-2 text-xs leading-snug">{item.title}</p>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                      <span className="font-bold text-blue-600 text-[11px]">
                        {item.upvotes} upvotes
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleUpvoteExisting(item._id)}
                          className="px-2.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[10px] transition flex items-center gap-1"
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>Upvote</span>
                        </button>
                        <Link
                          to={`/complaints/${item._id}`}
                          target="_blank"
                          className="p-1 text-slate-400 hover:text-slate-700"
                          title="Open details in new tab"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-[10px] text-orange-800/80 mt-3 italic">
                * You may still submit if your report describes a distinct problem.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm text-slate-600 space-y-3">
              <div className="flex items-center gap-2 text-[11px] font-black text-slate-700 uppercase tracking-widest">
                <Info className="w-4 h-4 text-blue-600" />
                <span>Reporting Guidelines</span>
              </div>
              <ul className="text-xs space-y-2 text-slate-600 list-disc list-inside leading-relaxed">
                <li>Specify prominent landmarks or street cross-sections.</li>
                <li>Priority algorithm automatically scales with community upvotes.</li>
                <li>You can rate repair quality (1–5 stars) once marked resolved.</li>
              </ul>
            </div>
          )}

          {/* Quick Tip Box */}
          <div className="bg-slate-900 rounded-xl p-4 text-white text-xs space-y-1.5">
            <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest block">
              Citizen Protection
            </span>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              Reports are reviewed by designated municipal departments. You will receive notifications when field teams are dispatched.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
