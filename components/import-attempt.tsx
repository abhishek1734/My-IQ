'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { readResults } from '../lib/assessment';

export function ImportAttempt() {
  const [hasLocal, setHasLocal] = useState(false);
  const [hasPersonality, setHasPersonality] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();
  useEffect(() => {
    const latest = readResults()[0];
    setHasLocal(Boolean(latest));
    setHasPersonality(latest?.version === 3);
  }, []);
  if (!hasLocal) return null;
  return <div className="card stack"><p>Save the latest guest result to your signed-in account so you can access it across devices. {hasPersonality && 'This includes your personality responses.'}</p><button className="button secondary" disabled={pending} onClick={async () => {
    setPending(true);
    try {
      const latest = readResults()[0];
      if (!latest) throw new Error();
      const { id, version, completedAt, answers } = latest;
      const response = await fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, version, completedAt, answers }),
      });
      if (!response.ok) throw new Error();
      setMessage('Attempt saved.');
      router.refresh();
    } catch { setMessage('Could not save this attempt. Please try again.'); }
    finally { setPending(false); }
  }}>{pending ? 'Saving…' : 'Save latest guest result'}</button><p role="status">{message}</p></div>;
}
