"use client";

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    // Basic function to get or generate a visitor UUID
    const getVisitorId = () => {
      const match = document.cookie.match(/(?:^|;) ?visitor_id=([^;]*)(?:;|$)/);
      if (match) return match[1];

      // Generate a new UUID for this visitor
      const newId = crypto.randomUUID();
      // Store cookie for 1 year
      const d = new Date();
      d.setTime(d.getTime() + (365 * 24 * 60 * 60 * 1000));
      document.cookie = `visitor_id=${newId}; expires=${d.toUTCString()}; path=/`;
      return newId;
    };

    const visitorId = getVisitorId();

    // Send tracking ping
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId })
    }).catch(err => {
      // Silently fail if tracking server is unreachable, so user UX is unaffected
      console.warn("Analytics ping failed:", err);
    });
  }, [pathname]); // Re-run when pathname changes to track page views

  return null; // This component is invisible
}
