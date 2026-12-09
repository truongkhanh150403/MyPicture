import { useState } from 'react';
import { Camera, Compass, LayoutGrid, LogOut, Plus, Users } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';
import Container from '../ui/Container';

export default function Navbar({ incomingCount = 0, onOpenUpload }) {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const navItems = [
    { to: '/profile', label: 'My Gallery', icon: LayoutGrid, end: true },
    { to: '/search', label: 'Discover', icon: Compass },
    { to: '/friends', label: 'Friends', icon: Users, badge: incomingCount },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <Container className="flex h-16 items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/profile"
            className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--text-primary)] text-white">
              <Camera className="h-4 w-4" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              MyPicture
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 sm:flex">
            {navItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `relative inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]/60 hover:text-[var(--text-primary)]'
                    }`
                  }
                >
                  <IconComponent className="h-4 w-4" />
                  <span>{item.label}</span>
                  {item.badge > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent-primary)] px-1.5 text-[11px] font-semibold text-white">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Button variant="accent" size="sm" onClick={onOpenUpload}>
              <Plus className="h-4 w-4" />
              <span className="hidden xs:inline sm:inline">New Photo</span>
            </Button>

            <Link
              to="/profile"
              title={user?.displayName || 'My Profile'}
              className="hidden items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-1 pr-3 pl-1 transition-colors hover:border-[var(--border-strong)] md:flex"
            >
              <Avatar src={user?.avatarUrl} name={user?.displayName} size="xs" />
              <span className="max-w-[120px] truncate text-xs font-medium text-[var(--text-primary)]">
                {user?.displayName}
              </span>
            </Link>

            <Button
              variant="ghost"
              size="sm"
              isLoading={isLoggingOut}
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
            >
              {!isLoggingOut && <LogOut className="h-4 w-4" />}
              <span className="hidden lg:inline">Sign out</span>
            </Button>
          </div>
        </Container>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md sm:hidden"
      >
        <div className="grid h-14 grid-cols-3">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                    isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'
                  }`
                }
              >
                <div className="relative">
                  <IconComponent className="h-5 w-5" />
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent-primary)] px-1 text-[10px] font-semibold text-white">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </div>
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </>
  );
}
