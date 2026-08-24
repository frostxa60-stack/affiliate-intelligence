'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Copy, Check, Trash2, ExternalLink, Loader2, RefreshCw, Download } from 'lucide-react';
import { TARGET_PLATFORMS } from '@/lib/constants';

interface BriefHistory {
  id: string;
  platform: string;
  createdAt: string;
  brief: {
    sellingPoint: string;
    hookAngles: string[];
    cta: string;
  };
  script: {
    scenes: Array<{ time: string; visual: string; audio: string; textOverlay: string }>;
    hashtags: string[];
    caption: string;
    duration: string;
  };
  product: {
    title: string;
    platform: string;
    price: number;
    commissionAmount: number;
    url: string;
  };
}

export default function HistoryPage() {
  const [history, setHistory] = useState<BriefHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [copyStatus, setCopyStatus] = useState<Record<string, boolean>>({});
  const [deleting, setDeleting] = useState<string | null>(null);
  const [repurposeState, setRepurposeState] = useState<Record<string, { loading: boolean; result: any; targetPlatform: string; show: boolean }>>({});

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      if (res.ok) {
        const data = await res.json();
        setHistory(data.history || []);
      }
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus riwayat ini?')) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/history/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setHistory(prev => prev.filter(h => h.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete:', err);
    } finally {
      setDeleting(null);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopyStatus(prev => ({ ...prev, [key]: true }));
    setTimeout(() => setCopyStatus(prev => ({ ...prev, [key]: false })), 2000);
  };

  const formatPrice = (price: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);

  const PLATFORM_ICONS: Record<string, string> = {
    tiktok: '🎵',
    reels: '📸',
    shorts: '▶️',
    shopee_live: '🔴',
  };

  const PLATFORM_NAMES: Record<string, string> = {
    tiktok: 'TikTok',
    reels: 'Instagram Reels',
    shorts: 'YouTube Shorts',
    shopee_live: 'Shopee Live',
  };

  const toggleRepurpose = (id: string) => {
    setRepurposeState(prev => {
      const current = prev[id] || { loading: false, result: null, targetPlatform: '', show: false };
      return { ...prev, [id]: { ...current, show: !current.show } };
    });
  };

  const runRepurpose = async (id: string, targetPlatform: string) => {
    if (!targetPlatform) return;
    setRepurposeState(prev => ({
      ...prev,
      [id]: { ...(prev[id] || { loading: false, result: null, targetPlatform: '', show: true }), loading: true, result: null }
    }));
    try {
      const res = await fetch('/api/repurpose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ briefId: id, targetPlatform })
      });
      if (res.ok) {
        const data = await res.json();
        setRepurposeState(prev => ({
          ...prev,
          [id]: { ...(prev[id] || { loading: false, result: null, targetPlatform: '', show: true }), loading: false, result: data.script }
        }));
      } else {
        const err = await res.json();
        alert(err.error || 'Gagal repurpose');
        setRepurposeState(prev => ({
          ...prev,
          [id]: { ...(prev[id] || { loading: false, result: null, targetPlatform: '', show: true }), loading: false }
        }));
      }
    } catch (err) {
      console.error(err);
      alert('Gagal repurpose');
      setRepurposeState(prev => ({
        ...prev,
        [id]: { ...(prev[id] || { loading: false, result: null, targetPlatform: '', show: true }), loading: false }
      }));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--color-primary)]" />
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-16 text-[var(--color-text-muted)]">
        <div className="w-16 h-16 mx-auto mb-4 opacity-30">📋</div>
        <p className="text-lg">Belum ada riwayat generate</p>
        <p className="text-sm mt-1">Hasil riset & generate konten akan muncul di sini</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Riwayat Generate Konten</h2>
        <span className="text-sm text-[var(--color-text-muted)]">{history.length} item</span>
      </div>

      <div className="space-y-4">
        {history.map((item) => {
          const rep = repurposeState[item.id] || { loading: false, result: null, targetPlatform: '', show: false };
          return (
            <article
              key={item.id}
              className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl overflow-hidden"
            >
              <div className="p-4 border-b border-[var(--color-border)] bg-[var(--color-bg)]/50">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-1 text-xs font-medium bg-[var(--color-primary)]/20 text-[var(--color-primary)] rounded">
                      {PLATFORM_ICONS[item.platform]} {PLATFORM_NAMES[item.platform]}
                    </span>
                    <span className="text-sm text-[var(--color-text-muted)]">
                      {format(new Date(item.createdAt), 'dd MMM yyyy, HH:mm')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => toggleRepurpose(item.id)}
                      className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-primary)] flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" /> Repurpose
                    </button>
                    <a
                      href={`/api/export?id=${item.id}`}
                      download
                      className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-primary)] flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" /> Export MD
                    </a>
                    <a
                      href={item.product.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-primary)] flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" /> Lihat Produk
                    </a>
                    <button
                      onClick={() => handleDelete(item.id)}
                      disabled={deleting === item.id}
                      className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-error)] flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Hapus
                    </button>
                  </div>
                </div>
                {rep.show && (
                  <div className="mt-3 flex items-center gap-2 flex-wrap">
                    <select
                      value={rep.targetPlatform}
                      onChange={(e) => setRepurposeState(prev => ({
                        ...prev,
                        [item.id]: { ...(prev[item.id] || { loading: false, result: null, targetPlatform: '', show: true }), targetPlatform: e.target.value }
                      }))}
                      className="px-3 py-1.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded text-sm text-[var(--color-text)]"
                    >
                      <option value="">Pilih platform target</option>
                      {TARGET_PLATFORMS.map(p => (
                        <option key={p.id} value={p.id}>{p.icon} {p.name}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => runRepurpose(item.id, rep.targetPlatform)}
                      disabled={rep.loading || !rep.targetPlatform}
                      className="px-3 py-1.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-sm rounded disabled:opacity-50"
                    >
                      {rep.loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Repurpose'}
                    </button>
                    {rep.result && (
                      <span className="text-xs text-[var(--color-success)]">✓ Selesai</span>
                    )}
                  </div>
                )}
              </div>

              <div className="p-4 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 flex-shrink-0 rounded-lg bg-[var(--color-bg)] overflow-hidden border border-[var(--color-border)]" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium line-clamp-2">{item.product.title}</h3>
                    <div className="flex items-center gap-4 mt-2 text-sm text-[var(--color-text-muted)]">
                      <span>Harga: <span className="font-medium text-[var(--color-text)]">{formatPrice(item.product.price)}</span></span>
                      <span>Komisi: <span className="font-medium text-[var(--color-success)]">{formatPrice(item.product.commissionAmount)}</span></span>
                      <span className="capitalize">{item.product.platform}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--color-border)] space-y-3">
                  <div>
                    <h4 className="font-medium mb-1">Selling Point</h4>
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-[var(--color-text-muted)] flex-1">{item.brief.sellingPoint}</p>
                      <button
                        onClick={() => copyToClipboard(item.brief.sellingPoint, `selling-${item.id}`)}
                        className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                      >
                        {copyStatus[`selling-${item.id}`] ? <Check className="w-4 h-4 text-[var(--color-success)]" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-1">Hook Angles</h4>
                    <div className="flex flex-wrap gap-2">
                      {item.brief.hookAngles.map((hook, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 text-xs bg-[var(--color-bg)] border border-[var(--color-border)] rounded cursor-pointer hover:border-[var(--color-primary)]"
                          onClick={() => copyToClipboard(hook, `hook-${item.id}-${i}`)}
                        >
                          {hook}
                          {copyStatus[`hook-${item.id}-${i}`] && <Check className="w-3 h-3 ml-1 text-[var(--color-success)] inline" />}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-1">CTA</h4>
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-[var(--color-text-muted)] flex-1">{item.brief.cta}</p>
                      <button
                        onClick={() => copyToClipboard(item.brief.cta, `cta-${item.id}`)}
                        className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                      >
                        {copyStatus[`cta-${item.id}`] ? <Check className="w-4 h-4 text-[var(--color-success)]" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <details className="group">
                    <summary className="cursor-pointer text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)] flex items-center gap-2">
                      <span>📋 Lihat Script Lengkap & Caption</span>
                      <span className="ml-auto text-xs">Klik untuk expand</span>
                    </summary>
                    <div className="mt-4 p-4 bg-[var(--color-bg)] rounded-lg space-y-3 border border-[var(--color-border)]">
                      <div className="space-y-2">
                        {item.script.scenes.map((scene, i) => (
                          <div key={i} className="text-xs space-y-1">
                            <div className="font-mono text-[var(--color-primary)]">{scene.time}</div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium w-16">Visual:</span>
                              <span className="text-[var(--color-text-muted)] flex-1">{scene.visual}</span>
                              <button onClick={() => copyToClipboard(scene.visual, `vis-${item.id}-${i}`)} className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)]">
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium w-16">Audio:</span>
                              <span className="text-[var(--color-text-muted)] flex-1">{scene.audio}</span>
                              <button onClick={() => copyToClipboard(scene.audio, `aud-${item.id}-${i}`)} className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)]">
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium w-16">Overlay:</span>
                              <span className="text-[var(--color-text-muted)] flex-1">{scene.textOverlay}</span>
                              <button onClick={() => copyToClipboard(scene.textOverlay, `ovl-${item.id}-${i}`)} className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)]">
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-3 border-t border-[var(--color-border)]">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium">Hashtags:</span>
                          <button onClick={() => copyToClipboard(item.script.hashtags.join(' '), `tags-${item.id}`)} className="text-xs text-[var(--color-primary)] hover:underline">
                            <Copy className="w-3 h-3" /> Salin
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {item.script.hashtags.map((tag, i) => (
                            <span key={i} className="px-2 py-0.5 text-xs bg-[var(--color-surface)] border border-[var(--color-border)] rounded">#{tag}</span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium">Caption:</span>
                          <button onClick={() => copyToClipboard(item.script.caption, `cap-${item.id}`)} className="text-xs text-[var(--color-primary)] hover:underline">
                            <Copy className="w-3 h-3" /> Salin
                          </button>
                        </div>
                        <textarea readOnly rows={3} className="w-full px-3 py-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded text-sm text-[var(--color-text)] resize-none font-mono text-xs">{item.script.caption}</textarea>
                      </div>
                    </div>
                  </details>

                  {rep.result && (
                    <div className="pt-3 border-t border-[var(--color-border)]">
                      <h4 className="font-medium text-sm mb-2 text-[var(--color-primary)]">Hasil Repurpose</h4>
                      <div className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg p-3 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium">Duration: {rep.result.duration}</span>
                          <button onClick={() => copyToClipboard(JSON.stringify(rep.result, null, 2), `rep-${item.id}`)} className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)]">
                            {copyStatus[`rep-${item.id}`] ? <Check className="w-4 h-4 text-[var(--color-success)]" /> : <Copy className="w-4 h-4" />}
                          </button>
                        </div>
                        <div className="space-y-1">
                          {rep.result.scenes?.map((scene: any, i: number) => (
                            <div key={i} className="text-xs space-y-0.5">
                              <span className="font-mono text-[var(--color-primary)]">{scene.time}</span>
                              <div>Visual: {scene.visual}</div>
                              <div>Audio: {scene.audio}</div>
                              <div>Overlay: {scene.textOverlay}</div>
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {rep.result.hashtags?.map((tag: string, i: number) => (
                            <span key={i} className="px-2 py-0.5 text-xs bg-[var(--color-surface)] border border-[var(--color-border)] rounded">#{tag}</span>
                          ))}
                        </div>
                        <textarea readOnly rows={2} className="w-full px-3 py-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded text-sm text-[var(--color-text)] resize-none font-mono text-xs">{rep.result.caption}</textarea>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}