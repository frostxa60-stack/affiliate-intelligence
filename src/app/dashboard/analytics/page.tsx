'use client';

import AnalyticsWidget from '../analytics-widget';

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-1">Analytics</h2>
        <p className="text-sm text-[var(--color-text-muted)]">Performa konten & potensi komisi affiliate kamu</p>
      </div>
      <AnalyticsWidget />
    </div>
  );
}