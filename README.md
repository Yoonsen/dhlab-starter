# DHLAB-startpakke: app = bruker + korpus

Et lite utgangspunkt for å lage din egen app mot korpusmotoren i Nasjonalbiblioteket, gjerne sammen med en
LLM som programmerer. Du sier hva du trenger, legger inn korpuset ditt, og appen starter med korpuset klart.

**Se det live:** [startsiden](https://yoonsen.github.io/dhlab-starter/) og
[konkordansen for ordbokarbeid](https://yoonsen.github.io/dhlab-starter/apps/konkordans-naob/), med
eksempelkorpuset.

## Slik kommer du i gang

1. **Lag din egen kopi:** trykk «Use this template» på https://github.com/Yoonsen/dhlab-starter, og hent kopien ned.
2. **Legg inn korpuset ditt.** Lag et korpus i [Neo-DHLAB](https://yoonsen.github.io/neo-dhlab/), trykk
   «Last ned token», og lagre fila som `corpus.token.json` her. Eksempelkorpuset er skjønnlitteratur 1900–1950
   (3 590 bøker).
3. **Start en lokal server** i mappa og åpne http://localhost:8000:

   ```bash
   python3 -m http.server 8000
   ```

4. **Be LLM-en lage appen.** Pek den til `AGENTS.md` og beskriv hva du vil ha. Se [EKSEMPLER.md](EKSEMPLER.md).
5. **Legg appen på nett (valgfritt).** Slå på GitHub Pages i kopien din under Settings → Pages, med «Deploy from a
   branch», `main` og `/ (root)`. Etter et minutt eller to ligger appen på `https://<brukernavn>.github.io/<repo>/`.
   En kopi laget fra templaten får ikke Pages av seg selv.

## Hva som ligger her

| Fil | Innhold |
| :--- | :--- |
| `AGENTS.md` | Alt en LLM trenger: API-et, søkesyntaksen, fallgruvene og reglene for appen |
| `api.js` | En liten klient for API-et, uten avhengigheter |
| `corpus.token.json` | Korpuset appen bruker |
| `index.html`, `style.css` | En startside som viser korpuset og teller et søk |
| `EKSEMPLER.md` | Oppdrag du kan gi en LLM |
| `apps/konkordans-naob/` | Ferdig eksempel: konkordans sortert på siste ord i venstre kontekst |

## Om tekst og opphavsrett

API-et gir bare korte utdrag (høyst 25 ord per linje) og tall. Korpustokenet peker på bøker, ikke på tekst, og
kan deles fritt. Utdrag fra bøkene skal ikke lagres i repoet.

## Lisens

Koden er MIT-lisensiert (se `LICENSE`). Tekst og metadata fra API-et følger vilkårene til
Nasjonalbiblioteket.
