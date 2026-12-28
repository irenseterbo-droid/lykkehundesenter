// Startinnhold. Samme faner og kolonner som i regnearket.
// Når regnearket er koblet til, er det regnearket som gjelder.
window.LYKKE_KOLONNER = {
  'Siste nytt': ['Dato', 'Tittel', 'Tekst', 'Lenke', 'Bilde'],
  'Kurs': ['Gruppe', 'Kurs', 'Beskrivelse', 'Start', 'Pris', 'Status'],
  'Kalender': ['Dato', 'Fra', 'Til', 'Tekst', 'Antall uker'],
  'Priser': ['Tjeneste', 'Pris', 'Enhet', 'Merknad'],
  'Regler': ['Regel', 'Forklaring'],
  'Om oss': ['Navn', 'Telefon', 'Tekst', 'Bilde'],
  'Innstillinger': ['Navn', 'Verdi']
};
window.LYKKE_INNHOLD = (() => {
  const rader = (fane, liste) => liste.map(r => Object.fromEntries(window.LYKKE_KOLONNER[fane].map((k, i) => [k, r[i] ?? ''])));
  const kurs = (gruppe, navn) => navn.map(n => [gruppe, n, '', '', '', 'Kommer']);
  const alt = {
    'Siste nytt': [
      ['2026-12-28', 'Velkommen til Lykke Hundesenter', 'Her finner du kursene våre, regler for treningshallen, priser og ledige timer.', '', ''],
      ['2026-12-27', 'Eksempel: Nytt kurs er lagt ut', 'Slik ser en nyhet ut. Skriv dato, tittel og tekst i fanen «Siste nytt», så vises den her og på forsiden.', '', '']
    ],
    'Kurs': [
      ...kurs('Valp og unghund', ['Valpekurs', 'Fra valp til unghund', 'Unghundkurs']),
      ...kurs('Hverdag og samspill', ['Hverdagslydighetskurs', 'Passering', 'Lek og belønning', 'Kontakt og samarbeid', 'Ro og selvkontroll', 'Gruppe – hund med problematferd']),
      ...kurs('Sport og aktivitet', ['Rallylydighet', 'Snørekjøring/canicross', 'Aktivisering']),
      ...kurs('Søk, spor og jakt', ['Bygg-/områdesøk', 'Søkskurs', 'Blodsporkurs', 'Ettersøkskurs', 'Bli klar til kvalifiseringsprøve i retrieverjakt']),
      ...kurs('Treff', ['Temakvelder', 'Hundekafé'])
    ],
    'Kalender': [
      ['2027-01-12', '17', '19', 'Kurs (eksempel)', '8'],
      ['2027-01-16', '10', '14', 'Temadag (eksempel)', '1']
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
      ['Iren', '413 20 361', 'Iren har ca. 12 års erfaring i å trene egne hunder. Hun trener aktivt mot å konkurrere i retrieverjakt med sine to jaktlabradorer. I tillegg trener hun rallylydighet, snørekjøring på ski og litt søksarbeid. Hun har de to siste årene bidratt som medinstruktør på forskjellige hundekurs og tematreninger. Hun har også i regi av Hundeklubben hatt miljøtreninger for klubbens medlemmer.\n\nIren jobber som bedriftsrådgiver i bank til daglig og eier 50 % av Lykke Hundesenter, der hun har ansvaret for den administrative delen av driften. I tillegg vil hun ha miljøtreninger og bidra som medinstruktør på kurs der det er behov for dette. Når hun ikke er på jobb i banken, går det meste av fritiden til aktiviteter sammen med hundene.', 'bilder/iren.svg']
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
      ['Org.nummer', '123 456 789 (eksempel)'],
      ['E-post', 'lykkehundesenter@gmail.com'],
      ['Facebook', 'https://www.facebook.com/profile.php?id=61597472890571'],
      ['Instagram', 'https://www.instagram.com/lykkehundesenter/'],
      ['Merknad i kalenderen', 'Demo: åpningstider, avbestillingsfrist og kurs i kalenderen er eksempler.']
    ]
  };
  return Object.fromEntries(Object.entries(alt).map(([f, l]) => [f, rader(f, l)]));
})();
