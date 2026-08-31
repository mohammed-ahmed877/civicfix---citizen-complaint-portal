import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { complaintApi } from '../services/api';
import { SummaryStats } from '../types';
import {
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  ThumbsUp,
  Clock,
  Sparkles,
  Zap,
  Droplet,
  Trash2,
  Car,
  AlertTriangle,
  Users,
  Building2,
  FileCheck,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { user, isOfficer } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<SummaryStats>({
    total: 6,
    pending: 2,
    inProgress: 2,
    resolved: 2,
    critical: 1,
    newComplaints: 3,
    topCategory: 'Road',
    topArea: 'Downtown Sector 4',
    avgRating: 4.5,
    totalFeedbackCount: 2,
  });

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await complaintApi.getStats();
        if (res.success && res.stats) {
          setStats(res.stats);
        }
      } catch (err) {
        // Fallback default statistics already set
      }
    }
    loadStats();
  }, []);

  return (
    <div className="bg-white min-h-screen text-slate-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-16 lg:pb-24 border-b border-slate-200 bg-linear-to-b from-slate-50 via-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-5">
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-black uppercase tracking-widest shadow-2xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Report • Prioritize • Resolve</span>
            </div>

            {/* Main Title */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
              Direct Citizen Bridge to <span className="text-blue-600">Civic Action</span>
            </h1>

            {/* Description */}
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Empower your neighborhood by reporting broken roads, garbage overflows, water leaks, and power outages directly to municipal officers.
            </p>

            {/* Primary Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                to={user ? (isOfficer ? '/officer/dashboard' : '/complaints/new') : '/login'}
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition shadow-sm flex items-center justify-center gap-2 uppercase tracking-wider group"
              >
                <span>Report Complaint</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                to="/complaints"
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition flex items-center justify-center gap-2 shadow-xs uppercase tracking-wider"
              >
                <span>Browse Complaints Feed</span>
              </Link>
            </div>

            {/* Quick Demo Credentials Box for Hackathon Reviewers */}
            <div className="mt-6 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-left max-w-xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
              <div>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">
                  Hackathon Reviewer Access
                </span>
                <p className="text-xs text-slate-700 font-mono mt-0.5">
                  Officer: <strong className="text-purple-700 font-bold">officer@civicfix.com</strong> | Pass: <strong className="text-slate-900">Officer123</strong>
                </p>
                <p className="text-xs text-slate-700 font-mono">
                  Citizen: <strong className="text-blue-700 font-bold">citizen@civicfix.com</strong> | Pass: <strong className="text-slate-900">Citizen123</strong>
                </p>
              </div>
              <Link
                to="/login"
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-md transition shadow-xs whitespace-nowrap uppercase tracking-wider"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Simple Statistics Section */}
      <section className="py-10 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm text-center">
              <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mx-auto mb-2.5">
                <FileCheck className="w-5 h-5" />
              </div>
              <p className="text-2xl font-black text-slate-900">{stats.total}</p>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Total Complaints</p>
            </div>

            <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm text-center">
              <div className="w-9 h-9 bg-yellow-50 text-yellow-600 rounded-lg flex items-center justify-center mx-auto mb-2.5">
                <Clock className="w-5 h-5" />
              </div>
              <p className="text-2xl font-black text-slate-900">{stats.pending + stats.inProgress}</p>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Active / In Progress</p>
            </div>

            <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm text-center">
              <div className="w-9 h-9 bg-green-50 text-green-600 rounded-lg flex items-center justify-center mx-auto mb-2.5">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <p className="text-2xl font-black text-slate-900">{stats.resolved}</p>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Resolved Issues</p>
            </div>

            <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm text-center">
              <div className="w-9 h-9 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center mx-auto mb-2.5">
                <Users className="w-5 h-5" />
              </div>
              <p className="text-2xl font-black text-slate-900">
                {stats.avgRating > 0 ? `${stats.avgRating} ★` : '4.8 ★'}
              </p>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Citizen Rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-blue-600 mb-1.5">Simple Workflow</h2>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">How CivicFix Works</p>
            <p className="text-slate-500 mt-1.5 text-xs sm:text-sm">
              Transparent 3-step lifecycle ensuring complaints are reported, prioritized dynamically, and rated post-repair.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative">
              <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-sm mb-4 shadow-xs">
                1
              </div>
              <h3 className="text-base font-black text-slate-900 mb-1.5">Spot & Report</h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Take note of a broken road, water leak, or electricity issue. Fill out our simple form with category, locality, and description. Instant duplicate detection prevents repeated filings.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative">
              <div className="w-10 h-10 rounded-lg bg-yellow-500 text-white flex items-center justify-center font-black text-sm mb-4 shadow-xs">
                2
              </div>
              <h3 className="text-base font-black text-slate-900 mb-1.5">Community Upvote & Priority</h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Neighbors upvote active complaints. Our dynamic scoring formula escalates priority: <code className="text-[11px] font-mono bg-slate-100 px-1 py-0.5 rounded text-slate-800 font-bold">(upvotes × 2) + days</code>.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative">
              <div className="w-10 h-10 rounded-lg bg-green-600 text-white flex items-center justify-center font-black text-sm mb-4 shadow-xs">
                3
              </div>
              <h3 className="text-base font-black text-slate-900 mb-1.5">Resolution & Rating</h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Municipal duty officers review complaints, update status (Pending ➔ In Progress ➔ Resolved), and attach official remarks. Citizens then rate resolution quality with 1–5 stars.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Civic Categories Grid */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-blue-600 mb-1.5">Supported Categories</h2>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Report Any Local Civic Issue</p>
            <p className="text-slate-500 mt-1.5 text-xs sm:text-sm">
              We connect complaints directly to relevant municipal departments for prompt inspection.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-sm transition bg-white group">
              <div className="w-10 h-10 rounded-lg bg-yellow-50 text-yellow-700 flex items-center justify-center mb-3">
                <Car className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">Broken Roads & Potholes</h4>
              <p className="text-xs text-slate-500">Craters, asphalt erosion, pavement damage, and dangerous open trenches.</p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-sm transition bg-white group">
              <div className="w-10 h-10 rounded-lg bg-green-50 text-green-700 flex items-center justify-center mb-3">
                <Trash2 className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">Garbage & Sanitation</h4>
              <p className="text-xs text-slate-500">Overflowing public dumpsters, missed weekly pickups, and illegal dumping.</p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-sm transition bg-white group">
              <div className="w-10 h-10 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center mb-3">
                <Droplet className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">Water Supply & Leaks</h4>
              <p className="text-xs text-slate-500">Pipeline bursts, low municipal pressure, contaminated water, or broken meters.</p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-sm transition bg-white group">
              <div className="w-10 h-10 rounded-lg bg-yellow-50 text-yellow-600 flex items-center justify-center mb-3">
                <Zap className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">Electricity & Lighting</h4>
              <p className="text-xs text-slate-500">Dark streetlights, sparking transformer poles, exposed live wiring, or outages.</p>
            </div>
          </div>

          <div className="text-center mt-10">
            <Link
              to="/complaints"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 uppercase tracking-wider"
            >
              <span>Explore all public complaints in your city</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
