"use strict";
// Texts for every language. Place names stay in Icelandic. Icelandic uses the inflected forms (p.on, p.refOn ...),
// the other languages use the plain name (p.name, p.refName).
// Nautical terms follow what sailors see in their own tide tables and pilot books.

const LANGS = [
  ["is", "Íslenska"], ["en", "English"], ["de", "Deutsch"], ["fr", "Français"], ["da", "Dansk"], ["nb", "Norsk"]
];

const IS_WEEKDAYS = ["Sunnudagur", "Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur"];
const IS_WD_SHORT = ["Sun", "Mán", "Þri", "Mið", "Fim", "Fös", "Lau"];
const IS_WD_ACC = ["sunnudaginn", "mánudaginn", "þriðjudaginn", "miðvikudaginn", "fimmtudaginn", "föstudaginn", "laugardaginn"];
const IS_WD_DAT = ["sunnudeginum", "mánudeginum", "þriðjudeginum", "miðvikudeginum", "fimmtudeginum", "föstudeginum", "laugardeginum"];
const IS_MONTHS = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];

// Duration "1 h 15 min" in each language.
const dur = (min, h, m) => { const a = Math.abs(min), H = Math.floor(a / 60), M = a % 60; return [H ? H + " " + h : "", M ? M + " " + m : ""].filter(Boolean).join(" "); };

const I18N = {
  is: {
    locale: "is-IS", decimal: ",", W: "V", at: "kl. ",
    longDay: t => { const d = new Date(t); return IS_WEEKDAYS[d.getUTCDay()] + " " + d.getUTCDate() + ". " + IS_MONTHS[d.getUTCMonth()]; },
    shortDay: t => { const d = new Date(t); return IS_WD_SHORT[d.getUTCDay()] + " " + d.getUTCDate() + "."; },
    wd: t => IS_WD_SHORT[new Date(t).getUTCDay()],
    monthYear: t => { const d = new Date(t); return IS_MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear(); },
    siteTitle: "Sjávarföll við Ísland",
    subtitle: n => `Flóð og fjara á ${n} stöðum samkvæmt sjávarfallatöflum Landhelgisgæslunnar`,
    description: n => `Flóðatöflur fyrir ${n} hafnir við Ísland: flóð og fjara, sjávarhæð núna, línurit og mánaðartöflur samkvæmt sjávarfallatöflum Landhelgisgæslunnar.`,
    homeTitle: n => `Sjávarföll við Ísland – flóðatöflur fyrir ${n} hafnir`,
    language: "Tungumál",
    map: "Kort", mapAria: "Kort af höfnum. Veldu stað með því að smella á punkt.", mapFail: "Kortið náði ekki að hlaðast.",
    rising: "aðfall", falling: "útfall", risingLong: "Aðfall (hækkandi)", fallingLong: "Útfall (lækkandi)", mainDots: "Stærri punktar: aðalhafnir",
    place: "Staður",
    portTitle: p => "Flóð og fjara " + p.on,
    docTitle: p => "Sjávarföll " + p.on,
    refMain: "Aðalhöfn í töflu I.",
    offset: min => !min ? "á sama tíma og" : dur(min, "klst.", "mín.") + (min < 0 ? " fyrr en" : " síðar en"),
    refSecondary: (p, off) => `Reiknað frá ${p.refFrom} með töflu II: flóð og fjara ${off} ${p.refOn}.`,
    timeOnly: "Tafla II gefur aðeins tímamun hér, ekki hæð.",
    nowLine: (rising, lvl) => ["Núna: ", rising ? "aðfall" : "útfall", lvl == null ? "" : ` · sjávarhæð um ${lvl} m og ${rising ? "hækkandi" : "lækkandi"}`],
    noToday: "Engin spá til fyrir daginn í dag.",
    gap: "Staðan er óviss: flóð vantar í töflur LHG um áramótin.", gapShort: "Vantar í töflur LHG",
    osm: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">þátttakendur í OpenStreetMap</a>', zoomIn: "Þysja inn", zoomOut: "Þysja út",
    nextHigh: "Næsta flóð", nextLow: "Næsta fjara",
    today: "Í dag", tomorrow: "Á morgun", yesterday: "Í gær",
    prevDay: "Fyrri dagur", nextDay: "Næsti dagur", date: "Dagsetning", daysGroup: "Fjöldi daga",
    days: ["1 dagur", "2 dagar", "3 dagar", "Vika"],
    chartNote: "Sjávarhæð í metrum miðað við 0 íslenskra sjókorta (nálægt meðalstórstraumsfjöru). Tímar eru íslenskur tími (GMT).",
    chartHint: "Færðu músina eða fingurinn yfir línuritið til að lesa hæðina.",
    noTables: "Engar töflur til fyrir þessa daga.",
    now: "Núna",
    chartAria: (p, t0, n) => { const d = new Date(t0); return `Sjávarhæð ${p.on} frá ${IS_WD_DAT[d.getUTCDay()]} ${d.getUTCDate()}. ${IS_MONTHS[d.getUTCMonth()]}, ${n} ${n === 1 ? "dagur" : "dagar"}`; },
    hw: "flóð", lw: "fjara", HW: "Flóð", LW: "Fjara",
    monthTitle: (p, m) => `Mánaðartafla ${p.on}: ${m}`,
    month: "Mánuður", prevMonth: "Fyrri mánuður", nextMonth: "Næsti mánuður", print: "Prenta",
    dayCol: "Dagur", evCol: "Tími · hæð",
    monthAria: p => `Flóð (feitletrað) og fjara ${p.on}, hæð í metrum`,
    table2: "Úr töflu II",
    diffCols: ["Stórstr.-flóð", "Smástr.-flóð", "Smástr.-fjara", "Stórstr.-fjara"],
    diffColsTitle: ["Meðalstórstraumsflóð", "Meðalsmástraumsflóð", "Meðalsmástraumsfjara", "Meðalstórstraumsfjara"],
    meanAt: (p, ref) => "Meðalhæð " + (ref ? p.refOn : p.on),
    diffFrom: p => "Hæðarmunur frá " + p.refFrom,
    timeDiff: "Tímamunur",
    timeDiffText: (p, off) => `Flóð og fjara ${off} ${p.refOn}`,
    thorNote: "Þorlákshöfn er aðalhöfn án aukahafna í töflu II.",
    allTitle: "Allt landið núna",
    allCols: ["Staður", "Núna", "Næsta flóð", "Næsta fjara"],
    allTime: (t, time) => { const d = new Date(t); return `Staðan ${IS_WD_ACC[d.getUTCDay()]} ${d.getUTCDate()}. ${IS_MONTHS[d.getUTCMonth()]} kl. ${time}. ↑ aðfall, ↓ útfall, ● aðalhöfn. Smelltu á stað til að sjá nánar.`; },
    groups: {
      reykjavik: "Suðvesturland og Vesturland (miðað við Reykjavík)", thorlakshofn: "Suðurland",
      isafjordur: "Vestfirðir (miðað við Ísafjörð)", siglufjordur: "Norðurland (miðað við Siglufjörð)", djupivogur: "Austurland (miðað við Djúpavog)"
    },
    aboutTitle: "Um gögnin",
    about: (years) => `
      <p>Allar tölur koma úr <b>Sjávarfallatöflum Landhelgisgæslu Íslands</b> fyrir ${years}.
         Tafla I gefur tíma og hæð flóðs og fjöru alla daga ársins í fimm aðalhöfnum: Reykjavík, Ísafirði, Siglufirði, Djúpavogi og Þorlákshöfn.
         Tafla II gefur tíma- og hæðarmun aukahafna frá aðalhöfn. Hæð í aukahöfn er reiknuð með því að brúa bilið milli hæðarmunar í stórstreymi og smástreymi eftir muninum á flóði og fjöru í aðalhöfninni.</p>
      <p>Línuritið fylgir hálfri kósínusbylgju milli flóðs og fjöru, sömu reglu og tafla III byggir á.
         Taflan fyrir aukahafnir byggir á færri athugunum og er ekki jafn nákvæm og tafla I.</p>
      <p>Töflurnar miðast við meðalloftþrýsting. Falli loftvog um 10 hPa má búast við að sjór standi um 0,1 m hærra, og öfugt.
         Álandsvindur og lág loftvog hækka sjávarborð, frálandsvindur og há loftvog lækka það.</p>
      <p>Í Hvammsfjarðarröst gefur tafla II aðeins tímamun, svo þar eru sýndir tímar en ekki hæð.
         Í töflum LHG vantar flóðið í Þorlákshöfn um miðnætti aðfaranótt 1. janúar 2027, því það fellur á milli ára.</p>
      <p><b>Ekki ætlað til siglinga.</b> Notið opinberu töflurnar á <a href="https://www.lhg.is/siglingaoryggi/sjavarfoll/" target="_blank" rel="noopener">lhg.is</a>.</p>`,
    and: "og",
    donate: 'Vefurinn er ókeypis og án auglýsinga. Framlög eru vel þegin: <a href="https://ko-fi.com/juliusa" target="_blank" rel="noopener">☕ Styrkja á Ko-fi</a>',
    contact: '✉ Spurningar eða ábendingar? Sendu póst á <a href="mailto:app@jaa.is?subject=Sj%C3%A1varf%C3%B6ll">app@jaa.is</a>',
    footer: 'Heimild: Landhelgisgæsla Íslands, Sjómælinga- og siglingaöryggisdeild. Kort: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">þátttakendur í OpenStreetMap</a>.'
  },

  en: {
    locale: "en-GB", decimal: ".", W: "W", at: "",
    siteTitle: "Tides of Iceland",
    subtitle: n => `High and low water at ${n} places, from the Icelandic Coast Guard tide tables`,
    description: n => `Tide times and tide tables for ${n} harbours around Iceland: high and low water, current water level, tide curves and monthly tables from the Icelandic Coast Guard.`,
    homeTitle: n => `Tides of Iceland – tide times and tide tables for ${n} harbours`,
    language: "Language",
    map: "Map", mapAria: "Map of the ports. Click a dot to choose a place.", mapFail: "The map could not be loaded.",
    rising: "rising", falling: "falling", risingLong: "Rising (flood)", fallingLong: "Falling (ebb)", mainDots: "Larger dots: standard ports",
    place: "Place",
    portTitle: p => "Tides at " + p.name,
    docTitle: p => "Tides at " + p.name + " – Tides of Iceland",
    refMain: "Standard port (Table I).",
    offset: min => !min ? "at the same time as at" : dur(min, "h", "min") + (min < 0 ? " earlier than at" : " later than at"),
    refSecondary: (p, off) => `Secondary port, computed from ${p.refName} with Table II: high and low water ${off} ${p.refName}.`,
    timeOnly: "Table II gives only time differences here, no heights.",
    nowLine: (rising, lvl) => ["Now: ", rising ? "rising (flood)" : "falling (ebb)", lvl == null ? "" : ` · height about ${lvl} m above chart datum`],
    noToday: "No tide data for today.",
    gap: "Tide state unknown: a high water is missing from the official tables at the turn of the year.", gapShort: "Missing from the official tables",
    osm: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>', zoomIn: "Zoom in", zoomOut: "Zoom out",
    nextHigh: "Next high water", nextLow: "Next low water",
    today: "Today", tomorrow: "Tomorrow", yesterday: "Yesterday",
    prevDay: "Previous day", nextDay: "Next day", date: "Date", daysGroup: "Number of days",
    days: ["1 day", "2 days", "3 days", "Week"],
    chartNote: "Heights in metres above chart datum (close to mean low water springs). Times are Icelandic time: UTC, no daylight saving.",
    chartHint: "Move the mouse or a finger over the curve to read the height.",
    noTables: "No tide tables for these days.",
    now: "Now",
    chartAria: (p, t0, n) => `Tide height at ${p.name} from ${I18N.en.longDay(t0)}, ${n} ${n === 1 ? "day" : "days"}`,
    hw: "HW", lw: "LW", HW: "High water", LW: "Low water",
    monthTitle: (p, m) => `Monthly table for ${p.name}: ${m}`,
    month: "Month", prevMonth: "Previous month", nextMonth: "Next month", print: "Print",
    dayCol: "Day", evCol: "Time · height",
    monthAria: p => `High water (bold) and low water at ${p.name}, heights in metres`,
    table2: "From Table II",
    diffCols: ["MHWS", "MHWN", "MLWN", "MLWS"],
    diffColsTitle: ["Mean high water springs", "Mean high water neaps", "Mean low water neaps", "Mean low water springs"],
    meanAt: (p, ref) => "Mean heights at " + (ref ? p.refName : p.name),
    diffFrom: p => "Height differences from " + p.refName,
    timeDiff: "Time difference",
    timeDiffText: (p, off) => `HW and LW ${off} ${p.refName}`,
    thorNote: "Þorlákshöfn is a standard port with no secondary ports in Table II.",
    allTitle: "All of Iceland now",
    allCols: ["Place", "Now", "Next HW", "Next LW"],
    allTime: (t, time) => `As of ${I18N.en.longDay(t)}, ${time}. ↑ rising, ↓ falling, ● standard port. Click a place for details.`,
    groups: {
      reykjavik: "South-west and west (standard port: Reykjavík)", thorlakshofn: "South",
      isafjordur: "Westfjords (standard port: Ísafjörður)", siglufjordur: "North (standard port: Siglufjörður)", djupivogur: "East (standard port: Djúpivogur)"
    },
    aboutTitle: "About the data",
    about: (years) => `
      <p>All figures come from the <b>tide tables of the Icelandic Coast Guard</b> (Landhelgisgæsla Íslands) for ${years}.
         Table I gives the times and heights of high and low water for every day of the year at five standard ports: Reykjavík, Ísafjörður, Siglufjörður, Djúpivogur and Þorlákshöfn.
         Table II gives time and height differences for secondary ports. Heights at a secondary port are interpolated between the spring and neap differences according to the range of the tide at the standard port.</p>
      <p>The curve follows a half cosine between high and low water, the same rule as Table III.
         Secondary port predictions rest on fewer observations and are less accurate than Table I.</p>
      <p>The tables assume average air pressure. A pressure fall of 10 hPa raises the sea level by about 0.1 m, and vice versa.
         Onshore wind and low pressure raise the water; offshore wind and high pressure lower it.</p>
      <p>For Hvammsfjarðarröst Table II gives only a time difference, so times are shown without heights.
         The official tables lack the high water at Þorlákshöfn around midnight between 31 December 2026 and 1 January 2027, as it falls between the two years.</p>
      <p><b>Not for navigation.</b> Use the official tables at <a href="https://www.lhg.is/siglingaoryggi/sjavarfoll/" target="_blank" rel="noopener">lhg.is</a>.</p>`,
    and: "and",
    donate: 'This site is free and ad-free. Donations are welcome: <a href="https://ko-fi.com/juliusa" target="_blank" rel="noopener">☕ Support on Ko-fi</a>',
    contact: '✉ Questions or suggestions? Email <a href="mailto:app@jaa.is?subject=Sj%C3%A1varf%C3%B6ll">app@jaa.is</a>',
    footer: 'Source: Icelandic Coast Guard, Hydrographic Department. Map: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>.'
  },

  de: {
    locale: "de-DE", decimal: ",", W: "W", at: "",
    siteTitle: "Gezeiten in Island",
    subtitle: n => `Hoch- und Niedrigwasser an ${n} Orten nach den Gezeitentafeln der isländischen Küstenwache`,
    description: n => `Gezeitentabellen für ${n} Häfen in Island: Hoch- und Niedrigwasser, aktueller Wasserstand, Gezeitenkurven und Monatstabellen nach der isländischen Küstenwache.`,
    homeTitle: n => `Gezeiten in Island – Gezeitentabellen für ${n} Häfen`,
    language: "Sprache",
    map: "Karte", mapAria: "Karte der Häfen. Klicken Sie auf einen Punkt, um einen Ort zu wählen.", mapFail: "Die Karte konnte nicht geladen werden.",
    rising: "steigend", falling: "fallend", risingLong: "Steigend (Flut)", fallingLong: "Fallend (Ebbe)", mainDots: "Größere Punkte: Bezugsorte",
    place: "Ort",
    portTitle: p => "Gezeiten in " + p.name,
    docTitle: p => "Gezeiten in " + p.name + " – Gezeiten in Island",
    refMain: "Bezugsort (Tafel I).",
    offset: min => !min ? "zur selben Zeit wie in" : dur(min, "Std.", "Min.") + (min < 0 ? " früher als in" : " später als in"),
    refSecondary: (p, off) => `Anschlussort zu ${p.refName}, berechnet mit Tafel II: Hoch- und Niedrigwasser ${off} ${p.refName}.`,
    timeOnly: "Tafel II gibt hier nur Zeitunterschiede an, keine Höhen.",
    nowLine: (rising, lvl) => ["Jetzt: ", rising ? "steigend (Flut)" : "fallend (Ebbe)", lvl == null ? "" : ` · Wasserstand etwa ${lvl} m über Seekartennull`],
    noToday: "Keine Gezeitendaten für heute.",
    gap: "Gezeitenstand unbekannt: In den amtlichen Tafeln fehlt zum Jahreswechsel ein Hochwasser.", gapShort: "Fehlt in den amtlichen Tafeln",
    osm: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a>', zoomIn: "Vergrößern", zoomOut: "Verkleinern",
    nextHigh: "Nächstes Hochwasser", nextLow: "Nächstes Niedrigwasser",
    today: "Heute", tomorrow: "Morgen", yesterday: "Gestern",
    prevDay: "Vorheriger Tag", nextDay: "Nächster Tag", date: "Datum", daysGroup: "Anzahl der Tage",
    days: ["1 Tag", "2 Tage", "3 Tage", "Woche"],
    chartNote: "Höhen in Metern über Seekartennull (SKN, nahe dem mittleren Springniedrigwasser). Zeiten in isländischer Zeit: UTC, keine Sommerzeit.",
    chartHint: "Bewegen Sie Maus oder Finger über die Kurve, um die Höhe abzulesen.",
    noTables: "Keine Gezeitentafeln für diese Tage.",
    now: "Jetzt",
    chartAria: (p, t0, n) => `Wasserstand in ${p.name} ab ${I18N.de.longDay(t0)}, ${n} ${n === 1 ? "Tag" : "Tage"}`,
    hw: "HW", lw: "NW", HW: "Hochwasser", LW: "Niedrigwasser",
    monthTitle: (p, m) => `Monatstabelle ${p.name}: ${m}`,
    month: "Monat", prevMonth: "Vorheriger Monat", nextMonth: "Nächster Monat", print: "Drucken",
    dayCol: "Tag", evCol: "Zeit · Höhe",
    monthAria: p => `Hochwasser (fett) und Niedrigwasser in ${p.name}, Höhen in Metern`,
    table2: "Aus Tafel II",
    diffCols: ["MSpHW", "MNpHW", "MNpNW", "MSpNW"],
    diffColsTitle: ["Mittleres Springhochwasser", "Mittleres Nipphochwasser", "Mittleres Nippniedrigwasser", "Mittleres Springniedrigwasser"],
    meanAt: (p, ref) => "Mittlere Höhen in " + (ref ? p.refName : p.name),
    diffFrom: p => "Höhenunterschiede gegenüber " + p.refName,
    timeDiff: "Zeitunterschied",
    timeDiffText: (p, off) => `HW und NW ${off} ${p.refName}`,
    thorNote: "Þorlákshöfn ist ein Bezugsort ohne Anschlussorte in Tafel II.",
    allTitle: "Ganz Island jetzt",
    allCols: ["Ort", "Jetzt", "Nächstes HW", "Nächstes NW"],
    allTime: (t, time) => `Stand: ${I18N.de.longDay(t)}, ${time} Uhr. ↑ steigend, ↓ fallend, ● Bezugsort. Klicken Sie auf einen Ort für Details.`,
    groups: {
      reykjavik: "Südwesten und Westen (bezogen auf Reykjavík)", thorlakshofn: "Süden",
      isafjordur: "Westfjorde (bezogen auf Ísafjörður)", siglufjordur: "Norden (bezogen auf Siglufjörður)", djupivogur: "Osten (bezogen auf Djúpivogur)"
    },
    aboutTitle: "Über die Daten",
    about: (years) => `
      <p>Alle Werte stammen aus den <b>Gezeitentafeln der isländischen Küstenwache</b> (Landhelgisgæsla Íslands) für ${years}.
         Tafel I enthält Zeiten und Höhen von Hoch- und Niedrigwasser für jeden Tag des Jahres an fünf Bezugsorten: Reykjavík, Ísafjörður, Siglufjörður, Djúpivogur und Þorlákshöfn.
         Tafel II enthält die Zeit- und Höhenunterschiede der Anschlussorte. Die Höhen dort werden je nach Tidenhub am Bezugsort zwischen den Spring- und Nippwerten interpoliert.</p>
      <p>Die Kurve folgt einer halben Kosinuswelle zwischen Hoch- und Niedrigwasser, nach derselben Regel wie Tafel III.
         Die Werte für Anschlussorte beruhen auf weniger Beobachtungen und sind ungenauer als Tafel I.</p>
      <p>Die Tafeln gelten für mittleren Luftdruck. Fällt der Luftdruck um 10 hPa, steigt der Wasserstand um etwa 0,1 m, und umgekehrt.
         Auflandiger Wind und tiefer Luftdruck erhöhen den Wasserstand, ablandiger Wind und hoher Luftdruck senken ihn.</p>
      <p>Für Hvammsfjarðarröst gibt Tafel II nur einen Zeitunterschied an, daher werden dort Zeiten ohne Höhen gezeigt.
         In den amtlichen Tafeln fehlt das Hochwasser in Þorlákshöfn um Mitternacht vom 31. Dezember 2026 auf den 1. Januar 2027, da es zwischen die beiden Jahre fällt.</p>
      <p><b>Nicht für die Navigation.</b> Verwenden Sie die amtlichen Tafeln auf <a href="https://www.lhg.is/siglingaoryggi/sjavarfoll/" target="_blank" rel="noopener">lhg.is</a>.</p>`,
    and: "und",
    donate: 'Diese Seite ist kostenlos und werbefrei. Spenden sind willkommen: <a href="https://ko-fi.com/juliusa" target="_blank" rel="noopener">☕ Auf Ko-fi unterstützen</a>',
    contact: '✉ Fragen oder Anregungen? Schreiben Sie an <a href="mailto:app@jaa.is?subject=Sj%C3%A1varf%C3%B6ll">app@jaa.is</a>',
    footer: 'Quelle: Isländische Küstenwache, Abteilung für Hydrographie. Karte: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a>.'
  },

  fr: {
    locale: "fr-FR", decimal: ",", W: "O", at: "",
    siteTitle: "Marées en Islande",
    subtitle: n => `Pleines et basses mers en ${n} lieux, d’après l’annuaire des marées de la Garde côtière islandaise`,
    description: n => `Horaires et annuaire des marées pour ${n} ports d’Islande : pleines et basses mers, hauteur d’eau actuelle, courbes et tableaux mensuels d’après la Garde côtière islandaise.`,
    homeTitle: n => `Marées en Islande – horaires des marées pour ${n} ports`,
    language: "Langue",
    map: "Carte", mapAria: "Carte des ports. Cliquez sur un point pour choisir un lieu.", mapFail: "La carte n’a pas pu être chargée.",
    rising: "montante", falling: "descendante", risingLong: "Marée montante (flot)", fallingLong: "Marée descendante (jusant)", mainDots: "Points plus grands : ports de référence",
    place: "Lieu",
    portTitle: p => "Marées à " + p.name,
    docTitle: p => "Marées à " + p.name + " – Marées en Islande",
    refMain: "Port de référence (table I).",
    offset: min => !min ? "à la même heure qu’à" : dur(min, "h", "min") + (min < 0 ? " plus tôt qu’à" : " plus tard qu’à"),
    refSecondary: (p, off) => `Port secondaire, calculé à partir de ${p.refName} avec la table II : pleines et basses mers ${off} ${p.refName}.`,
    timeOnly: "La table II ne donne ici que des différences d’heure, sans hauteurs.",
    nowLine: (rising, lvl) => ["Maintenant : ", rising ? "marée montante" : "marée descendante", lvl == null ? "" : ` · hauteur d’environ ${lvl} m au-dessus du zéro des cartes`],
    noToday: "Pas de données de marée pour aujourd’hui.",
    gap: "État de la marée inconnu : il manque une pleine mer dans les tables officielles au passage de l’année.", gapShort: "Absente des tables officielles",
    osm: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">les contributeurs d’OpenStreetMap</a>', zoomIn: "Zoom avant", zoomOut: "Zoom arrière",
    nextHigh: "Prochaine pleine mer", nextLow: "Prochaine basse mer",
    today: "Aujourd’hui", tomorrow: "Demain", yesterday: "Hier",
    prevDay: "Jour précédent", nextDay: "Jour suivant", date: "Date", daysGroup: "Nombre de jours",
    days: ["1 jour", "2 jours", "3 jours", "Semaine"],
    chartNote: "Hauteurs en mètres au-dessus du zéro des cartes (proche des basses mers moyennes de vives-eaux). Heures exprimées en heure islandaise (UTC, sans heure d’été).",
    chartHint: "Passez la souris ou le doigt sur la courbe pour lire la hauteur.",
    noTables: "Pas de prédictions de marée pour ces jours.",
    now: "Maintenant",
    chartAria: (p, t0, n) => `Hauteur d’eau à ${p.name} à partir du ${I18N.fr.longDay(t0).toLowerCase()}, ${n} ${n === 1 ? "jour" : "jours"}`,
    hw: "PM", lw: "BM", HW: "Pleine mer", LW: "Basse mer",
    monthTitle: (p, m) => `Tableau mensuel – ${p.name} : ${m}`,
    month: "Mois", prevMonth: "Mois précédent", nextMonth: "Mois suivant", print: "Imprimer",
    dayCol: "Jour", evCol: "Heure · hauteur",
    monthAria: p => `Pleines mers (en gras) et basses mers à ${p.name}, hauteurs en mètres`,
    table2: "Extrait de la table II",
    diffCols: ["PMVE", "PMME", "BMME", "BMVE"],
    diffColsTitle: ["Pleine mer moyenne de vives-eaux", "Pleine mer moyenne de mortes-eaux", "Basse mer moyenne de mortes-eaux", "Basse mer moyenne de vives-eaux"],
    meanAt: (p, ref) => "Hauteurs moyennes à " + (ref ? p.refName : p.name),
    diffFrom: p => "Corrections par rapport à " + p.refName,
    timeDiff: "Différence d’heure",
    timeDiffText: (p, off) => `PM et BM ${off} ${p.refName}`,
    thorNote: "Þorlákshöfn est un port de référence sans port secondaire dans la table II.",
    allTitle: "Toute l’Islande maintenant",
    allCols: ["Lieu", "Maintenant", "Prochaine PM", "Prochaine BM"],
    allTime: (t, time) => `Situation du ${I18N.fr.longDay(t).toLowerCase()} à ${time}. ↑ montante, ↓ descendante, ● port de référence. Cliquez sur un lieu pour le détail.`,
    groups: {
      reykjavik: "Sud-ouest et ouest (rattachés à Reykjavík)", thorlakshofn: "Sud",
      isafjordur: "Fjords de l’Ouest (rattachés à Ísafjörður)", siglufjordur: "Nord (rattachés à Siglufjörður)", djupivogur: "Est (rattachés à Djúpivogur)"
    },
    aboutTitle: "À propos des données",
    about: (years) => `
      <p>Toutes les valeurs proviennent de l’<b>annuaire des marées de la Garde côtière islandaise</b> (Landhelgisgæsla Íslands) pour ${years}.
         La table I donne les heures et hauteurs des pleines et basses mers pour chaque jour de l’année dans cinq ports de référence : Reykjavík, Ísafjörður, Siglufjörður, Djúpivogur et Þorlákshöfn.
         La table II donne les différences d’heure et de hauteur des ports secondaires. Les hauteurs y sont interpolées entre les corrections de vives-eaux et de mortes-eaux selon le marnage au port de référence.</p>
      <p>La courbe suit une demi-cosinusoïde entre pleine et basse mer, selon la même règle que la table III.
         Les prédictions des ports secondaires reposent sur moins d’observations et sont moins précises que la table I.</p>
      <p>Les tables supposent une pression atmosphérique moyenne. Une baisse de 10 hPa élève le niveau de la mer d’environ 0,1 m, et inversement.
         Le vent de mer et une basse pression font monter l’eau ; le vent de terre et une haute pression la font baisser.</p>
      <p>Pour Hvammsfjarðarröst, la table II ne donne qu’une différence d’heure : les heures y sont donc affichées sans hauteurs.
         Il manque dans les tables officielles la pleine mer de Þorlákshöfn vers minuit, dans la nuit du 31 décembre 2026 au 1er janvier 2027, car elle tombe entre les deux années.</p>
      <p><b>Ne pas utiliser pour la navigation.</b> Utilisez les tables officielles sur <a href="https://www.lhg.is/siglingaoryggi/sjavarfoll/" target="_blank" rel="noopener">lhg.is</a>.</p>`,
    and: "et",
    donate: 'Ce site est gratuit et sans publicité. Les dons sont les bienvenus : <a href="https://ko-fi.com/juliusa" target="_blank" rel="noopener">☕ Soutenir sur Ko-fi</a>',
    contact: '✉ Des questions ou des suggestions ? Écrivez à <a href="mailto:app@jaa.is?subject=Sj%C3%A1varf%C3%B6ll">app@jaa.is</a>',
    footer: 'Source : Garde côtière islandaise, service hydrographique. Carte : © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">les contributeurs d’OpenStreetMap</a>.'
  },

  da: {
    locale: "da-DK", decimal: ",", timeSep: ".", W: "V", at: "kl. ",
    siteTitle: "Tidevand ved Island",
    subtitle: n => `Højvande og lavvande på ${n} steder efter den islandske kystvagts tidevandstabeller`,
    description: n => `Tidevandstabeller for ${n} havne i Island: højvande og lavvande, aktuel vandstand, tidevandskurver og månedstabeller efter den islandske kystvagts tabeller.`,
    homeTitle: n => `Tidevand ved Island – tidevandstabeller for ${n} havne`,
    language: "Sprog",
    map: "Kort", mapAria: "Kort over havnene. Klik på en prik for at vælge et sted.", mapFail: "Kortet kunne ikke indlæses.",
    rising: "stigende", falling: "faldende", risingLong: "Stigende (flod)", fallingLong: "Faldende (ebbe)", mainDots: "Større prikker: standardhavne",
    place: "Sted",
    portTitle: p => "Tidevand i " + p.name,
    docTitle: p => "Tidevand i " + p.name + " – Tidevand ved Island",
    refMain: "Standardhavn (tabel I).",
    offset: min => !min ? "på samme tid som i" : dur(min, "t", "min") + (min < 0 ? " tidligere end i" : " senere end i"),
    refSecondary: (p, off) => `Sekundærhavn, beregnet ud fra ${p.refName} med tabel II: højvande og lavvande ${off} ${p.refName}.`,
    timeOnly: "Tabel II giver her kun tidsforskel, ikke højde.",
    nowLine: (rising, lvl) => ["Nu: ", rising ? "stigende (flod)" : "faldende (ebbe)", lvl == null ? "" : ` · vandstand cirka ${lvl} m over kortdatum`],
    noToday: "Ingen tidevandsdata for i dag.",
    gap: "Ukendt tidevandstilstand: et højvande mangler i de officielle tabeller ved årsskiftet.", gapShort: "Mangler i de officielle tabeller",
    osm: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-bidragydere</a>', zoomIn: "Zoom ind", zoomOut: "Zoom ud",
    nextHigh: "Næste højvande", nextLow: "Næste lavvande",
    today: "I dag", tomorrow: "I morgen", yesterday: "I går",
    prevDay: "Forrige dag", nextDay: "Næste dag", date: "Dato", daysGroup: "Antal dage",
    days: ["1 dag", "2 dage", "3 dage", "Uge"],
    chartNote: "Højder i meter over kortdatum (tæt på middellavvande ved springtid). Tiderne er i islandsk tid (UTC, ingen sommertid).",
    chartHint: "Bevæg musen eller fingeren hen over kurven for at aflæse højden.",
    noTables: "Ingen tidevandstabeller for disse dage.",
    now: "Nu",
    chartAria: (p, t0, n) => `Vandstand i ${p.name} fra ${I18N.da.longDay(t0).toLowerCase()}, ${n} ${n === 1 ? "dag" : "dage"}`,
    hw: "HV", lw: "LV", HW: "Højvande", LW: "Lavvande",
    monthTitle: (p, m) => `Månedstabel for ${p.name}: ${m}`,
    month: "Måned", prevMonth: "Forrige måned", nextMonth: "Næste måned", print: "Udskriv",
    dayCol: "Dag", evCol: "Tid · højde",
    monthAria: p => `Højvande (med fed) og lavvande i ${p.name}, højder i meter`,
    table2: "Fra tabel II",
    diffCols: ["Spring HV", "Nip HV", "Nip LV", "Spring LV"],
    diffColsTitle: ["Middelhøjvande ved springtid", "Middelhøjvande ved niptid", "Middellavvande ved niptid", "Middellavvande ved springtid"],
    meanAt: (p, ref) => "Middelhøjder i " + (ref ? p.refName : p.name),
    diffFrom: p => "Højdeforskelle i forhold til " + p.refName,
    timeDiff: "Tidsforskel",
    timeDiffText: (p, off) => `HV og LV ${off} ${p.refName}`,
    thorNote: "Þorlákshöfn er en standardhavn uden sekundærhavne i tabel II.",
    allTitle: "Hele Island nu",
    allCols: ["Sted", "Nu", "Næste HV", "Næste LV"],
    allTime: (t, time) => `Opdateret ${I18N.da.longDay(t).toLowerCase()} kl. ${time}. ↑ stigende, ↓ faldende, ● standardhavn. Klik på et sted for detaljer.`,
    groups: {
      reykjavik: "Sydvest og vest (standardhavn: Reykjavík)", thorlakshofn: "Syd",
      isafjordur: "Vestfjordene (standardhavn: Ísafjörður)", siglufjordur: "Nord (standardhavn: Siglufjörður)", djupivogur: "Øst (standardhavn: Djúpivogur)"
    },
    aboutTitle: "Om data",
    about: (years) => `
      <p>Alle tal stammer fra <b>tidevandstabellerne fra den islandske kystvagt</b> (Landhelgisgæsla Íslands) for ${years}.
         Tabel I giver tid og højde for højvande og lavvande hver dag i året i fem standardhavne: Reykjavík, Ísafjörður, Siglufjörður, Djúpivogur og Þorlákshöfn.
         Tabel II giver tids- og højdeforskelle for sekundærhavne. Højderne dér interpoleres mellem forskellene ved springtid og niptid ud fra tidevandsforskellen i standardhavnen.</p>
      <p>Kurven følger en halv cosinusbølge mellem højvande og lavvande, efter samme regel som tabel III.
         Tallene for sekundærhavne bygger på færre observationer og er mindre nøjagtige end tabel I.</p>
      <p>Tabellerne gælder for normalt lufttryk. Falder lufttrykket 10 hPa, stiger vandstanden cirka 0,1 m, og omvendt.
         Pålandsvind og lavtryk hæver vandstanden; fralandsvind og højtryk sænker den.</p>
      <p>For Hvammsfjarðarröst giver tabel II kun tidsforskel, så dér vises tider uden højder.
         I de officielle tabeller mangler højvandet i Þorlákshöfn omkring midnat natten til 1. januar 2027, fordi det falder mellem de to år.</p>
      <p><b>Må ikke anvendes til navigation.</b> Brug de officielle tabeller på <a href="https://www.lhg.is/siglingaoryggi/sjavarfoll/" target="_blank" rel="noopener">lhg.is</a>.</p>`,
    and: "og",
    donate: 'Siden er gratis og uden reklamer. Bidrag modtages med tak: <a href="https://ko-fi.com/juliusa" target="_blank" rel="noopener">☕ Støt på Ko-fi</a>',
    contact: '✉ Spørgsmål eller forslag? Skriv til <a href="mailto:app@jaa.is?subject=Sj%C3%A1varf%C3%B6ll">app@jaa.is</a>',
    footer: 'Kilde: Den islandske kystvagt, afdelingen for søopmåling og sejladssikkerhed. Kort: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-bidragydere</a>.'
  },

  nb: {
    locale: "nb-NO", decimal: ",", W: "V", at: "kl. ",
    siteTitle: "Tidevann på Island",
    subtitle: n => `Høyvann og lavvann på ${n} steder, fra tidevannstabellene til den islandske kystvakten`,
    description: n => `Tidevannstabeller for ${n} havner på Island: høyvann og lavvann, vannstand nå, tidevannskurver og månedstabeller fra den islandske kystvakten.`,
    homeTitle: n => `Tidevann på Island – tidevannstabeller for ${n} havner`,
    language: "Språk",
    map: "Kart", mapAria: "Kart over havnene. Klikk på en prikk for å velge et sted.", mapFail: "Kartet kunne ikke lastes.",
    rising: "stigende", falling: "synkende", risingLong: "Stigende (flo)", fallingLong: "Synkende (fjære)", mainDots: "Større prikker: standardhavner",
    place: "Sted",
    portTitle: p => "Tidevann i " + p.name,
    docTitle: p => "Tidevann i " + p.name + " – Tidevann på Island",
    refMain: "Standardhavn (tabell I).",
    offset: min => !min ? "samtidig som i" : dur(min, "t", "min") + (min < 0 ? " tidligere enn i" : " senere enn i"),
    refSecondary: (p, off) => `Sekundærhavn, beregnet fra ${p.refName} med tabell II: høyvann og lavvann ${off} ${p.refName}.`,
    timeOnly: "Tabell II gir bare tidsforskjell her, ikke høyde.",
    nowLine: (rising, lvl) => ["Nå: ", rising ? "stigende (flo)" : "synkende (fjære)", lvl == null ? "" : ` · vannstand omtrent ${lvl} m over sjøkartnull`],
    noToday: "Ingen tidevannsdata for i dag.",
    gap: "Ukjent tidevannstilstand: et høyvann mangler i de offisielle tabellene ved årsskiftet.", gapShort: "Mangler i de offisielle tabellene",
    osm: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-bidragsytere</a>', zoomIn: "Zoom inn", zoomOut: "Zoom ut",
    nextHigh: "Neste høyvann", nextLow: "Neste lavvann",
    today: "I dag", tomorrow: "I morgen", yesterday: "I går",
    prevDay: "Forrige dag", nextDay: "Neste dag", date: "Dato", daysGroup: "Antall dager",
    days: ["1 dag", "2 dager", "3 dager", "Uke"],
    chartNote: "Høyder i meter over sjøkartnull (nær middel springlavvann). Tidene er islandsk tid: UTC, ingen sommertid.",
    chartHint: "Beveg musen eller fingeren over kurven for å lese høyden.",
    noTables: "Ingen tidevannstabeller for disse dagene.",
    now: "Nå",
    chartAria: (p, t0, n) => `Vannstand i ${p.name} fra ${I18N.nb.longDay(t0).toLowerCase()}, ${n} ${n === 1 ? "dag" : "dager"}`,
    hw: "HV", lw: "LV", HW: "Høyvann", LW: "Lavvann",
    monthTitle: (p, m) => `Månedstabell for ${p.name}: ${m}`,
    month: "Måned", prevMonth: "Forrige måned", nextMonth: "Neste måned", print: "Skriv ut",
    dayCol: "Dag", evCol: "Tid · høyde",
    monthAria: p => `Høyvann (uthevet) og lavvann i ${p.name}, høyder i meter`,
    table2: "Fra tabell II",
    diffCols: ["Spring HV", "Nipp HV", "Nipp LV", "Spring LV"],
    diffColsTitle: ["Middel springhøyvann", "Middel nipphøyvann", "Middel nipplavvann", "Middel springlavvann"],
    meanAt: (p, ref) => "Middelhøyder i " + (ref ? p.refName : p.name),
    diffFrom: p => "Høydeforskjell fra " + p.refName,
    timeDiff: "Tidsforskjell",
    timeDiffText: (p, off) => `HV og LV ${off} ${p.refName}`,
    thorNote: "Þorlákshöfn er en standardhavn uten sekundærhavner i tabell II.",
    allTitle: "Hele Island nå",
    allCols: ["Sted", "Nå", "Neste HV", "Neste LV"],
    allTime: (t, time) => `Status ${I18N.nb.longDay(t).toLowerCase()} kl. ${time}. ↑ stigende, ↓ synkende, ● standardhavn. Klikk på et sted for detaljer.`,
    groups: {
      reykjavik: "Sørvest og vest (standardhavn: Reykjavík)", thorlakshofn: "Sør",
      isafjordur: "Vestfjordene (standardhavn: Ísafjörður)", siglufjordur: "Nord (standardhavn: Siglufjörður)", djupivogur: "Øst (standardhavn: Djúpivogur)"
    },
    aboutTitle: "Om dataene",
    about: (years) => `
      <p>Alle tall kommer fra <b>tidevannstabellene til den islandske kystvakten</b> (Landhelgisgæsla Íslands) for ${years}.
         Tabell I gir tid og høyde for høyvann og lavvann hver dag i året i fem standardhavner: Reykjavík, Ísafjörður, Siglufjörður, Djúpivogur og Þorlákshöfn.
         Tabell II gir tids- og høydeforskjell for sekundærhavner. Høyden der interpoleres mellom spring- og nippforskjellen etter tidevannsforskjellen i standardhavnen.</p>
      <p>Kurven følger en halv cosinusbølge mellom høyvann og lavvann, etter samme regel som tabell III.
         Tallene for sekundærhavner bygger på færre observasjoner og er mindre nøyaktige enn tabell I.</p>
      <p>Tabellene gjelder for normalt lufttrykk. Faller lufttrykket 10 hPa, stiger vannstanden omtrent 0,1 m, og omvendt.
         Pålandsvind og lavtrykk hever vannstanden; fralandsvind og høytrykk senker den.</p>
      <p>For Hvammsfjarðarröst gir tabell II bare tidsforskjell, så der vises tider uten høyder.
         I de offisielle tabellene mangler høyvannet i Þorlákshöfn rundt midnatt natt til 1. januar 2027, fordi det faller mellom de to årene.</p>
      <p><b>Ikke til navigasjon.</b> Bruk de offisielle tabellene på <a href="https://www.lhg.is/siglingaoryggi/sjavarfoll/" target="_blank" rel="noopener">lhg.is</a>.</p>`,
    and: "og",
    donate: 'Nettstedet er gratis og reklamefritt. Bidrag mottas med takk: <a href="https://ko-fi.com/juliusa" target="_blank" rel="noopener">☕ Støtt på Ko-fi</a>',
    contact: '✉ Spørsmål eller forslag? Send e-post til <a href="mailto:app@jaa.is?subject=Sj%C3%A1varf%C3%B6ll">app@jaa.is</a>',
    footer: 'Kilde: Den islandske kystvakten, sjømålingsavdelingen. Kart: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-bidragsytere</a>.'
  }
};

// Date helpers for the languages that use the browser's own names (all but Icelandic).
for (const [code, T] of Object.entries(I18N)) {
  if (T.longDay) continue;
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const f = o => new Intl.DateTimeFormat(T.locale, { timeZone: "UTC", ...o });
  const fLong = f({ weekday: "long", day: "numeric", month: "long" });
  const fShort = f({ weekday: "short", day: "numeric" });
  const fWd = f({ weekday: "short" });
  const fMonth = f({ month: "long", year: "numeric" });
  T.longDay = t => cap(fLong.format(t));
  T.shortDay = t => cap(fShort.format(t));
  T.wd = t => cap(fWd.format(t));
  T.monthYear = t => fMonth.format(t);
}
