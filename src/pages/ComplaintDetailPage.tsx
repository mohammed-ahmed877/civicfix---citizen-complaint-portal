import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { complaintApi } from '../services/api';
import { Complaint } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { FeedbackModal } from '../components/FeedbackModal';
import {
  ArrowLeft,
  ThumbsUp,
  MapPin,
  Calendar,
  User as UserIcon,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Loader2,
  Star,
  Share2,
  AlertCircle,
  MessageSquareHeart,
  ChevronRight,
} from 'lucide-react';

export const ComplaintDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isOfficer } = useAuth();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [feedbackModalOpen, setFeedbackModalOpen] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const fetchDetails = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await complaintApi.getComplaintById(id);
      if (res.success && res.complaint) {
        setComplaint(res.complaint);
      } else {
        setError(res.message || 'Complaint not found.');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not load complaint details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleUpvote = async () => {
    if (!user) {
      navigate('/login', { state: { message: 'Please log in to upvote complaints.' } });
      return;
    }
    if (!complaint) return;

    try {
      const res = await complaintApi.toggleUpvote(complaint._id);
      if (res.success && res.complaint) {
        setComplaint(res.complaint);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to process upvote.');
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-xs font-bold text-slate-500">Loading complaint report...</p>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-black text-slate-900">Complaint Not Found</h2>
        <p className="text-xs text-slate-500 mt-1 mb-6">
          {error || 'The requested complaint record does not exist or may have been archived.'}
        </p>
        <Link
          to="/complaints"
          className="px-5 py-2.5 bg-blue-600 text-white rounded-lg font-bold text-xs hover:bg-blue-700 transition inline-flex items-center gap-2 uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Complaint Feed</span>
        </Link>
      </div>
    );
  }

  const authorName =
    typeof complaint.createdBy === 'string'
      ? 'Citizen'
      : complaint.createdBy?.name || 'Citizen';

  const authorId =
    typeof complaint.createdBy === 'string'
      ? complaint.createdBy
      : complaint.createdBy?._id;

  const isAuthor = user && user._id === authorId;
  const hasUserUpvoted =
    user && Array.isArray(complaint.upvotedBy) && complaint.upvotedBy.includes(user._id);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Navigation breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 p-2 hover:bg-white rounded-lg transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Go Back</span>
        </button>

        <div className="flex items-center gap-2">
          {isOfficer && (
            <Link
              to={`/officer/complaints/${complaint._id}`}
              className="px-3.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5 uppercase tracking-wider"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Officer Management View</span>
            </Link>
          )}

          <button
            onClick={handleShare}
            className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-lg transition flex items-center gap-1.5 shadow-xs"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copied ? 'Link Copied!' : 'Share'}</span>
          </button>
        </div>
      </div>

      {/* Main Complaint Details Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Header Badges & Title */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={complaint.status} size="lg" />
              <PriorityBadge
                priority={complaint.priority}
                score={complaint.priorityScore}
                showScore={true}
              />
            </div>
            <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-[10px] font-black uppercase rounded tracking-wider border border-slate-200 italic">
              {complaint.category}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
            {complaint.title}
          </h1>

          {/* Meta Details Row */}
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-slate-400" />
              <strong className="text-slate-800">Locality:</strong> {complaint.area}
            </span>
            <span className="flex items-center gap-1.5">
              <UserIcon className="w-4 h-4 text-slate-400" />
              <strong className="text-slate-800">Reported by:</strong> {authorName}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              <strong className="text-slate-800">Filed On:</strong>{' '}
              {new Date(complaint.createdAt).toLocaleDateString()} at{' '}
              {new Date(complaint.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>

        {/* Status Lifecycle Stepper */}
        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
          <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4">
            Resolution Progress
          </p>
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="space-y-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto font-black text-xs ${
                  complaint.status === 'Pending' || complaint.status === 'In Progress' || complaint.status === 'Resolved'
                    ? 'bg-yellow-500 text-white shadow-xs'
                    : 'bg-slate-200 text-slate-400'
                }`}
              >
                1
              </div>
              <p className="font-bold text-slate-900 text-xs">Pending Review</p>
              <p className="text-[10px] text-slate-400">Complaint queued</p>
            </div>

            <div className="space-y-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto font-black text-xs ${
                  complaint.status === 'In Progress' || complaint.status === 'Resolved'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-200 text-slate-400'
                }`}
              >
                2
              </div>
              <p className="font-bold text-slate-900 text-xs">In Progress</p>
              <p className="text-[10px] text-slate-400">Work crew assigned</p>
            </div>

            <div className="space-y-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto font-black text-xs ${
                  complaint.status === 'Resolved'
                    ? 'bg-green-600 text-white shadow-xs'
                    : 'bg-slate-200 text-slate-400'
                }`}
              >
                3
              </div>
              <p className="font-bold text-slate-900 text-xs">Resolved</p>
              <p className="text-[10px] text-slate-400">Repair complete</p>
            </div>
          </div>
        </div>

        {/* Description Section */}
        <div className="space-y-2">
          <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-widest">
            Detailed Issue Description
          </h3>
          <p className="text-slate-700 text-xs sm:text-sm leading-relaxed whitespace-pre-line bg-slate-50/50 p-4 rounded-xl border border-slate-100">
            {complaint.description}
          </p>
        </div>

        {/* Community Upvote Action */}
        <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="text-xs font-bold text-blue-950 uppercase tracking-wider">
              Community Priority Support
            </h4>
            <p className="text-xs text-blue-800 mt-0.5">
              This issue has <strong className="font-bold text-blue-950">{complaint.upvotes}</strong> upvote(s), dynamic score: <strong className="font-bold text-blue-950">{complaint.priorityScore}</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={handleUpvote}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition shadow-xs shrink-0 ${
              hasUserUpvoted
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-white text-blue-700 border border-blue-200 hover:bg-blue-50'
            }`}
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${hasUserUpvoted ? 'fill-white' : ''}`} />
            <span>{hasUserUpvoted ? 'Upvoted by You' : 'Upvote Issue'}</span>
          </button>
        </div>

        {/* Officer Remarks Box */}
        {complaint.officerRemark && (
          <div className="p-5 bg-purple-50/70 rounded-xl border border-purple-200 space-y-2">
            <div className="flex items-center gap-2 font-bold text-purple-900 text-xs">
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>Official Municipal Officer Remark</span>
            </div>
            <p className="text-purple-950 text-xs sm:text-sm italic leading-relaxed">
              "{complaint.officerRemark}"
            </p>
            <p className="text-[10px] text-purple-700/80">
              Last updated on {new Date(complaint.updatedAt).toLocaleDateString()}
            </p>
          </div>
        )}

        {/* Citizen Feedback Section */}
        {complaint.status === 'Resolved' && (
          <div className="pt-4 border-t border-slate-100">
            {complaint.feedbackGiven ? (
              <div className="p-5 bg-green-50 rounded-xl border border-green-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-green-900 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span>Citizen Resolution Feedback</span>
                  </div>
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
                    <span className="ml-1.5 text-xs font-bold text-slate-800">
                      {complaint.feedbackRating}/5
                    </span>
                  </div>
                </div>

                {complaint.feedbackComment && (
                  <p className="text-green-950 text-xs italic bg-white/70 p-3 rounded-lg border border-green-100">
                    "{complaint.feedbackComment}"
                  </p>
                )}
              </div>
            ) : isAuthor ? (
              <div className="p-4 bg-orange-50 rounded-xl border border-orange-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <MessageSquareHeart className="w-5 h-5 text-orange-600 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-orange-900">
                      Was your issue resolved satisfactorily?
                    </h4>
                    <p className="text-[11px] text-orange-800 mt-0.5">
                      As the author of this report, please rate the repair response.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setFeedbackModalOpen(true)}
                  className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-lg shadow-xs transition whitespace-nowrap"
                >
                  Rate Repair
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      {complaint && (
        <FeedbackModal
          complaint={complaint}
          isOpen={feedbackModalOpen}
          onClose={() => setFeedbackModalOpen(false)}
          onSuccess={(updated) => setComplaint(updated)}
        />
      )}
    </div>
  );
};
