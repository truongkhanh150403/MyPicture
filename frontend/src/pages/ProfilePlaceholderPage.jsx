import { useState } from 'react';
import { Camera, LogOut } from 'lucide-react';
import Button from '../components/ui/Button';
import Container from '../components/ui/Container';
import { useAuth } from '../contexts';

export default function ProfilePlaceholderPage() {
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

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <Container className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--text-primary)] text-white">
              <Camera className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">MyPicture</span>
          </div>

          <Button
            variant="secondary"
            size="sm"
            isLoading={isLoggingOut}
            onClick={handleLogout}
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </Button>
        </Container>
      </header>

      <main className="py-12">
        <Container>
          <div className="max-w-xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 shadow-xs">
            <p className="text-xs font-semibold tracking-widest text-[var(--accent-primary)] uppercase">
              Authenticated Session Active
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">
              Hello, {user?.displayName}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">@{user?.username}</p>

            {user?.bio && (
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-primary)]">{user.bio}</p>
            )}

            <p className="mt-6 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
              Step 3 complete — session persistence via <code>GET /api/users/me</code> is active.
              Next up in Step 4: full navigation bar and main layout.
            </p>
          </div>
        </Container>
      </main>
    </div>
  );
}
