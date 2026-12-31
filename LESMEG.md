# Lykke Hundesenter – nettside

Siden er ren HTML og JavaScript. Innhold, kalender og bookinger ligger i et Google Regneark.

## Slik oppdaterer du siden

Åpne regnearket på PC eller i Google Regneark-appen, endre en celle, og last nettsiden på nytt. Det er alt.

| Fane | Hva den styrer |
| --- | --- |
| Siste nytt | Nyheter. Nyeste dato øverst, de to nyeste på forsiden |
| Neste kurs | Kurs som er åpne for påmelding, med datoer, pris, telefon og lang kursbeskrivelse. I kursbeskrivelsen gir `#` foran en linje overskrift, og `-` foran gir punktliste. Forsvinner fra siden dagen etter «Siste dag» |
| Kurs | Fast oversikt over alle kurs med beskrivelse |
| Kalender | Tider hallen er sperret, for eksempel til kurs. «Antall uker» gjentar ukentlig |
| Priser | Prislisten |
| Regler | Reglene for hallen |
| Om oss | Tekst, telefon og bilde for hver person |
| Innstillinger | Åpningstider, timepris, lenker og faste tekster |
| Påmeldinger | Fylles ut av nettsiden. Skriv «Avmeldt» i Status for å frigjøre en plass, og «Påmeldt» for å gi plass fra ventelisten |
| Bookinger | Fylles ut av nettsiden. Skriv «Avbestilt» i Status for å frigjøre en time |

Ikke endre fanenavn eller overskriftene i rad 1.

Bilde i en nyhet eller på et kurs: legg bildet i en mappe på Google Disk som er delt med «Alle med lenken», og lim lenken til bildet inn i kolonnen Bilde. Nyheter kan ha flere bilder, med én lenke per linje. Kurs viser ett.

## Admin

Logg inn på `#admin` for å styre bookinger, påmeldinger, innhold og bilder fra nettsiden. Alt skrives til regnearket. Koden lages i regnearket: **Nettside > Lag ny innloggingskode**.

## Koble til regnearket (gjøres én gang)

1. Last opp `Lykke Hundesenter innhold.xlsx` til Google Disk. Åpne filen og velg **Fil > Lagre som Google Regneark**.
2. Sjekk at tidssonen er Oslo: **Fil > Innstillinger**.
3. Velg **Utvidelser > Apps Script**. Slett det som står der, lim inn alt fra `Kode.gs`, `Admin.gs` og `Bilder.gs` i `apps-script/`, etter hverandre, og lagre.
4. Velg **Implementer > Ny implementering > Nettapp**. Kjør som: **meg**. Hvem har tilgang: **alle**. Godkjenn tilgangen.
5. Kopier adressen som slutter på `/exec`, og lim den inn i `config.js`.

Endrer du `Kode.gs` senere, velg **Implementer > Administrer implementeringer > Rediger > Ny versjon**. Da beholder du samme adresse.

Regnearket inneholder navn og telefonnumre. Ikke del det med andre enn dem som driver senteret.

## Publisere

1. Legg filene i et GitHub-repo.
2. I Cloudflare: opprett et Pages-prosjekt og koble det til repoet. Ingen byggekommando, og mappen er roten (`/`).
3. Hver endring i repoet publiseres automatisk.

## Gjenstår før ekte kunder

- Vipps-betaling og innlogging, når organisasjonsnummer og Vipps-avtale er på plass
- Fjern linjen med `noindex` i `index.html`, så siden vises i Google
- Flytter dere, endre `STED` og adressen for kartet i `app.js` (det viser Rindalslina 2046)

## Når koden endres

Øk tallet etter `?v=` nederst i `index.html` når en .js-fil endres. Da får alle den nye versjonen med en gang. Gjelder ikke endringer i regnearket.
