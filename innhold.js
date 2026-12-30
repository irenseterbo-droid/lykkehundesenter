// Startinnhold. Samme faner og kolonner som i regnearket.
// Når regnearket er koblet til, er det regnearket som gjelder.
window.LYKKE_KOLONNER = {
  'Siste nytt': ['Dato', 'Tittel', 'Tekst', 'Lenke', 'Bilde'],
  'Neste kurs': ['Kurs', 'Kursdager', 'Kursbeskrivelse', 'Pris', 'Plasser', 'Påmelding', 'Betaling', 'Siste dag', 'Bilde'],
  'Kurs': ['Gruppe', 'Kurs', 'Beskrivelse', 'Bilde'],
  'Kalender': ['Dato', 'Fra', 'Til', 'Tekst', 'Antall uker'],
  'Priser': ['Tjeneste', 'Pris', 'Enhet', 'Merknad'],
  'Regler': ['Regel', 'Forklaring'],
  'Om oss': ['Navn', 'Telefon', 'Tekst', 'Bilde'],
  'Innstillinger': ['Navn', 'Verdi']
};
window.LYKKE_INNHOLD = (() => {
  const rader = (fane, liste) => liste.map(r => Object.fromEntries(window.LYKKE_KOLONNER[fane].map((k, i) => [k, r[i] ?? ''])));
  const alt = {
    'Siste nytt': [
      ['2026-12-30', 'Nye kurs: valpekurs, helgekurs i søk og unghundkurs', 'Vi starter med valpekurs 18. januar. Deretter følger helgekurs i søk med hund 29.–30. januar og unghundkurs fra 2. februar.', '#kurs', ''],
      ['2026-12-28', 'Velkommen til Lykke Hundesenter', 'Her finner du kursene våre, regler for treningshallen, priser og ledige timer.', '', '']
    ],
    'Neste kurs': [
      ['Valpekurs', 'Mandag 18. januar kl. 18.00–19.30\nTorsdag 21. januar kl. 18.00–19.30\nMandag 25. januar kl. 18.00–19.30\nTorsdag 28. januar kl. 18.00–19.30', "# Gi valpen den beste starten på livet!\nHar du fått valp i hus? Valpetiden går fort, og det er nå dere legger grunnmuren for et trygt, harmonisk og godt hundehold i mange år fremover. På vårt valpekurs handler det ikke om å drille kommandoer, men om å bygge en sterk relasjon, skape trygghet og lære valpen de viktigste ferdighetene den trenger i hverdagen.\n\n# Dette lærer dere på kurset\nVi jobber med positive, belønningsbaserte metoder hvor samarbeid, lek og mestring står i sentrum. Gjennom kurset går vi grundig gjennom seks hovedområder:\n\n- **Kontakt og relasjon:** Hvordan du blir det mest spennende i verden for valpen din, og hvordan dere bygger et godt samarbeid fra dag én.\n- **Ro og selvkontroll:** Kunsten å senke skuldrene og finne roen – både hjemme og i nye miljøer med mange inntrykk.\n- **Gå pent i bånd:** Vi legger grunnlaget for hyggelige turer med slakt bånd, uten draing og frustrasjon.\n- **Innkalling:** Hvordan du får en trygg og rask innkalling slik at valpen velger deg, selv når omgivelsene frister.\n- **Passering:** Vi øver på å gå rolig forbi andre hunder og mennesker på tur uten å stresse seg opp eller utagere.\n- **Håndtering:** Trygg og frivillig tilvenning til kloklipp, pelsstell, sjekk av tenner og ører, slik at fremtidige veterinærbesøk blir en god opplevelse.\n\n# Hvem passer kurset for?\nKurset passer for alle valper fra ca. 3 til 6–7 måneders alder, uansett rase og forkunnskaper.\n\nBegrenset antall plasser for å sikre tett og individuell oppfølging av hver enkelt ekvipasje.", '1200', 'Maks 6 deltakere', '951 51 103', 'Vipps 144272', '2027-01-28'],
      ['Helgekurs i søk med hund: Kong-søk (nybegynner)', '29. januar kl. 10.00–16.00\n30. januar kl. 10.00–16.00', "Gi hunden din den beste formen for mental aktivisering! På dette kurset hos Lykke Hundesenter lærer du og hunden din grunnlaget i Kong-søk – en morsom og givende søksaktivitet som passer for alle hunder, uansett alder, rase eller tidligere erfaring.\n\n# Hva er Kong-søk?\nHundens luktesans er helt unik, og få ting gjør en hund mer tilfreds og mentalt sliten enn å få bruke nesen systematisk. I Kong-søk lærer hunden å søke etter, finne og markere på små biter av rød Kong. Dette er en lavterskel og svært praktisk hobby som krever lite utstyr, og som dere enkelt kan trene videre på i stua hjemme, i hagen eller ute på tur året rundt.\n\n# Hva lærer dere på kurset?\nKurset krever ingen forkunnskaper, og treningen legges opp individuelt slik at alle ekvipasjer opplever mestring. På kurset går vi gjennom:\n\n- **Grunnleggende duftlære:** Hvordan hundens luktesans fungerer og hvordan lukt beveger seg i ulike miljøer.\n- **Lese hunden:** Hvordan du ser på hundens kroppsspråk at den har truffet luktstrømmen.\n- **Duftinnlæring og belønningsteknikk:** Vi lærer hunden å elske lukten av rød Kong, og trener på riktig timing og plassering av belønning.\n- **Varierte søk:** Vi starter enkelt med beholdere og esker, og jobber oss videre til romsøk og enkle miljøsøk.\n- **Markering:** Hvordan du lærer hunden å vise deg tydelig hvor duftkilden ligger.\n\n# Slik gjennomføres kurset\nFor å sikre ro, god konsentrasjon og tett individuell oppfølging er det få deltakere per gruppe. Hundene jobber én og én i søksområdet, og hviler i bil eller eget bur mellom øktene. Dette gir hundene nødvendige pauser til å fordøye inntrykkene, samtidig som du som fører får mulighet til å lære av å se på de andre ekvipasjene.", '', '', '951 51 103', '', '2027-01-30'],
      ['Unghundkurs', 'Tirsdag 2. februar kl. 18.00–19.00\nTirsdag 9. februar kl. 18.00–19.00\nTirsdag 16. februar kl. 18.00–19.00\nTirsdag 23. februar kl. 18.00–19.00\nTirsdag 2. mars kl. 18.00–19.00\nTirsdag 9. mars kl. 18.00–19.00', "# Fra vilter valp til trygg voksen\nHar den søte valpen plutselig fått «selektiv hørsel», mye energi og egne meninger? Du er ikke alene! Unghundtiden er en spennende, men ofte krevende fase hvor hunden går gjennom store fysiske og mentale endringer. På vårt unghundkurs får du verktøyene du trenger for å navigere gjennom «tenårene» med ro, tålmodighet og gode treningsmetoder. Vi bygger videre på grunnferdighetene og fokuserer på å skape en sterk relasjon og et godt samarbeid i hverdagen – selv når omgivelsene frister.\n\n# Dette lærer dere på kurset\nVi tilpasser treningen til hver enkelt ekvipasje og jobber praktisk med utfordringer som er typiske for denne alderen:\n\n- **Kontakt og samarbeid:** Hvordan få og beholde hundens oppmerksomhet rundt andre hunder og forstyrrelser.\n- **Gå pent i bånd:** Praktiske øvelser for å redusere trekking og skape roligere lufteturer.\n- **Innkalling med forstyrrelser:** Hvordan gjøre deg selv mer spennende enn alt annet i omgivelsene.\n- **Ro og selvkontroll:** Øvelser for å hjelpe hunden med å finne roen, vente på tur og håndtere høye forventninger.\n- **Passeringstrening:** Grunnleggende teknikker for å passere andre hunder og mennesker på en trygg og kontrollert måte.\n\n# Hvem passer kurset for?\nKurset passer for hunder i alderen ca. 6 til 18 måneder. Dere trenger ikke å ha gått valpekurs hos oss tidligere for å delta, men det er en fordel om hunden kan helt enkle grunnferdigheter som sitt og har erfaring med belønningsbasert trening. Vi trener utelukkende med positive, belønningsbaserte metoder som styrker tilliten mellom deg og hunden din.", '', '', '951 51 103', '', '2027-03-09']
    ],
    'Kurs': [
      ['Valp og unghund', 'Valpekurs', 'Gi valpen din den aller beste starten på livet! Vi legger grunnlaget for en trygg, sosial og harmonisk familiehund gjennom lek, miljøtrening og enkle hverdagsøvelser.'],
      ['Valp og unghund', 'Fra valp til unghund', ''],
      ['Valp og unghund', 'Unghundkurs', 'Har valpen blitt tenåring med selektiv hørsel? Vi hjelper deg gjennom hormonstormen med fokus på kontakt, selvkontroll og mestring i en krevende fase.'],
      ['Hverdag og samspill', 'Hverdagslydighet', 'Drømmer du om en enklere hverdag? Lær hunden å komme når du roper, gå pent i bånd og slappe av på kafé – praktiske ferdigheter dere har glede av hver eneste dag.'],
      ['Hverdag og samspill', 'Passeringskurs', 'Gjør lufteturen til en lek igjen! Få konkrete verktøy som hjelper deg og hunden med å passere andre hunder, joggere og syklister med ro og kontroll.'],
      ['Hverdag og samspill', 'Lek og belønning', 'Bli verdens mest spennende person for hunden din! Lær hvordan du bygger opp skikkelig lek og bruker belønning smart for å få en supermotivert treningspartner.'],
      ['Hverdag og samspill', 'Kontakt og samarbeid', 'Styrk båndet mellom dere! Vi trener på frivillig kontakt slik at hunden velger å følge med på deg, selv når omgivelsene frister med spennende lukter og lyder.'],
      ['Hverdag og samspill', 'Ro og selvkontroll', 'Hjelp hunden din med å finne av-knappen. Dere lærer effektive øvelser for impulskontroll og avslapning, slik at hunden beholder roen også i nye og spennende miljøer.'],
      ['Hverdag og samspill', 'Gruppe – hund med problematferd', ''],
      ['Sport og aktivitet', 'Rallylydighet', 'Opplev ekte treningsglede i en lavterskel hundesport! Her kombinerer vi lydighet, triks og samarbeid i en morsom løype der smil og samspill står i sentrum.'],
      ['Sport og aktivitet', 'Snørekjøring/canicross', 'Få fart på treningen sammen! Lær hunden å trekke jevnt og trygt foran deg på ski eller løpetur, inkludert viktige kommandoer for svinger, stopp og passeringer.'],
      ['Sport og aktivitet', 'Aktivisering', 'En sliten hjerne gir en fornøyd hund! Få masse inspirasjon til gøye triks, balanseøvelser og mental hjernetrim dere enkelt kan gjøre hjemme i stua eller i hagen.'],
      ['Søk, spor og jakt', 'Bygg- og områdesøk', 'La hunden bruke sin fantastiske luktesans! Dere trener på systematisk søk etter skjulte gjenstander eller personer både innendørs og ute i terrenget.'],
      ['Søk, spor og jakt', 'Søkskurs', 'Gi hunden utløp for sine naturlige instinkter! En spennende introduksjon til nesearbeid der hunden lærer å lete seg frem til bestemte dufter eller gjenstander med stor iver.'],
      ['Søk, spor og jakt', 'Blodsporkurs', 'Utforsk skogen på hundens premisser! Hunden lærer å følge et spennende spor frem til en skadd viltdel – en fantastisk og slitsom mental aktivitet som passer alle raser.'],
      ['Søk, spor og jakt', 'Ettersøkskurs', 'Ta sporarbeidet til neste nivå! Dette er kurset for deg som ønsker å trene målrettet mot offentlig godkjenning for å kunne bistå ved skadeskyting eller viltpåkjørsler.'],
      ['Søk, spor og jakt', 'Bli klar til kvalifiseringsprøve i retrieverjakt', ''],
      ['Treff', 'Temakvelder', ''],
      ['Treff', 'Hundekafé', '']
    ],
    'Kalender': [
      ['2027-01-18', '18', '19:30', 'Valpekurs', '2'],
      ['2027-01-21', '18', '19:30', 'Valpekurs', '2'],
      ['2027-01-29', '10', '16', 'Helgekurs i søk', '1'],
      ['2027-01-30', '10', '16', 'Helgekurs i søk', '1'],
      ['2027-02-02', '18', '19', 'Unghundkurs', '6']
    ],
    'Priser': [
      ['Leie av treningsrom', '80', 'per time per person', 'Bookes her på siden.'],
      ['Treningstime med veiledning av instruktør', '200', 'per time per person', 'Avtales på e-post eller melding.'],
      ['PT-time: problemløsning for deg og hunden din', '500', 'per time', 'Avtales på e-post eller melding.'],
      ['Kurs', '', '', 'Prisen oppgis når kurset publiseres.']
    ],
    'Regler': [
      ['Luft hunden ute', 'Luft hunden før og under trening, på andre siden av fjøset – ikke foran naboens hundegård. Hunden skal ikke gjøre fra seg i hallen. Plukk opp etter hunden og bruk søppeldunken ved inngangsdøra.'],
      ['Rydd opp og meld fra ved uhell', 'Hvis hunden gjør fra seg i hallen, må du rydde opp og varsle oss på Messenger via Facebook-siden vår eller på SMS til 951 51 103.'],
      ['Hallen er kun for hunder', 'Ikke ta med andre dyr. Noen hunder kan reagere på lukten av dem.'],
      ['Bruk innesko', 'Alle må bruke innesko. Vi har Crocs til utlån og plass til oppbevaring av innesko for faste kunder i gangen.'],
      ['Tisper med løpetid', 'Tisper med løpetid er velkomne, men må bruke tispetruse.'],
      ['Hannhunder må bruke bellyband', 'Vi har bellyband til utlån og salg. Vi ønsker at faste kunder har sitt eget.'],
      ['Rydd etter deg', 'Forlat hallen ryddig etter trening.'],
      ['Hold deg til treningstiden din', 'Ikke gå inn i hallen mens andre trener. Sett av de siste fem minuttene av den leide timen til å rydde og gå ut.']
    ],
    'Om oss': [
      ['Hanne-Brith', '951 51 103', 'Hanne-Brith har 35 års erfaring med hund, og er utdannet hundetrener og instruktør med fordypning i hundens atferd og mentalitet. Etter å ha jobbet profesjonelt med hund i en årrekke, har hun nå etablert Lykke Hundesenter, sammen med Iren og Arild.\n\nGjennom kombinasjonen av solid teoretisk kunnskap om mentalitet og atferd, og over tre tiår med praktisk erfaring, tilbyr Hanne-Brith trygg og målrettet veiledning for hundeeiere på alle nivåer. Treningsfilosofien bygger på dyrevennlige, belønningsbaserte metoder som tar hensyn til den enkelte hunds forutsetninger.', 'bilder/hanne-brith.svg'],
      ['Iren', '413 20 361', 'Iren har ca. 12 års erfaring i å trene egne hunder. Hun trener aktivt mot å konkurrere i retrieverjakt med sine to jaktlabradorer. I tillegg trener hun rallylydighet, snørekjøring på ski og litt søksarbeid. Hun har de to siste årene bidratt som medinstruktør på forskjellige hundekurs og tematreninger. Hun har også i regi av Hundeklubben hatt miljøtreninger for klubbens medlemmer.\n\nIren jobber som bedriftsrådgiver i bank til daglig og eier 50 % av Lykke Hundesenter, der hun har ansvaret for den administrative delen av driften. I tillegg vil hun ha miljøtreninger og bidra som medinstruktør på kurs der det er behov for dette. Når hun ikke er på jobb i banken, går det meste av fritiden til aktiviteter sammen med hundene.', 'bilder/iren.svg'],
      ['Arild', '', 'Arild er styremedlem og vår egen «Petter Smart», som finner praktiske løsninger på alt vi andre ikke får til. Han stiller opp sent og tidlig for at senteret skal være fikset og i orden for alle som trener hund her.', '']
    ],
    'Innstillinger': [
      ['Slagord', 'Mestring, glede og samspill'],
      ['Målet vårt', 'Målet ved Lykke Hundesenter er å gi eiere praktiske verktøy som skaper varig mestring, god kommunikasjon og et trygt samspill i hverdagen.'],
      ['Åpner kl.', '8'],
      ['Stenger kl.', '22'],
      ['Pris per time per person', '80'],
      ['Avbestillingsfrist i timer', '24'],
      ['Betaling', 'Betaling på nett kommer senere. Du reserverer uten å betale nå.'],
      ['Regelbrudd', 'Brudd på reglene kan føre til utestengelse og/eller et gebyr på 500 kr.'],
      ['Adresse', 'Rindalslina 2046, 6658 Rindalsskogen'],
      ['Org.nummer', '938 988 021'],
      ['E-post', 'lykkehundesenter@gmail.com'],
      ['Facebook', 'https://www.facebook.com/profile.php?id=61597472890571'],
      ['Instagram', 'https://www.instagram.com/lykkehundesenter/'],
      ['Merknad i kalenderen', '']
    ]
  };
  return Object.fromEntries(Object.entries(alt).map(([f, l]) => [f, rader(f, l)]));
})();
