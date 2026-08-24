# PRD: Affiliate Intelligence

**Versi:** 1.0  
**Status:** MVP Selesai  
**Tanggal:** 24 Agustus 2026  
**Owner:** Frostxa  

---

## 1. Latar Belakang

Creator affiliate Indonesia butuh tools riset produk + konten cepat. Platform e-commerce (Shopee, Tokopedia, TikTok Shop) menyediakan produk dengan komisi, tapi riset manual makan waktu. AI bisa percepat: cari produk trending → generate brief/script konten → publish.

---

## 2. Tujuan

1. Validasi demand: 1 creator bayar Rp 150k/bulan tanpa diminta.
2. Revenue awal: $500–1000/bulan dari 3–7 creator.
3. Bukti AI value: konten script langsung pakai, mengurangi waktu riset 80%.

---

## 3. Target User

- Creator affiliate Indonesia (TikTok, Instagram, YouTube).
- Niche: Beauty, Fashion, Electronics, Home, Health, Food.
- Skill: non-teknis, butuh solusi siap pakai.

---

## 4. Scope MVP (Selesai)

### 4.1 Fitur

| Fitur | Deskripsi |
|-------|-----------|
| **Auth** | Register/login email+password, NextAuth v4 credentials, session JWT. |
| **Research** | Keyword → scrape mock products dari Shopee/Tokopedia/TikTok (3 platform, 15 produk masing-masing). Sort by affiliate score. |
| **Generate** | Pilih produk + target platform (TikTok/Reels/Shorts/Shopee Live) → Gemini 3.6 Flash menghasilkan brief (selling point, hook angles, benefits, objection handlers, CTA) + script (scene-by-scene, hashtags, caption). |
| **History** | Lihat semua generate sebelumnya, detail brief & script. |
| **Free tier** | 5 riset + 3 generate per bulan. |

### 4.2 Out of Scope

- Dashboard analytics (belum).
- Scheduling (belum).
- Multi-user kompleks (belum).
- Payment gateway (belum, manual dulu).
- Landing page fancy (belum).
- Video generation (belum).
- Affiliate cloaking/tracking (belum).
- Email sequence (belum).
- Real scraper (pakai mock, Apify/Firecrawl nanti).

---

## 5. Stack Teknologi

| Layer | Teknologi | Alasan |
|-------|-----------|--------|
| **Frontend** | Next.js 15 + React 19 + TypeScript | App Router, SSR/ISR, dev speed. |
| **Styling** | Tailwind v3 (bukan v4) | v4 + Next 15 compile issue. |
| **Database** | libSQL (SQLite local) | Transisi ke Turso nanti. |
| **ORM** | Drizzle | Type-safe, migration mudah. |
| **Auth** | NextAuth v4 credentials | v5 unstable di flow ini, downgrade. |
| **AI** | Gemini 3.6 Flash (Google AI Studio) | Free tier, speed. |
| **Scraper** | Mock data (Apify nanti) | Validasi flow tanpa biaya. |

### 5.1 Decision Records

- **NextAuth v4 bukan v5**: v5 credentials authorize + register flow gagal di testing; v4 stabil.
- **Tailwind v3 bukan v4**: v4 + PostCSS + Next 15 menghasilkan white page; downgrade fix.
- **libSQL local bukan Turso**: Turso CLI Windows gagal; local file dulu, migration nanti.
- **Gemini 3.6 Flash bukan 2.0 Flash-exp**: model 2.0 deprecated; 3.6 tersedia di API key ini.

---

## 6. Arsitektur

```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/      # NextAuth route handler
│   │   ├── research/                # POST: riset produk
│   │   ├── generate/                # POST: generate brief/script
│   │   └── history/                 # GET riwayat, DELETE item
│   ├── login/                       # Login/register page
│   ├── dashboard/                   # Halaman utama (research + generate)
│   └── layout.tsx
├── lib/
│   ├── auth.ts                      # authOptions (NextAuth config)
│   ├── db/                          # Drizzle client + schema
│   ├── ai.ts                        # Gemini prompt generator
│   └── scraper.ts                   # Mock scraper + DB save
```

**Alur:**

1. User login/register (`/login`).
2. Keyword → POST `/api/research` → scraper mock → simpan DB → return produk + id.
3. Pilih produk + target platform → POST `/api/generate` → ambil produk dari DB → panggil Gemini → simpan brief/script ke DB → return.
4. GET `/api/history` → tampilkan semua generate user.

---

## 7. Database Schema

### users
- id (PK)
- email (UNIQUE)
- password_hash
- niche
- plan ('free' | 'pro') default 'free'
- research_used, generate_used (counter)
- reset_at (timestamp)
- created_at, updated_at

### products
- id (PK)
- platform ('shopee' | 'tokopedia' | 'tiktok')
- platform_product_id
- title, price, original_price, commission_rate, commission_amount
- category, url, image_url, rating, sold_count
- velocity_score, affiliate_score (calculated)
- scraped_at, expires_at (24h cache)
- UNIQUE(platform, platform_product_id)

### content_briefs
- id (PK)
- user_id → users.id
- product_id → products.id
- platform (target: 'tiktok' | 'reels' | 'shorts' | 'shopee_live')
- brief (JSON), script (JSON)
- created_at

---

## 8. Non-Functional Requirements

| Aspek | Target |
|-------|--------|
| **Performance** | Research < 5s (mock), generate < 10s (Gemini). |
| **Security** | Password bcrypt hash, JWT session, no secret leak. |
| **Scalability** | Local SQLite → Turso nanti; stateless Next.js. |
| **Maintainability** | TypeScript, Drizzle, modular libs. |
| **Cost** | $0 (Gemini free, mock scraper). |

---

## 9. Roadmap

### Phase 1: MVP (✅ Selesai)
- Auth + Research + Generate + History.
- Mock scraper, Gemini 3.6, local DB.
- Free tier limit.

### Phase 2: Real Data & Monetisasi (Next)
- Integrasi Apify/Firecrawl untuk Shopee/Tokopedia/TikTok real.
- Payment gateway (Midtrans/Xendit) untuk Pro Rp 150k/bulan.
- Usage tracking & rate limit.
- Landing page.

### Phase 3: Scale & Enhancements
- Dashboard analytics (jumlah views, konversi estimasi).
- Content repurposing agent (auto ubah script ke format berbeda).
- Multi-user invite/team.
- Export ke Notion/Google Docs.

---

## 10. Known Issues & Tech Debt

| Issue | Workaround | Fix Plan |
|-------|------------|----------|
| `drizzle-kit push` gagal | Buat table manual via SQL | Perbaiki drizzle.config atau migrasi manual |
| Gemini model deprecated | Ganti ke 3.6 Flash | Cek versi terbaru tiap deploy |
| Mock scraper bukan real | Produk dummy | Ganti Apify di Phase 2 |
| NextAuth v4 vs v5 | Tetap v4 | Evaluasi upgrade ke v5 di Next.js 16 |

---

## 11. Cara Kontribusi / Lanjut

1. Clone repo (jika belum): `git clone ...`
2. Install: `pnpm install`
3. Copy `.env.example` → `.env.local` dan isi:
   - `NEXTAUTH_SECRET` (generate: `openssl rand -base64 32`)
   - `NEXTAUTH_URL=http://localhost:3000`
   - `GEMINI_API_KEY` (dari Google AI Studio)
4. Buat DB: `node -e "..."` (lihat section 4.2 di README) atau jalankan `pnpm db:push` (jika berhasil).
5. Dev: `pnpm dev`
6. Build: `pnpm build`, start: `pnpm start`

**Jika `drizzle-kit push` error**, buat table manual:

```bash
sqlite3 dev.db "CREATE TABLE users (...)"
sqlite3 dev.db "CREATE TABLE products (...)"
sqlite3 dev.db "CREATE TABLE content_briefs (...)"
```

Lihat `src/lib/db/schema.ts` untuk definisi lengkap.

---

## 12. Referensi

- [IDEA.md](./IDEA.md) — strategic framework & evaluasi ide.
- [README.md](./README.md) — setup & running.
- [.env.example](./.env.example) — environment template.
- Gemini API: https://ai.google.dev/gemini-api

---

**PRD ini adalah source of truth untuk frekuensi project.** Setiap update besar, revisi dokumen ini.

--- END PRD ---