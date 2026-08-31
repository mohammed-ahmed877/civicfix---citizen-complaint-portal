import React from 'react';
import { ShieldAlert, Heart, Github, MapPin, Phone, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center font-bold text-lg italic text-white shadow-sm">
                C
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Civic<span className="text-blue-400">Fix</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              Empowering citizens to report municipal problems, track repair progress in real time, and hold municipal services accountable for rapid civic resolution.
            </p>
            <div className="pt-1 flex items-center gap-2 text-[10px] font-bold text-blue-400 uppercase tracking-widest">
              <span>Report.</span>
              <span>•</span>
              <span>Track.</span>
              <span>•</span>
              <span>Resolve.</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-widest mb-3">Quick Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-blue-400 transition-colors">Home Landing</Link>
              </li>
              <li>
                <Link to="/complaints" className="hover:text-blue-400 transition-colors">Browse Public Feed</Link>
              </li>
              <li>
                <Link to="/complaints/new" className="hover:text-blue-400 transition-colors">Report a Complaint</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-blue-400 transition-colors">Citizen & Officer Login</Link>
              </li>
            </ul>
          </div>

          {/* Civic Issues */}
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-widest mb-3">Civic Categories</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <span>Broken Roads & Potholes</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>Garbage & Sanitation</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                <span>Water Supply & Leaks</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
                <span>Electricity & Streetlights</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Sub-footer Bar */}
      <div className="bg-slate-950 border-t border-slate-800/80 px-4 sm:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 font-bold uppercase tracking-widest gap-2">
        <p>© {new Date().getFullYear()} CivicFix – Citizen Complaint Portal</p>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-slate-500 font-mono">
            MERN Stack • Hackathon Edition
          </span>
        </div>
      </div>
    </footer>
  );
};

