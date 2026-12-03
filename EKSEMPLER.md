# Oppdrag du kan gi en LLM

Start alltid med: *«Les AGENTS.md i dette repoet først. Bruk api.js og korpuset i corpus.token.json. Test mot
API-et før du sier at du er ferdig.»* Beskriv så appen. Jo mer konkret, desto bedre.

## Konkordans for ordbokarbeid (NAOB)

> Jeg vil ha en dedikert konkordans med sortering på siste ord i venstre kontekst. Jeg skriver inn et søk
> (ett ord, med jokertegn, eller flere ord), og får opptil 1000 linjer i en tabell med venstre kontekst
> høyrejustert, treffordet uthevet og høyre kontekst. Jeg vil kunne sortere på siste ord til venstre, første ord
> til høyre og selve treffordet, og se hvor mange linjer som har hvert ord rett til venstre. Vis tittel,
> forfatter og år for hver linje, med lenke til boka i nettbiblioteket. Ignorer tegnsetting når du finner siste
> ord til venstre. Eksport til CSV.

Ferdig versjon: `apps/konkordans-naob/`.

## Varmekart over ord i tid

> Lag en side der jeg kan lime inn opptil 50 ord. Hent årsserier for hvert ord i korpuset, og vis dem som et
> varmekart: ett ord per rad, år bortover, hver rad skalert til sitt eget maksimum, og radene sortert etter
> tyngdepunkt i tid. Skill mellom 0 treff og år uten bøker.

## Sammenligne to uttrykk

> Lag en side med to søkefelt side om side, for eksempel «fascis* frykt» og «kommunis* frykt». Vis antall treff
> og bøker for hvert, per million ord per tiår som linjediagram, og de 20 sterkeste kollokasjonene for hvert.

## Ordfelt rundt et ord

> Jeg skriver inn et ord. Vis kollokasjonene til venstre og til høyre hver for seg, med avstand og spredning,
> og la meg klikke på en kollokat for å se konkordanslinjer der begge ordene står.

## Tips

- **Legg ved korpuset.** Med `corpus.token.json` på plass kan LLM-en teste mot det faktiske korpuset ditt.
- **Si hva du ikke vil ha.** «Ingen rammeverk», «én fil», «bare tabell, ingen grafer».
- **Be om en test.** «Vis meg antall linjer og tre eksempelrader fra et søk på ‹ord› før du sier at du er ferdig.»
