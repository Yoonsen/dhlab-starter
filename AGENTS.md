# AGENTS.md – for LLM-er og utviklere som bygger en app her

Dette repoet er et utgangspunkt for små, egne apper mot korpusmotoren `ft_bok` i Nasjonalbiblioteket.
Brukeren beskriver appen de vil ha. Du bygger den oppå `api.js` og korpuset i `corpus.token.json`.

## Regler

1. **Ingen byggesteg.** Appen er vanlige HTML-, CSS- og JS-filer som importerer `./api.js` som ES-modul.
   Legg ikke til npm, bundler eller rammeverk med mindre brukeren ber om det.
2. **Korpuset er klart ved oppstart.** Les det med `loadCorpus()` og send det med i hvert kall (`{ corpus }`).
   Mangler fila, søkes det i hele boksamlingen. Vis alltid hvilket korpus appen bruker.
3. **Test mot det ekte API-et før du sier at du er ferdig.** Start en lokal server (`python3 -m http.server 8000`)
   og åpne siden. Fra `file://` virker verken moduler eller `fetch` av korpusfila.
4. **Tekst fra samlingen er opphavsrettslig beskyttet.** Vis korte utdrag slik API-et gir dem, og prøv ikke å
   sette sammen lengre tekst av flere utdrag. Lagre ikke utdrag i repoet eller i commits.
5. **Brukerens språk:** grensesnittet på norsk (eller det brukeren ber om), kode og identifikatorer på engelsk.

## API-et

Adresse `https://api.nb.no/dhlab/imag/ft_bok`. Offentlig, ingen nøkkel, CORS åpent. `api.js` har én funksjon
per kall:

| Funksjon | Kall | Gir |
| :--- | :--- | :--- |
| `count(terms, opts)` | `POST /near_query` | `{ total, docs, countMode }` |
| `yearCounts(terms, opts)` | `POST /near_query` med `mode: "year-count"` | `{ rows: [{ year, total, docs, books, tokens, perMillion }] }` |
| `concordance(terms, opts)` | `POST /concordance_public` | `{ rows: [{ dhlabid, left, hit, right, anchor, marks }], lines, books }` |
| `collocations(terms, opts)` | `POST /collocations_dist` | `{ rows: [{ word, counts, dist, sd, z, … }], hits, books }` |
| `metadata(ids)` / `metadataMap(ids)` | `POST /metadata` | `{ rows: [{ dhlabid, urn, title, authors, year }] }` |
| `corpusFromMetadata(query)` | `POST /corpus` | `{ corpusToken, size }` |
| `facets(k, prefix)` | `POST /corpus/facets` | `{ values: [{ value, docs }] }` |

**Søkeord (`terms`):**
- En liste med ord. `*` er jokertegn: `['fascis*', 'frykt']`.
- En indre liste er OR på samme plass: `[['krig', 'krigen'], 'frykt']`.
- Med to ord eller flere telles treff der ordene står innen `window` ord fra hverandre (standard 5, høyst 24 i
  konkordanser). `symmetric: false` krever at ordene kommer i rekkefølge.
- `sequence: true` søker etter en eksakt frase.

**Konkordanser:**
- `before + treff + after` kan være høyst 25 ord. Serveren avviser mer.
- `limit` er 1–2000 linjer. Det er **høyst én linje per bok**, valgt i en fast rekkefølge, så samme søk gir
  samme linjer. Det finnes ingen `offset`: vil du ha flere linjer, øk `limit`.
- `left` og `right` er tekst med ord skilt av mellomrom. Tegnsetting er egne ord (`"hus ,"`).
  Konteksten kan være kortere enn bedt om, eller tom, for eksempel ved starten av et avsnitt.
- `anchor` er ordnummeret til treffet når `left`, `hit` og `right` deles på mellomrom og legges etter hverandre.
  `marks` er `[[ordnummer, gruppe], …]` for alle søkeordene i linja.
- Sortering, filtrering og gruppering gjøres i appen, på linjene du har hentet. Si fra i grensesnittet at det er
  et utvalg når `lines` er lik `limit`.

**Fallgruver:**
- Ukjente metadataverdier gir tomt korpus (`size: 0`), ikke feil. Slå opp gyldige verdier med `facets` først.
  `literaryform` er `Skjønnlitteratur`, `Faglitteratur` eller `Uklassifisert`. `lang_doc` bruker `nob`, `nno`,
  `eng` osv. Årsintervall: `{ k: 'year', from: 1850, to: 1900 }`.
- `year-count` mangler rader for år uten bøker. Skill mellom «0 treff» og «ingen bøker».
- `metadata` tar høyst 1000 bøker per kall (`metadataMap` deler opp selv). Noen forfatternavn har mellomrom før
  kommaet; vis dem med `normalizeAuthor`.
- Kollokasjoner med færre enn 5 treff har `dist`, `sd` og `z` lik `null` med vilje. Sorter dem nederst.
- Svarene er deterministiske og kan caches i appen.

## Korpus

`corpus.token.json` er `{ "label", "size", "corpusToken" }`. Tokenet er en Roaring-bitmap i base64 som peker på
bøker, ikke tekst, og kan deles fritt. Brukeren lager det i Neo-DHLAB (https://yoonsen.github.io/neo-dhlab/,
«Last ned token») eller med `corpusFromMetadata`. Bytt fila for å bytte korpus; appen skal ikke trenge endringer.

## Hvor du legger appen

Lag appen som `index.html` (erstatt startsiden) eller som en egen side i `apps/`. Se `apps/konkordans-naob/` for
et fullt eksempel: en konkordans sortert på siste ord i venstre kontekst.
