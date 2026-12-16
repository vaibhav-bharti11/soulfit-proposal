'use client';

import { useRouter } from 'next/navigation';

export default function AdminSignOut() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="admin-tab"
      onClick={async () => {
        await fetch('/api/auth', { method: 'DELETE' });
        router.push('/admin/login');
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}
