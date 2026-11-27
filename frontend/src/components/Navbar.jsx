import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Flame,
  MessageCircle,
  User as UserIcon,
  ShieldCheck,
  Crown,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getImageUrl, handleImageError } from '../services/api';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/discover', label: 'Khám phá', icon: Flame },
    { to: '/matches', label: 'Matches & Chat', icon: MessageCircle },
    { to: '/profile', label: 'Hồ sơ', icon: UserIcon },
  ];

  if (isAdmin) {
    navItems.push({ to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck });
  }

  const linkClasses = ({ isActive }) =>
    `flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md shadow-rose-200'
        : 'text-slate-600 hover:bg-rose-50 hover:text-rose-600'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-rose-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/discover" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 via-pink-500 to-orange-400 flex items-center justify-center shadow-md shadow-rose-200 group-hover:scale-105 transition-transform">
              <Flame className="w-6 h-6 text-white fill-white/20" />
            </div>
            <span className="text-xl font-extrabold bg-gradient-to-r from-rose-600 via-pink-600 to-orange-500 bg-clip-text text-transparent tracking-tight">
              SparkMatch
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={linkClasses}>
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* User Info & Actions */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/profile"
              className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-rose-50/70 border border-rose-100 hover:border-rose-300 transition-colors"
            >
              <img
                src={getImageUrl(user.photos?.[0], user.name)}
                onError={handleImageError(user.name)}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-white"
              />
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-800 max-w-[130px] truncate">
                  {user.name}
                </span>
                {user.role === 'premium' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-xs">
                    <Crown className="w-3 h-3" />
                    VIP
                  </span>
                )}
                {user.role === 'admin' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-xs">
                    <ShieldCheck className="w-3 h-3" />
                    ADMIN
                  </span>
                )}
              </div>
            </Link>

            <button
              onClick={handleLogout}
              title="Đăng xuất"
              className="p-2.5 rounded-full text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-rose-100 px-4 py-3 space-y-2 shadow-lg">
          <div className="flex items-center justify-between pb-3 border-b border-rose-100">
            <div className="flex items-center gap-2.5">
              <img
                src={getImageUrl(user.photos?.[0], user.name)}
                onError={handleImageError(user.name)}
                alt={user.name}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-rose-100"
              />
              <div>
                <p className="text-sm font-bold text-slate-800">{user.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {user.role === 'premium' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-amber-400 to-orange-500 text-white">
                      <Crown className="w-2.5 h-2.5" /> VIP
                    </span>
                  )}
                  {user.role === 'admin' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-violet-500 to-purple-600 text-white">
                      <ShieldCheck className="w-2.5 h-2.5" /> ADMIN
                    </span>
                  )}
                  {user.role === 'standard' && (
                    <span className="text-[11px] font-medium text-slate-500">
                      Tài khoản Standard
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100"
            >
              <LogOut className="w-3.5 h-3.5" />
              Đăng xuất
            </button>
          </div>

          <div className="flex flex-col gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={linkClasses}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
