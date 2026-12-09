import { Calendar, Image as ImageIcon } from 'lucide-react';
import { formatMonthYear } from '../../utils/formatDate';
import Avatar from '../ui/Avatar';

export default function ProfileHeader({ user, totalPosts = null, actions = null }) {
  const joinedLabel = formatMonthYear(user?.createdAt);

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xs sm:p-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <Avatar src={user?.avatarUrl} name={user?.displayName} size="xl" />

          <div className="min-w-0 space-y-1">
            <h1 className="truncate text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {user?.displayName}
            </h1>
            <p className="text-sm font-medium text-[var(--text-secondary)]">@{user?.username}</p>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[var(--text-muted)]">
              {typeof totalPosts === 'number' && (
                <span className="inline-flex items-center gap-1.5">
                  <ImageIcon className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                  <strong className="font-semibold text-[var(--text-primary)]">{totalPosts}</strong>{' '}
                  {totalPosts === 1 ? 'Photo' : 'Photos'}
                </span>
              )}

              {joinedLabel && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Joined {joinedLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
      </div>

      {user?.bio ? (
        <p className="mt-5 max-w-2xl border-t border-[var(--border-subtle)] pt-4 text-sm leading-relaxed whitespace-pre-line text-[var(--text-primary)]">
          {user.bio}
        </p>
      ) : (
        <p className="mt-5 border-t border-[var(--border-subtle)] pt-4 text-sm italic text-[var(--text-muted)]">
          No bio added yet.
        </p>
      )}
    </div>
  );
}
