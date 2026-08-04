# Asien 2026 — Rejsebudget

En webapp til at planlægge og følge rejsebudgettet for turen til Australien,
Thailand og Malaysia/Borneo. Bygget med Next.js (App Router), Prisma/SQLite
og Tailwind CSS.

## Funktioner

- Læg **planlagte budgetposter** ind før afgang (hoteller, fly, mad m.m.) og
  **faktiske udgifter** undervejs, og se med det samme om I er inde for
  budgettet.
- Beløb kan indtastes i **lokal valuta** (AUD/THB/MYR/m.fl.) eller direkte i
  **DKK** — appen omregner automatisk til DKK og gemmer kursen, der blev brugt.
- Overblik pr. destination, pr. kategori og over tid (planlagt tempo vs.
  faktisk forbrug).
- Delt adgang: Bjarke og Ida kan begge logge ind og lægge udgifter ind — der er
  en simpel "hvem er du"-vælger, så udgifter kan tilskrives den rigtige.
- **Afregning**: hold styr på om hver enkelt udgift er betalt tilbage mellem
  jer. Under "Afregning" ser I hvem der skylder hvem hvor meget (beregnet ud
  fra en 50/50-deling af de ikke-afregnede udgifter), kan afregne udgifter
  enkeltvis eller alle på én gang, og se en historik over det, der allerede er
  gjort op.
- Simpelt kodeord-login (ingen brugerkonti nødvendige, kun jer to).

## Kom i gang lokalt

```bash
npm install
cp .env.example .env      # tilpas evt. APP_PASSWORD
npm run db:migrate        # opretter SQLite-databasen
npm run db:seed           # opretter destinationer og kategorier
npm run dev
```

Appen kører herefter på http://localhost:3000. Standardkodeordet er
`asien2026` (sæt `APP_PASSWORD` i `.env` for at ændre det).

Destinationernes datoer er sat til placeholder-datoer (sep–nov 2026) — gå ind
under **Indstillinger** og ret dem til jeres faktiske rejseplan.

## Teknisk stack

- **Next.js 16** (App Router, Server Actions)
- **Prisma 7** med SQLite (via `@prisma/adapter-better-sqlite3`)
- **Tailwind CSS 4** + Recharts + Framer Motion + lucide-react

## Deployment

Databasen er SQLite i en fil (`prisma/dev.db`). Det er perfekt til lokal
brug eller en server med vedvarende disk (fx en lille VPS, Railway, Fly.io
eller Docker), men **virker ikke på serverless-platforme som Vercel**, da
filsystemet der ikke er persistent mellem requests. Skal appen køre på
Vercel, kræver det at `datasource`/adapter i `prisma/schema.prisma` og
`src/lib/db.ts` skiftes til en hostet database (fx Postgres via Neon/Supabase,
eller Turso for SQLite i skyen).

Husk under alle omstændigheder at sætte `DATABASE_URL` og `APP_PASSWORD` som
miljøvariabler i produktion, og køre `npm run db:migrate` mod
produktionsdatabasen før første deploy.

## Struktur

- `src/app/(app)` — de autentificerede sider (oversigt, udgifter, budget,
  indstillinger)
- `src/app/login` — kodeord-login
- `src/lib/actions.ts` — server actions til at oprette/redigere/slette
  udgifter, destinationer og kategorier
- `src/lib/currency.ts` — valutakurser (hentes fra frankfurter.app, caches i
  databasen, med manuelt fallback hvis der ikke er netadgang)
- `prisma/schema.prisma` — datamodel
- `prisma/seed.ts` — seed-data (destinationer og kategorier)
