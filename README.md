# Asien 2027 — Rejsebudget

En webapp til at planlægge og følge rejsebudgettet for turen til Australien,
Thailand og Malaysia/Borneo. Bygget med Next.js (App Router), Prisma/Postgres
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
- **Widgets/genveje på telefonen**: omregn valuta eller opret en udgift
  direkte fra en Genveje (Shortcuts)-widget på hjemmeskærmen, uden at åbne
  appen — se afsnittet nedenfor.
- Simpelt kodeord-login (ingen brugerkonti nødvendige, kun jer to).

## Kom i gang lokalt

Kræver en Postgres-database. Nemmeste er en gratis database på
[neon.tech](https://neon.tech) (samme, du bruger i produktion — se nedenfor),
alternativt en lokal Postgres.

```bash
npm install
cp .env.example .env      # sæt DATABASE_URL og evt. APP_PASSWORD
npm run db:push           # opretter tabellerne i databasen
npm run db:seed           # opretter destinationer og kategorier
npm run dev
```

Appen kører herefter på http://localhost:3000. Standardkodeordet er
`asien2026` (sæt `APP_PASSWORD` i `.env` for at ændre det).

Destinationernes datoer er sat til placeholder-datoer (sep–nov 2027) — gå ind
under **Indstillinger** og ret dem til jeres faktiske rejseplan.

## Teknisk stack

- **Next.js 16** (App Router, Server Actions)
- **Prisma 7** med Postgres (via `@prisma/adapter-pg`)
- **Tailwind CSS 4** + Recharts + Framer Motion + lucide-react

## Sådan gør I appen live (Vercel + Neon, begge gratis)

### 1. Opret en database på Neon

1. Gå til [neon.tech](https://neon.tech) og opret en gratis konto.
2. Opret et nyt projekt (fx "asien-budget").
3. Find forbindelsesstrengen under **Connection string** — kopier den
   (starter med `postgresql://...`).

### 2. Deploy til Vercel

1. Gå til [vercel.com](https://vercel.com) og opret en konto (kan logge ind
   med GitHub).
2. Vælg **Add New → Project** og importér dette GitHub-repo.
3. Under **Environment Variables**, tilføj:
   - `DATABASE_URL` = forbindelsesstrengen fra Neon
   - `APP_PASSWORD` = jeres eget kodeord
   - `WIDGET_TOKEN_BJARKE` og `WIDGET_TOKEN_IDA` = to tilfældige hemmelige
     strenge (kun nødvendige hvis I vil bruge widgets/genveje, se nedenfor)
4. Klik **Deploy**. Vercel installerer, kører `prisma generate` automatisk
   (via `postinstall`) og bygger appen.

### 3. Opret tabellerne i produktionsdatabasen

Første gang skal databasens tabeller oprettes. Nemmest lokalt fra jeres egen
maskine:

```bash
DATABASE_URL="<forbindelsesstreng fra Neon>" npm run db:push
DATABASE_URL="<forbindelsesstreng fra Neon>" npm run db:seed
```

(Eller sæt `DATABASE_URL` i en lokal `.env` til Neon-strengen midlertidigt og
kør de to kommandoer uden præfiks.)

Herefter er appen live på jeres `*.vercel.app`-adresse. Fremtidige pushes til
branchen Vercel er sat op til, deployer automatisk.

## Widgets/genveje på telefonen (iPhone)

En hjemmeskærm-widget kan ikke have et rigtigt tekstfelt i selve fliesen —
det kræver en native iOS-app. Den tætteste erstatning er **Genveje
(Shortcuts)**-appen: et tryk åbner et lille system-spørgsmål, og resultatet
vises med det samme, uden at appen nogensinde åbnes.

Der er to API-endpoints til formålet, hver beskyttet af en hemmelig
widget-token (`WIDGET_TOKEN_BJARKE`/`WIDGET_TOKEN_IDA` — sæt dem i `.env`
lokalt og som miljøvariabler på Vercel):

- `GET /api/widget/convert?amount=180&currency=THB&token=...` → `{ amountDkk, rate, formatted }`
- `POST /api/widget/expense` med JSON-body `{ token, description, amount, currency }`
  → opretter en udgift med destination "Hele turen" og kategori "Andet"
  (ret dem i appen bagefter hvis det ikke passer), og "betalt af" sat ud fra
  hvilken token der blev brugt.

**Sådan laver du en genvej til valutaomregning:**

1. Åbn **Genveje**-appen → **+** (ny genvej)
2. Tilføj handlingen **Spørg om input** (tekst), med spørgsmålet "Beløb?"
3. Tilføj **Spørg om input** igen, med spørgsmålet "Valuta? (fx THB)"
4. Tilføj **Hent indhold af URL**, med adressen:
   `https://<jeres-domæne>.vercel.app/api/widget/convert?amount=[Spørgsmål om input]&currency=[Spørgsmål om input]&token=<jeres token>`
   (sæt variablerne ind ved at trykke på feltet og vælge outputtet fra de
   forrige trin)
5. Tilføj **Hent værdi for nøgle** fra JSON'en, nøgle `formatted`
6. Tilføj **Vis resultat**
7. Navngiv genvejen "Valuta" og luk

**Sådan laver du en genvej til at oprette en udgift:**

Samme opskrift, men med tre "Spørg om input"-trin (beløb, beskrivelse,
valuta), og i stedet for **Hent indhold af URL** vælges metoden **POST** med
JSON-body `{ "token": "<jeres token>", "description": [input], "amount": [input], "currency": [input] }`.
Vis bagefter `formatted`-feltet fra svaret som bekræftelse.

Tilføj til sidst genvejene som widgets på hjemmeskærmen: langt tryk på
hjemmeskærmen → **+** → søg "Genveje" → vælg genvejen under **Rediger
widget**.

## Struktur

- `src/app/(app)` — de autentificerede sider (oversigt, udgifter, budget,
  afregning, indstillinger)
- `src/app/login` — kodeord-login
- `src/lib/actions.ts` — server actions til at oprette/redigere/slette
  udgifter, destinationer og kategorier
- `src/lib/currency.ts` — valutakurser (hentes fra frankfurter.app, caches i
  databasen, med manuelt fallback hvis der ikke er netadgang)
- `src/app/api/widget/` — token-beskyttede endpoints til telefon-genveje
  (valutaomregning, hurtig-opret udgift)
- `prisma/schema.prisma` — datamodel
- `prisma/seed.ts` — seed-data (destinationer og kategorier)
