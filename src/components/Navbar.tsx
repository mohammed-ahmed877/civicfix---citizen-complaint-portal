import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  PlusCircle,
  ListFilter,
  LayoutDashboard,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ClipboardList,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout, isOfficer } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white shadow-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 focus:outline-hidden group"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-black text-base text-white shadow-xs">
              C
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black tracking-tight text-white">
                Civic<span className="text-blue-400">Fix</span>
              </span>
              <span className="hidden sm:inline-block text-[10px] uppercase font-black tracking-widest text-slate-400">
                Portal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              to="/complaints"
              className={`text-xs font-bold transition flex items-center gap-1.5 uppercase tracking-wider ${
                isActive('/complaints')
                  ? 'text-white underline underline-offset-8 decoration-blue-500 decoration-2'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ListFilter className="w-4 h-4 text-slate-400" />
              <span>Public Feed</span>
            </Link>

            {user && !isOfficer && (
              <>
                <Link
                  to="/dashboard"
                  className={`text-xs font-bold transition flex items-center gap-1.5 uppercase tracking-wider ${
                    isActive('/dashboard')
                      ? 'text-white underline underline-offset-8 decoration-blue-500 decoration-2'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 text-slate-400" />
                  <span>Dashboard</span>
                </Link>
                <Link
                  to="/complaints/mine"
                  className={`text-xs font-bold transition flex items-center gap-1.5 uppercase tracking-wider ${
                    isActive('/complaints/mine')
                      ? 'text-white underline underline-offset-8 decoration-blue-500 decoration-2'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <ClipboardList className="w-4 h-4 text-slate-400" />
                  <span>My Complaints</span>
                </Link>
                <Link
                  to="/complaints/new"
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition shadow-xs flex items-center gap-1.5 uppercase tracking-wider"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>New Complaint</span>
                </Link>
              </>
            )}

            {user && isOfficer && (
              <Link
                to="/officer/dashboard"
                className={`text-xs font-bold transition flex items-center gap-1.5 uppercase tracking-wider ${
                  isActive('/officer/dashboard')
                    ? 'text-white underline underline-offset-8 decoration-purple-500 decoration-2'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-purple-400" />
                <span>Officer Console</span>
              </Link>
            )}
          </nav>

          {/* User Account / Auth Actions */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3 pl-6 border-l border-slate-800">
                <div className="text-right">
                  <p className="text-xs font-bold leading-none text-white max-w-[130px] truncate">
                    {user.name}
                  </p>
                  <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mt-0.5">
                    {isOfficer ? 'Duty Officer' : `Citizen #${user._id.slice(-4)}`}
                  </p>
                </div>
                <div className="w-8 h-8 bg-slate-800 rounded-full border border-slate-700 flex items-center justify-center font-bold text-xs text-white uppercase">
                  {user.name.charAt(0)}
                </div>

                <button
                  onClick={handleLogout}
                  title="Sign out"
                  className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition ml-1 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-xs font-bold text-slate-300 hover:text-white transition uppercase tracking-wider"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition uppercase tracking-wider"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 focus:outline-hidden"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-800 bg-slate-900 px-4 pt-3 pb-5 space-y-2 shadow-xl animate-in slide-in-from-top-2 text-white">
          {user && (
            <div className="p-3 bg-slate-800 rounded-xl mb-3 flex items-center justify-between border border-slate-700">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 text-white flex items-center justify-center font-bold text-xs">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs font-bold text-white">{user.name}</p>
                  <p className="text-[10px] text-slate-400">{user.email}</p>
                </div>
              </div>
              <span
                className={`text-[9px] font-black uppercase px-2 py-0.5 rounded tracking-wider ${
                  isOfficer ? 'bg-purple-900 text-purple-200 border border-purple-700' : 'bg-blue-900 text-blue-200 border border-blue-700'
                }`}
              >
                {user.role}
              </span>
            </div>
          )}

          <Link
            to="/complaints"
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider ${
              isActive('/complaints') ? 'bg-slate-800 text-blue-400' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            Public Feed
          </Link>

          {user && !isOfficer && (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider ${
                  isActive('/dashboard') ? 'bg-slate-800 text-blue-400' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                Dashboard
              </Link>
              <Link
                to="/complaints/mine"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider ${
                  isActive('/complaints/mine') ? 'bg-slate-800 text-blue-400' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                My Complaints
              </Link>
              <Link
                to="/complaints/new"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-xs font-bold bg-blue-600 text-white text-center shadow-xs uppercase tracking-wider"
              >
                + New Complaint
              </Link>
            </>
          )}

          {user && isOfficer && (
            <Link
              to="/officer/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider ${
                isActive('/officer/dashboard') ? 'bg-slate-800 text-purple-400' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              Officer Operations Portal
            </Link>
          )}

          <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 text-xs font-bold text-rose-400 hover:bg-slate-800 rounded-lg flex items-center gap-2 uppercase tracking-wider"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-center text-xs font-bold text-slate-300 bg-slate-800 rounded-lg hover:bg-slate-700 uppercase tracking-wider"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-center text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-xs uppercase tracking-wider"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
