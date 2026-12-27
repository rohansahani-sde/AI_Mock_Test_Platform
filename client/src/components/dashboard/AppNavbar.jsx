import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Terminal, ChevronDown, LogOut } from 'lucide-react';

const focusRing = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F28C52]';
const orange = `rounded-full bg-[#F28C52] px-4 py-1.5 text-[13px] font-bold text-[#10291F] transition-colors hover:bg-[#FFA873] ${focusRing}`;

export default function AppNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  // Hide navbar during active test sessions and result pages
  if (location.pathname.startsWith('/test/')) return null;

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  const displayName = user?.name || user?.email || '';
  const initial = displayName ? displayName.trim().charAt(0).toUpperCase() : 'U';

  return (
    <header className="sticky top-0 z-40 h-14 w-full border-b border-[#F4F1E8]/10 bg-[#10291F] text-[#F4F1E8]">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to={user ? '/' : '/'} className={`flex items-center gap-2 rounded text-base font-bold ${focusRing}`}>
            <Terminal className="h-4 w-4 text-[#F28C52]" aria-hidden="true" />
            <span>MockTest</span>
          </Link>

          {user && location.pathname !== '/dashboard' && (
            <nav aria-label="Primary navigation" className="hidden items-center sm:flex">
              <Link
                to="/dashboard"
                className={`rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors ${focusRing} ${location.pathname === '/dashboard'
                  ? 'bg-[#F4F1E8]/15'
                  : 'text-[#F4F1E8]/70 hover:bg-[#F4F1E8]/10 hover:text-[#F4F1E8]'
                  }`}
              >
                Dashboard
              </Link>
            </nav>
          )}
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            {location.pathname !== '/create' && (
              <Link to="/create" className={orange}>
                New Assessment
              </Link>
            )}

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="User menu"
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#F4F1E8]/20 py-1 pl-1 pr-2 transition-colors hover:bg-[#F4F1E8]/10 ${focusRing}`}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F4F1E8] text-xs font-bold text-[#10291F]">
                  {initial}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#F4F1E8]/60" aria-hidden="true" />
              </button>

              {menuOpen && (
                <div role="menu" className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] py-1 text-[var(--text-primary)] shadow-lg">
                  {displayName && (
                    <div className="truncate border-b border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-muted)]">
                      {displayName}
                    </div>
                  )}
                  <Link
                    to="/dashboard"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] transition-colors hover:bg-[var(--surface-muted)] sm:hidden"
                  >
                    <span>Dashboard</span>
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-[13px] transition-colors hover:bg-[var(--surface-muted)]"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Log out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link to="/login" className={`rounded text-[13px] font-medium text-[#F4F1E8]/75 hover:text-[#F4F1E8] ${focusRing}`}>
              Sign in
            </Link>
            <Link to="/register" className={orange}>
              Create account
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}