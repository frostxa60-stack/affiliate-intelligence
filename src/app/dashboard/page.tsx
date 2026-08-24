'use client';

import { useState } from 'react';
import { Search, Loader2, ShoppingBag, Tag, TrendingUp, ExternalLink, Copy, Check, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { NICHES, PLATFORMS, TARGET_PLATFORMS } from '@/lib/constants';

interface Product {
  id: string;
  platform: string;
  platformProductId: string;
  title: string;
  price: number;
  originalPrice?: number;
  commissionRate: number;
  commissionAmount: number;
  category?: string;
  url: string;
  imageUrl?: string;
  rating?: number;
  soldCount?: number;
  velocityScore: number;
  affiliateScore: number;
}

interface BriefResult {
  brief: {
    sellingPoint: string;
    hookAngles: string[];
    keyBenefits: string[];
    objectionHandlers: string[];
    cta: string;
  };
  script: {
    scenes: Array<{ time: string; visual: string; audio: string; textOverlay: string }>;
    hashtags: string[];
    caption: string;
    duration: string;
  };
  id: string;
}

export default function DashboardPage() {
  const [keyword, setKeyword] = useState('');
  const [niche, setNiche] = useState('Beauty & Skincare');
  const [platforms, setPlatforms] = useState(['shopee', 'tokopedia', 'tiktok']);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [targetPlatform, setTargetPlatform] = useState<'tiktok' | 'reels' | 'shorts' | 'shopee_live'>('tiktok');
  const [generating, setGenerating] = useState(false);
  const [brief, setBrief] = useState<BriefResult | null>(null);
  const [copyStatus, setCopyStatus] = useState<Record<string, boolean>>({});

  const handleResearch = async () => {
    if (!keyword.trim() || keyword.length < 2) {
      setError('Keyword minimal 2 karakter');
      return;
    }
    setLoading(true);
    setError('');
    setProducts([]);
    setSelectedProduct(null);
    setBrief(null);

    try {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword: keyword.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal riset');
      setProducts(data.products || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (product: Product) => {
    setGenerating(true);
    setBrief(null);
    setSelectedProduct(product);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, targetPlatform }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal generate');
      setBrief(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal generate konten');
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopyStatus(prev => ({ ...prev, [key]: true }));
    setTimeout(() => setCopyStatus(prev => ({ ...prev, [key]: false })), 2000);
  };

  const formatPrice = (price: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);

  const getPlatformInfo = (platform: string) => PLATFORMS.find(p => p.id === platform) || PLATFORMS[0];

  return (
    <div className="space-y-8">
      {/* Research Form */}
      <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">Riset Produk Affiliate</h2>
        <p className="text-[var(--color-text-muted)] text-sm mb-6">
          Cari produk trending di Shopee, Tokopedia, & TikTok Shop. AI akan ranking berdasarkan skor afiliasi (komisi × velocity × rating).
        </p>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Keyword Produk</label>
            <div className="relative">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleResearch()}
                placeholder="Contoh: serum vitamin c, kaos oversize, powerbank"
                className="w-full px-4 py-2.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-[var(--color-text)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent pr-12"
              />
              <button
                onClick={handleResearch}
                disabled={loading || !keyword.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Niche</label>
            <select
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="w-full px-4 py-2.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
            >
              {NICHES.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {PLATFORMS.map(p => (
            <label key={p.id} className="flex items-center gap-2 px-3 py-1.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg cursor-pointer hover:border-[var(--color-primary)] transition-colors">
              <input
                type="checkbox"
                checked={platforms.includes(p.id)}
                onChange={(e) => setPlatforms(e.target.checked ? [...platforms, p.id] : platforms.filter(x => x !== p.id))}
                className="w-4 h-4 accent-[var(--color-primary)]"
              />
              <span className="text-sm font-medium" style={{ color: p.color }}>{p.icon} {p.name}</span>
            </label>
          ))}
        </div>

        {error && (
          <div className="mt-4 p-3 bg-[var(--color-error)]/10 border border-[var(--color-error)]/30 rounded-lg text-[var(--color-error)] text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
      </section>

      {/* Results */}
      {products.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Hasil Riset ({products.length} produk)</h2>
            <span className="text-sm text-[var(--color-text-muted)]">Diurutkan by Affiliate Score</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => {
              const pInfo = getPlatformInfo(product.platform);
              const discount = product.originalPrice && product.originalPrice > product.price
                ? Math.round((1 - product.price / product.originalPrice) * 100)
                : 0;
              return (
                <article
                  key={product.id}
                  className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl overflow-hidden hover:border-[var(--color-primary)]/50 transition-colors cursor-pointer"
                  onClick={() => handleGenerate(product)}
                >
                  <div className="relative aspect-square bg-[var(--color-bg)]">
                    {product.imageUrl && (
                      <img src={product.imageUrl} alt={product.title} className="w-full h-full object-cover" loading="lazy" />
                    )}
                    <div className="absolute top-2 left-2 flex gap-1">
                      <span className="px-2 py-0.5 text-xs font-medium rounded" style={{ backgroundColor: pInfo.color }}>{pInfo.icon} {pInfo.name}</span>
                      <span className="px-2 py-0.5 text-xs font-medium bg-[var(--color-primary)]/20 text-[var(--color-primary)] rounded">Score: {product.affiliateScore}</span>
                    </div>
                    {discount > 0 && (
                      <span className="absolute top-2 right-2 px-2 py-0.5 text-xs font-bold bg-[var(--color-error)] text-white rounded">
                        -{discount}%
                      </span>
                    )}
                  </div>
                  <div className="p-3 space-y-2">
                    <h3 className="font-medium text-sm line-clamp-2">{product.title}</h3>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-bold">{formatPrice(product.price)}</span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="text-sm line-through text-[var(--color-text-muted)]">{formatPrice(product.originalPrice)}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[var(--color-text-muted)]">
                      {product.rating && (
                        <span className="flex items-center gap-1">
                          <span>★</span> {product.rating}
                        </span>
                      )}
                      {product.soldCount && (
                        <span className="flex items-center gap-1">
                          <ShoppingBag className="w-3 h-3" />
                          {product.soldCount.toLocaleString('id-ID')} terjual
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]">
                      <div>
                        <span className="text-xs text-[var(--color-text-muted)]">Komisi</span>
                        <div className="font-semibold text-[var(--color-success)]">
                          {product.commissionRate * 100}% ({formatPrice(product.commissionAmount)})
                        </div>
                      </div>
                      <ExternalLink className="w-5 h-5 text-[var(--color-text-muted)] hover:text-[var(--color-primary)]" />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Generate Brief */}
      {selectedProduct && !brief && !generating && (
        <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6">
          <h2 className="text-xl font-bold mb-4">Generate Konten untuk: {selectedProduct.title}</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {TARGET_PLATFORMS.map(p => (
              <button
                key={p.id}
                onClick={() => setTargetPlatform(p.id as any)}
                className={clsx(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                  targetPlatform === p.id
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'bg-[var(--color-bg)] border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                )}
              >
                {p.icon} {p.name}
              </button>
            ))}
          </div>
          <button
            onClick={() => handleGenerate(selectedProduct)}
            disabled={generating}
            className="w-full py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {generating ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Generate Script & Brief'}
          </button>
        </section>
      )}

      {/* Brief Result */}
      {brief && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Hasil Generate: {selectedProduct?.title}</h2>
            <button
              onClick={() => { setSelectedProduct(null); setBrief(null); }}
              className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
            >
              ← Kembali ke Hasil Riset
            </button>
          </div>

          {/* Brief Card */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6 space-y-4">
            <h3 className="font-bold text-lg flex items-center gap-2">📋 Content Brief</h3>
            
            <div>
              <h4 className="font-medium mb-2">Selling Point</h4>
              <p className="text-[var(--color-text-muted)]">{brief.brief.sellingPoint}</p>
            </div>

            <div>
              <h4 className="font-medium mb-2">Hook Angles</h4>
              <ul className="space-y-1">
                {brief.brief.hookAngles.map((hook, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center bg-[var(--color-primary)]/20 text-[var(--color-primary)] rounded-full text-xs font-bold">{i + 1}</span>
                    <span>{hook}</span>
                    <button
                      onClick={() => copyToClipboard(hook, `hook-${i}`)}
                      className="ml-auto text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                    >
                      {copyStatus[`hook-${i}`] ? <Check className="w-4 h-4 text-[var(--color-success)]" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-2">Key Benefits</h4>
              <ul className="grid gap-2 sm:grid-cols-2">
                {brief.brief.keyBenefits.map((benefit, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm bg-[var(--color-bg)] px-3 py-2 rounded-lg">
                    <span className="w-4 h-4 flex-shrink-0 bg-[var(--color-success)]/20 text-[var(--color-success)] rounded-full flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-2">Objection Handlers</h4>
              <ul className="space-y-2">
                {brief.brief.objectionHandlers.map((obj, i) => (
                  <li key={i} className="text-sm bg-[var(--color-bg)] p-3 rounded-lg border-l-2 border-[var(--color-warning)]">
                    {obj}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/30 rounded-lg p-4">
              <h4 className="font-medium mb-1 text-[var(--color-primary)]">CTA</h4>
              <p className="text-sm">{brief.brief.cta}</p>
              <button
                onClick={() => copyToClipboard(brief.brief.cta, 'cta')}
                className="mt-2 text-xs text-[var(--color-primary)] hover:underline flex items-center gap-1"
              >
                <Copy className="w-3 h-3" /> Salin CTA
              </button>
            </div>
          </div>

          {/* Script Card */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg flex items-center gap-2">🎬 Script Video</h3>
              <div className="flex items-center gap-4 text-sm text-[var(--color-text-muted)]">
                <span>Durasi: {brief.script.duration}</span>
                <span>Platform: {TARGET_PLATFORMS.find(p => p.id === targetPlatform)?.name}</span>
              </div>
            </div>

            <div className="space-y-3">
              {brief.script.scenes.map((scene, i) => (
                <div key={i} className="bg-[var(--color-bg)] rounded-lg p-4 border border-[var(--color-border)]">
                  <div className="flex items-start gap-3">
                    <div className="w-20 flex-shrink-0">
                      <span className="text-xs font-mono text-[var(--color-primary)] bg-[var(--color-primary)]/10 px-2 py-0.5 rounded">{scene.time}</span>
                    </div>
                    <div className="flex-1 space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Visual:</span>
                        <span className="text-[var(--color-text-muted)]">{scene.visual}</span>
                        <button
                          onClick={() => copyToClipboard(scene.visual, `visual-${i}`)}
                          className="ml-auto text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                        >
                          {copyStatus[`visual-${i}`] ? <Check className="w-3 h-3 text-[var(--color-success)]" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Audio:</span>
                        <span className="text-[var(--color-text-muted)]">{scene.audio}</span>
                        <button
                          onClick={() => copyToClipboard(scene.audio, `audio-${i}`)}
                          className="ml-auto text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                        >
                          {copyStatus[`audio-${i}`] ? <Check className="w-3 h-3 text-[var(--color-success)]" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Text Overlay:</span>
                        <span className="text-[var(--color-text-muted)]">{scene.textOverlay}</span>
                        <button
                          onClick={() => copyToClipboard(scene.textOverlay, `overlay-${i}`)}
                          className="ml-auto text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                        >
                          {copyStatus[`overlay-${i}`] ? <Check className="w-3 h-3 text-[var(--color-success)]" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Hashtags & Caption */}
            <div className="grid gap-4 md:grid-cols-2 pt-4 border-t border-[var(--color-border)]">
              <div>
                <h4 className="font-medium mb-2">Hashtags</h4>
                <div className="flex flex-wrap gap-1">
                  {brief.script.hashtags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 text-xs bg-[var(--color-bg)] border border-[var(--color-border)] rounded"
                      onClick={() => copyToClipboard(brief.script.hashtags.join(' '), 'hashtags')}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => copyToClipboard(brief.script.hashtags.join(' '), 'hashtags')}
                  className="mt-2 text-xs text-[var(--color-primary)] hover:underline flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" /> Salin Semua Hashtag
                </button>
              </div>

              <div>
                <h4 className="font-medium mb-2">Caption</h4>
                <textarea
                  readOnly
                  rows={4}
                  className="w-full px-3 py-2 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-sm text-[var(--color-text)] resize-none"
                  value={brief.script.caption}
                />
                <button
                  onClick={() => copyToClipboard(brief.script.caption, 'caption')}
                  className="mt-2 text-xs text-[var(--color-primary)] hover:underline flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" /> Salin Caption
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Empty State */}
      {!products.length && !selectedProduct && !loading && (
        <div className="text-center py-16 text-[var(--color-text-muted)]">
          <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg">Masukkan keyword untuk mulai riset produk affiliate</p>
          <p className="text-sm mt-1">Contoh: "serum wajah", "kaos distro", "charger laptop"</p>
        </div>
      )}
    </div>
  );
}