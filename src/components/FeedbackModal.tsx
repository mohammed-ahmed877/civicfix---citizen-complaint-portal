import React, { useState } from 'react';
import { Star, X, Check, Loader2 } from 'lucide-react';
import { complaintApi } from '../services/api';
import { Complaint } from '../types';

interface FeedbackModalProps {
  complaint: Complaint;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updated: Complaint) => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  complaint,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setError('Please choose a rating from 1 to 5 stars.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await complaintApi.submitFeedback(complaint._id, {
        feedbackRating: rating,
        feedbackComment: comment,
      });

      if (res.success && res.complaint) {
        onSuccess(res.complaint);
        onClose();
      } else {
        setError(res.message || 'Failed to submit feedback.');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error submitting feedback. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-5">
          <div className="w-10 h-10 bg-green-100 text-green-700 rounded-lg flex items-center justify-center mx-auto mb-2 shadow-xs">
            <Check className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-black text-slate-900 tracking-tight">Was your issue resolved?</h3>
          <p className="text-xs text-slate-500 mt-1">
            Your evaluation helps municipal officers benchmark repair quality and field team efficiency.
          </p>
        </div>

        <div className="bg-slate-50 p-3 rounded-lg mb-4 border border-slate-200">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Report</p>
          <p className="text-xs font-bold text-slate-800 line-clamp-1 mt-0.5">{complaint.title}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">{complaint.area} • {complaint.category}</p>
        </div>

        {error && (
          <div className="p-2.5 mb-4 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-5 text-center">
            <label className="block text-[11px] font-black text-slate-700 uppercase tracking-widest mb-2">
              Rate Resolution Quality (1 - 5 Stars)
            </label>
            <div className="flex items-center justify-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = (hoverRating || rating) >= star;
                return (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 focus:outline-hidden transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        active
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-200'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 mt-2 font-medium">
              {rating === 5 && '⭐⭐⭐⭐⭐ Excellent response & complete resolution'}
              {rating === 4 && '⭐⭐⭐⭐ Good work, resolved promptly'}
              {rating === 3 && '⭐⭐⭐ Satisfactory resolution'}
              {rating === 2 && '⭐⭐ Subpar or partial repair'}
              {rating === 1 && '⭐ Inadequate resolution'}
            </p>
          </div>

          <div className="mb-5">
            <label className="block text-[11px] font-black text-slate-700 uppercase tracking-widest mb-1.5">
              Citizen Comments (Optional)
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add notes about repair speed or quality..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden transition resize-none text-slate-900 bg-white"
            />
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 rounded-lg border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition uppercase tracking-wider"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2 px-4 rounded-lg bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 disabled:opacity-50 transition flex items-center justify-center shadow-xs uppercase tracking-wider"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                'Submit Rating'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
