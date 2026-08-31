import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { complaintApi } from '../services/api';
import { Complaint, ComplaintCategory, ComplaintStatus, ComplaintPriority } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import {
  Search,
  Filter,
  ThumbsUp,
  MapPin,
  Calendar,
  Layers,
  CheckCircle2,
  Clock,
  Loader2,
  PlusCircle,
  RotateCcw,
  Sparkles,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

const CATEGORIES = ['All', 'Road', 'Garbage', 'Water', 'Electricity', 'Other'];
const STATUSES = ['All', 'Pending', 'In Progress', 'Resolved'];
const PRIORITIES = ['All', 'Critical', 'High', 'Medium', 'Low'];

export const PublicFeedPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [area, setArea] = useState('');
  const [priority, setPriority] = useState('All');
  const [sortBy, setSortBy] = useState<'priority' | 'upvotes' | 'newest'>('priority');

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await complaintApi.getComplaints({
        search: search.trim() || undefined,
        category: category !== 'All' ? category : undefined,
        status: status !== 'All' ? status : undefined,
        area: area.trim() || undefined,
        priority: priority !== 'All' ? priority : undefined,
      });

      if (res.success && res.complaints) {
        setComplaints(res.complaints);
      }
    } catch (err) {
      console.error('Error fetching public feed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [category, status, priority]);

  // Debounced search on text inputs
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchComplaints();
    }, 350);
    return () => clearTimeout(timer);
  }, [search, area]);

  // Handle Upvoting
  const handleUpvote = async (complaintId: string) => {
    if (!user) {
      navigate('/login', { state: { message: 'Please log in to upvote complaints.' } });
      return;
    }

    try {
      const res = await complaintApi.toggleUpvote(complaintId);
      if (res.success && res.complaint) {
        setComplaints((prev) =>
          prev.map((c) => (c._id === complaintId ? res.complaint : c))
        );
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error processing upvote.');
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setStatus('All');
    setArea('');
    setPriority('All');
    setSortBy('priority');
  };

  // Sort complaints
  const sortedComplaints = [...complaints].sort((a, b) => {
    if (sortBy === 'priority') {
      return (b.priorityScore || 0) - (a.priorityScore || 0);
    }
    if (sortBy === 'upvotes') {
      return (b.upvotes || 0) - (a.upvotes || 0);
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Public Complaints Feed
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Browse civic reports across all neighborhoods, upvote high-priority issues, and track resolutions in real time.
          </p>
        </div>

        <Link
          to={user ? '/complaints/new' : '/login'}
          className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition flex items-center gap-2 uppercase tracking-wider"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report Issue</span>
        </Link>
      </div>

      {/* Filter & Search Controls Bar */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Keyword Search */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, description..."
              className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden transition text-slate-900 bg-white"
            />
          </div>

          {/* Area Search */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <MapPin className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Filter by locality / area..."
              className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden transition text-slate-900 bg-white"
            />
          </div>

          {/* Status Dropdown */}
          <div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden transition text-slate-800 bg-white"
            >
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  Status: {st}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Dropdown */}
          <div>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden transition text-slate-800 bg-white"
            >
              {PRIORITIES.map((pr) => (
                <option key={pr} value={pr}>
                  Priority: {pr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pill Filters & Sort Options */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest mr-1 shrink-0">
              Category:
            </span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                  category === cat
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Sort:</span>
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 outline-hidden"
              >
                <option value="priority">Highest Priority</option>
                <option value="upvotes">Most Upvoted</option>
                <option value="newest">Recently Filed</option>
              </select>
            </div>

            {(search || area || category !== 'All' || status !== 'All' || priority !== 'All') && (
              <button
                onClick={handleResetFilters}
                className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Feed */}
      {loading ? (
        <div className="py-20 text-center bg-white rounded-xl border border-slate-200">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">Retrieving complaints from portal database...</p>
        </div>
      ) : sortedComplaints.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-xl border border-slate-200 max-w-md mx-auto p-8">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400">
            <Filter className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">No matching complaints found</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Try adjusting your search criteria or category filter to discover existing reports.
          </p>
          <button
            onClick={handleResetFilters}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sortedComplaints.map((complaint) => {
            const hasUserUpvoted =
              user && Array.isArray(complaint.upvotedBy) && complaint.upvotedBy.includes(user._id);

            return (
              <div
                key={complaint._id}
                className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm transition p-5 flex flex-col justify-between space-y-4 relative group"
              >
                <div className="space-y-3">
                  {/* Category & Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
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
                      className="text-base font-bold text-slate-900 hover:text-blue-600 transition line-clamp-2 block leading-snug"
                    >
                      {complaint.title}
                    </Link>
                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-3 leading-relaxed">
                      {complaint.description}
                    </p>
                  </div>

                  {/* Locality & Date */}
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
                  </div>

                  {/* Officer Remarks Preview */}
                  {complaint.officerRemark && (
                    <div className="p-2.5 bg-purple-50/70 rounded-lg border border-purple-100 text-[11px] text-purple-950">
                      <strong className="text-purple-900 block font-bold mb-0.5">Official Remark:</strong>
                      <p className="line-clamp-2 italic">{complaint.officerRemark}</p>
                    </div>
                  )}
                </div>

                {/* Footer Upvote & View Details */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleUpvote(complaint._id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shadow-xs ${
                      hasUserUpvoted
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                    }`}
                  >
                    <ThumbsUp
                      className={`w-3.5 h-3.5 ${hasUserUpvoted ? 'fill-white' : ''}`}
                    />
                    <span>{complaint.upvotes}</span>
                    <span>
                      {hasUserUpvoted ? 'Upvoted' : 'Upvote'}
                    </span>
                  </button>

                  <Link
                    to={`/complaints/${complaint._id}`}
                    className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition flex items-center gap-1"
                  >
                    <span>Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
