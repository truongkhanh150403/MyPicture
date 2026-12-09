import { useParams } from 'react-router-dom';

export default function UserProfilePage() {
  const { id } = useParams();

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 shadow-xs">
      <h1 className="text-xl font-semibold tracking-tight">Photographer Profile</h1>
      <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
        Viewing user <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-xs">{id}</code>.
        Full public profile and friend status controls arrive in Step 7.
      </p>
    </section>
  );
}
