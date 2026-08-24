# Affiliate Intelligence - AI Riset Produk & Konten Affiliate Indonesia

Tool AI untuk creator affiliate Indonesia: riset produk trending Shopee/Tokopedia/TikTok Shop + generate script konten otomatis.

## Stack
- Next.js 15 + React 19 + TypeScript
- Tailwind CSS v4
- Drizzle ORM + Turso (libSQL)
- NextAuth v5 (credentials)
- Gemini 2.0 Flash (Free tier)
- Inngest (background jobs)

## Setup Cepat

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Setup Database (Turso - Free)
```bash
# Install Turso CLI
curl -sSfL https://get.tur.so/install.sh | bash

# Login & create database
turso auth login
turso db create affiliate-intel

# Get connection details
turso db show affiliate-intel --url
turso db tokens create affiliate-intel
```

### 3. Setup Environment
```bash
cp .env.example .env.local
# Edit .env.local dengan credentials Turso & Gemini API Key
```

### 4. Push Schema ke Database
```bash
pnpm db:push
```

### 5. Development
```bash
pnpm dev
```

Buka http://localhost:3000

## Deploy ke Vercel (Free)

1. Push ke GitHub
2. Import di Vercel
3. Tambah Environment Variables di Vercel dashboard
4. Deploy

## Fitur MVP

- ✅ Auth email/password
- ✅ Riset produk 3 platform (mock data, siap Apify)
- ✅ AI Content Brief + Script (Gemini 2.0 Flash)
- ✅ 4 format konten: TikTok, Reels, Shorts, Shopee Live
- ✅ Copy-to-clipboard semua bagian
- ✅ Riwayat generate
- ✅ Free tier: 5 riset + 3 generate/bulan
- ✅ Pro tier: Unlimited (Rp 150k/bln)

## Struktur Project

```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/    # NextAuth
│   │   ├── research/              # POST riset produk
│   │   ├── generate/              # POST generate konten
│   │   └── history/               # GET/DELETE riwayat
│   ├── dashboard/
│   │   ├── page.tsx               # Riset & Generate UI
│   │   ├── history/page.tsx       # Riwayat
│   │   └── layout.tsx             # Sidebar layout
│   ├── login/page.tsx             # Login/Register
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Redirect ke dashboard/login
├── lib/
│   ├── auth.ts                    # NextAuth config
│   ├── ai.ts                      # Gemini prompts
│   ├── scraper.ts                 # Scraping + scoring
│   ├── db/
│   │   ├── index.ts               # Drizzle client
│   │   └── schema.ts              # Tables: users, products, content_briefs
│   └── constants.ts               # Niches, platforms
└── components/                    # (shadcn/ui nanti)
```

## Roadmap Post-MVP

1. **Real Scraping**: Integrate Apify actors untuk data real-time
2. **Payment**: Tripay integration untuk upgrade Pro
3. **Usage Tracking**: Enforce free tier limits
4. **Analytics**: Basic performance tracking
5. **Landing Page**: Notion page → custom landing

## Biaya Bulanan
- **$0** (Vercel free + Turso free + Gemini free + Inngest free)
- Domain: ~Rp 150k/tahun (opsional)

## Monetisasi Target
- 50 user Pro = Rp 7.5jt/bln
- 200 user Pro = Rp 30jt/bln
- 1000 user Pro = Rp 150jt/bln

## License
MIT