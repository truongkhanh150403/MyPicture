import Avatar from '../components/ui/Avatar';
import { useAuth } from '../contexts';

export default function MyProfilePage() {
  const { user } = useAuth();

  return (
    <section className="space-y-8">
      <div className="flex flex-col items-start gap-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xs sm:flex-row sm:items-center sm:p-8">
        <Avatar src={user?.avatarUrl} name={user?.displayName} size="xl" />

        <div className="min-w-0 flex-1 space-y-1.5">
          <h1 className="truncate text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            {user?.displayName}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">@{user?.username}</p>
          <p className="pt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
            {user?.bio || 'No bio yet. Profile editing and avatar upload arrive in Step 5.'}
          </p>
        </div>
      </div>
    </section>
  );
}
