import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, Search, Zap, ArrowRight, Check, ShoppingBag, Music, ShoppingCart } from 'lucide-react';

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect('/dashboard');

  return (
    <main className="min-h-screen bg-[var(--color-bg)]">
      <header className="border-b border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[var(--color-primary)]" />
            <span className="font-bold text-lg">Affiliate Intelligence</span>
          </div>
          <nav className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)]">Masuk</Link>
            <Link href="/login?register=true" className="px-4 py-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-sm font-medium rounded-lg transition-colors">
              Daftar Gratis
            </Link>
          </nav>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-4 py-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-full text-sm text-[var(--color-text-muted)] mb-6">
          <Sparkles className="w-4 h-4 text-[var(--color-primary)]" />
          <span>Riset produk affiliate dalam hitungan detik</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-balance mb-6">
          Riset produk + generate <span className="text-[var(--color-primary)]">konten affiliate</span> otomatis
        </h1>
        <p className="text-xl text-[var(--color-text-muted)] max-w-2xl mx-auto text-balance mb-8">
          Cari produk trending di Shopee, Tokopedia, TikTok Shop. Dapat brief + konten siap posting. Tanpa riset manual.
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link href="/login?register=true" className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-medium rounded-lg transition-colors">
            Mulai Gratis
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/login" className="inline-flex items-center gap-2 px-6 py-3 border border-[var(--color-border)] hover:border-[var(--color-primary)] text-[var(--color-text)] font-medium rounded-lg transition-colors">
            Lihat Demo
          </Link>
        </div>
        <p className="text-sm text-[var(--color-text-muted)] mt-4">5 riset + 3 generate gratis per bulan. Tanpa kartu kredit.</p>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">3 platform, 1 dashboard</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <PlatformCard icon={<ShoppingBag className="w-8 h-8" />} name="Shopee" desc="Produk terlaris + rate komisi resmi dari Shopee Affiliate." color="#EE4D2D" />
          <PlatformCard icon={<ShoppingCart className="w-8 h-8" />} name="Tokopedia" desc="Produk affiliate Tokopedia, sorted by conversion rate." color="#00AA55" />
          <PlatformCard icon={<Music className="w-8 h-8" />} name="TikTok Shop" desc="Produk viral TikTok + komisi creator hingga 25%." color="#FE2C55" />
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Cara kerja</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <StepCard step="1" icon={<Search className="w-6 h-6" />} title="Riset produk" desc="Masukkan keyword, pilih niche. AI scrap 3 platform." />
          <StepCard step="2" icon={<Sparkles className="w-6 h-6" />} title="Pilih produk" desc="Sort by affiliate score. Produk dengan komisi tertinggi naik." />
          <StepCard step="3" icon={<Zap className="w-6 h-6" />} title="Generate konten" desc="Brief + script + hashtag siap posting ke TikTok/Reels/Shorts." />
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-8 md:p-12">
          <h2 className="text-3xl font-bold mb-6">Harga simpel</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="border border-[var(--color-border)] rounded-xl p-6">
              <h3 className="text-xl font-bold mb-2">Free</h3>
              <p className="text-3xl font-bold mb-4">Rp 0<span className="text-base text-[var(--color-text-muted)] font-normal">/bulan</span></p>
              <ul className="space-y-2 mb-6">
                <Benefit text="5 riset produk/bulan" />
                <Benefit text="3 generate konten/bulan" />
                <Benefit text="3 platform support" />
                <Benefit text="History 30 hari" />
              </ul>
              <Link href="/login?register=true" className="block w-full text-center px-4 py-2 border border-[var(--color-border)] hover:border-[var(--color-primary)] rounded-lg font-medium transition-colors">
                Mulai Gratis
              </Link>
            </div>
            <div className="border-2 border-[var(--color-primary)] rounded-xl p-6 relative">
              <div className="absolute -top-3 left-6 px-2 py-0.5 bg-[var(--color-primary)] text-white text-xs font-medium rounded">PALING LARIS</div>
              <h3 className="text-xl font-bold mb-2">Pro</h3>
              <p className="text-3xl font-bold mb-4">Rp 150k<span className="text-base text-[var(--color-text-muted)] font-normal">/bulan</span></p>
              <ul className="space-y-2 mb-6">
                <Benefit text="Unlimited riset" />
                <Benefit text="Unlimited generate" />
                <Benefit text="Priority AI processing" />
                <Benefit text="History unlimited" />
                <Benefit text="Export Notion/Docs" />
              </ul>
              <Link href="/login?register=true" className="block w-full text-center px-4 py-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white rounded-lg font-medium transition-colors">
                Upgrade Pro
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--color-border)] mt-16">
        <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-[var(--color-text-muted)]">
          <p>© 2026 Affiliate Intelligence. Built for Indonesian creators.</p>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-[var(--color-text)]">Masuk</Link>
            <Link href="/login?register=true" className="hover:text-[var(--color-text)]">Daftar</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

function PlatformCard({ icon, name, desc, color }: { icon: React.ReactNode; name: string; desc: string; color: string }) {
  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6 hover:border-[var(--color-primary)] transition-colors">
      <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4" style={{ backgroundColor: `${color}20`, color }}>{icon}</div>
      <h3 className="font-bold text-lg mb-2">{name}</h3>
      <p className="text-sm text-[var(--color-text-muted)]">{desc}</p>
    </div>
  );
}

function StepCard({ step, icon, title, desc }: { step: string; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center">{icon}</div>
        <span className="text-2xl font-bold text-[var(--color-text-muted)]">{step}</span>
      </div>
      <h3 className="font-bold text-lg mb-2">{title}</h3>
      <p className="text-sm text-[var(--color-text-muted)]">{desc}</p>
    </div>
  );
}

function Benefit({ text }: { text: string }) {
  return (
    <li className="flex items-center gap-2 text-sm">
      <Check className="w-4 h-4 text-[var(--color-success)] flex-shrink-0" />
      <span>{text}</span>
    </li>
  );
}