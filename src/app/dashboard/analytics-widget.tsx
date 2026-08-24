'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, BarChart3, DollarSign, Sparkles } from 'lucide-react';

interface Analytics {
  totalBriefs: number;
  totalCommission: number;
  avgCommission: number;
  byPlatform: { platform: string; count: number }[];
  bySource: { platform: string; count: number; avgCommission: number; totalCommission: number }[];
  last7Days: { date: string; count: number }[];
  topProducts: { id: string; title: string; platform: string; price: number; commissionAmount: number; generates: number }[];
}

export default function AnalyticsWidget() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(err => console.error('Analytics fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-sm text-[var(--color-text-muted)]">Memuat analitik...</div>;
  }
  if (!data) return null;

  const maxCount = Math.max(...data.last7Days.map(d => d.count), 1);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard icon={<Sparkles className="w-5 h-5" />} label="Total Konten" value={data.totalBriefs.toString()} />
        <StatCard icon={<DollarSign className="w-5 h-5" />} label="Total Potensi Komisi" value={`Rp ${formatRupiah(data.totalCommission)}`} />
        <StatCard icon={<TrendingUp className="w-5 h-5" />} label="Rata-rata Komisi" value={`Rp ${formatRupiah(data.avgCommission)}`} />
      </div>

      {data.last7Days.length > 0 && (
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="w-4 h-4 text-[var(--color-primary)]" />
            <h3 className="font-medium text-sm">7 Hari Terakhir</h3>
          </div>
          <div className="flex items-end gap-1 h-24">
            {data.last7Days.map(d => (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full bg-[var(--color-primary)] rounded-t" style={{ height: `${(d.count / maxCount) * 100}%`, minHeight: '4px' }} title={`${d.count} generate`} />
                <div className="text-xs text-[var(--color-text-muted)]">{d.date.slice(5)}</div>
                <div className="text-xs font-medium">{d.count}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.bySource.length > 0 && (
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-4">
          <h3 className="font-medium text-sm mb-3">By Source Platform</h3>
          <div className="space-y-2">
            {data.bySource.map(s => (
              <div key={s.platform} className="flex items-center justify-between text-sm">
                <span className="capitalize">{s.platform}</span>
                <div className="flex items-center gap-3">
                  <span className="text-[var(--color-text-muted)]">{s.count} riset</span>
                  <span className="text-[var(--color-success)] font-medium">Rp {formatRupiah(s.totalCommission)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.topProducts.length > 0 && (
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-4">
          <h3 className="font-medium text-sm mb-3">Top 5 Produk</h3>
          <div className="space-y-2">
            {data.topProducts.map(p => (
              <div key={p.id} className="flex items-center justify-between text-sm">
                <span className="truncate flex-1">{p.title}</span>
                <span className="text-xs text-[var(--color-text-muted)] ml-2">{p.generates}x</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-4">
      <div className="flex items-center gap-2 text-[var(--color-text-muted)] mb-1">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}

function formatRupiah(n: number): string {
  return new Intl.NumberFormat('id-ID').format(n);
}