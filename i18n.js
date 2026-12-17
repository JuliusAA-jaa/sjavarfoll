"use strict";
// Texts for every language. Place names stay in Icelandic. Icelandic uses the inflected forms (p.on, p.refOn ...),
// the other languages use the plain name (p.name, p.refName).
// Nautical terms follow what sailors see in their own tide tables and pilot books.

const LANGS = [
  ["is", "Íslenska"], ["en", "English"], ["de", "Deutsch"], ["fr", "Français"], ["da", "Dansk"], ["nb", "Norsk"], ["fo", "Føroyskt"]
];

const IS_WEEKDAYS = ["Sunnudagur", "Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur"];
const IS_WD_SHORT = ["Sun", "Mán", "Þri", "Mið", "Fim", "Fös", "Lau"];
const IS_WD_ACC = ["sunnudaginn", "mánudaginn", "þriðjudaginn", "miðvikudaginn", "fimmtudaginn", "föstudaginn", "laugardaginn"];
const IS_WD_DAT = ["sunnudeginum", "mánudeginum", "þriðjudeginum", "miðvikudeginum", "fimmtudeginum", "föstudeginum", "laugardeginum"];
const IS_MONTHS = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];
// Faroese names (browsers do not all have Faroese date formats).
const FO_WEEKDAYS = ["sunnudagur", "mánadagur", "týsdagur", "mikudagur", "hósdagur", "fríggjadagur", "leygardagur"];
const FO_WD_SHORT = ["sun", "mán", "týs", "mik", "hós", "frí", "ley"];
const FO_MONTHS = ["januar", "februar", "mars", "apríl", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"];
const cap1 = s => s[0].toUpperCase() + s.slice(1);

// Duration "1 h 15 min" in each language.
const dur = (min, h, m) => { const a = Math.abs(min), H = Math.floor(a / 60), M = a % 60; return [H ? H + " " + h : "", M ? M + " " + m : ""].filter(Boolean).join(" "); };

const I18N = {
  is: {
    locale: "is-IS", decimal: ",", W: "V", at: "kl. ",
    longDay: t => { const d = new Date(t); return IS_WEEKDAYS[d.getUTCDay()] + " " + d.getUTCDate() + ". " + IS_MONTHS[d.getUTCMonth()]; },
    shortDay: t => { const d = new Date(t); return IS_WD_SHORT[d.getUTCDay()] + " " + d.getUTCDate() + "."; },
    wd: t => IS_WD_SHORT[new Date(t).getUTCDay()],
    monthYear: t => { const d = new Date(t); return IS_MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear(); },
    fullDate: t => { const d = new Date(t); return d.getUTCDate() + ". " + IS_MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear(); },
    siteTitle: "Sjávarföll við Ísland",
    subtitle: (n, c) => c === "is" ? `Flóð og fjara á ${n} stöðum samkvæmt sjávarfallatöflum Landhelgisgæslunnar` : `Flóð og fjara á ${n} stöðum samkvæmt sjávarfallatöflum DMI, dönsku veðurstofunnar`,
    description: (n, c) => c === "is" ? `Flóðatöflur fyrir ${n} hafnir við Ísland: flóð og fjara, sjávarhæð núna, línurit og mánaðartöflur samkvæmt sjávarfallatöflum Landhelgisgæslunnar.` : `Flóðatöflur fyrir ${n} staði ${c === "fo" ? "í Færeyjum" : "á Grænlandi"}: flóð og fjara, sjávarhæð núna, línurit og mánaðartöflur samkvæmt sjávarfallatöflum DMI.`,
    homeTitle: (n, c) => `${I18N.is.titles[c]} – flóðatöflur fyrir ${n} ${c === "is" ? "hafnir" : "staði"}`,
    language: "Tungumál",
    map: "Kort", mapAria: "Kort af stöðum. Ýttu eða smelltu á punkt, eða veldu stað úr listanum.", mapFail: "Kortið náði ekki að hlaðast.",
    rising: "aðfall", falling: "útfall", risingLong: "Aðfall (hækkandi)", fallingLong: "Útfall (lækkandi)", mainDots: "Stærri punktar: aðalhafnir",
    place: "Staður",
    portTitle: p => "Flóð og fjara " + p.on,
    docTitle: p => "Sjávarföll " + p.on + (p.c === "is" ? "" : " – " + I18N.is.titles[p.c]),
    refMain: "Aðalhöfn: tímar og hæðir beint úr sjávarfallatöflunum (tafla I).",
    offset: min => !min ? "á sama tíma og" : dur(min, "klst.", "mín.") + (min < 0 ? " fyrr en" : " síðar en"),
    refSecondary: (p, off) => `Reiknað frá ${p.refFrom} með töflu II: flóð og fjara ${off} ${p.refOn}.`,
    timeOnly: "Tafla II gefur aðeins tímamun hér, ekki hæð.",
    nowLine: (rising, lvl) => ["Núna: ", rising ? "aðfall" : "útfall", lvl == null ? "" : ` · sjávarhæð um ${lvl} m og ${rising ? "hækkandi" : "lækkandi"}`],
    noToday: "Engin spá til fyrir daginn í dag.",
    gap: "Staðan er óviss: flóð vantar í töflur LHG um áramótin.", gapShort: "Vantar í töflur LHG",
    osm: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">þátttakendur í OpenStreetMap</a>', zoomIn: "Þysja inn", zoomOut: "Þysja út",
    savedYes: l => `Vistað á þessu tæki: ${l}.`, savedNot: n => `${n}: opnaðu einu sinni með netsambandi til að vista.`, savedNone: "Ekkert er vistað á þessu tæki enn. Opnaðu vefinn einu sinni með netsambandi.", retry: "Reyna aftur", loadFailOffline: n => `${n}: töflurnar eru ekki á þessu tæki og ekkert netsamband er. Tengstu netinu og reyndu aftur.`, useList: "Veldu stað úr listanum hér fyrir neðan.", caveat: "Aðeins sjávarföll: vindur og loftþrýstingur geta hækkað eða lækkað sjávarborðið. Ekki ætlað til siglinga.", evHead: "Flóð ▲ og fjara ▼: tími og hæð (m)", find: "Leita að stað", favs: "Mínir staðir", favLabel: "Geyma í mínum stöðum",
    mapTwoFingers: "Notaðu tvo fingur til að færa kortið", showTides: "Sýna sjávarföll",
    installTip: "Settu sjávarföllin á heimaskjáinn: ýttu á <b>Deila</b>-hnappinn og veldu „Add to Home Screen“ (Bæta á heimaskjá). Þá virka töflurnar líka án netsambands.", close: "Loka",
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
    table2: "Meðalhæðir og mismunur (tafla II)",
    diffCols: ["Stórstr.-flóð", "Smástr.-flóð", "Smástr.-fjara", "Stórstr.-fjara"],
    diffColsTitle: ["Meðalstórstraumsflóð", "Meðalsmástraumsflóð", "Meðalsmástraumsfjara", "Meðalstórstraumsfjara"],
    meanAt: (p, ref) => "Meðalhæð " + (ref ? p.refOn : p.on),
    diffFrom: p => "Hæðarmunur frá " + p.refFrom,
    timeDiff: "Tímamunur",
    timeDiffText: (p, off) => `Flóð og fjara ${off} ${p.refOn}`,
    thorNote: "Þorlákshöfn er aðalhöfn án aukahafna í töflu II.",
    allTitle: "Allt landið núna",
    allCols: ["Staður", "Núna", "Næsta flóð", "Næsta fjara"],
    allTime: (t, time, z = "", main = true) => { const d = new Date(t); return `Staðan ${IS_WD_ACC[d.getUTCDay()]} ${d.getUTCDate()}. ${IS_MONTHS[d.getUTCMonth()]} kl. ${time}${z}. ↑ aðfall, ↓ útfall${main ? ", ● aðalhöfn" : ""}. Smelltu á stað til að sjá nánar.`; },
    groups: {
      reykjavik: "Suðvesturland og Vesturland (miðað við Reykjavík)", thorlakshofn: "Suðurland",
      isafjordur: "Vestfirðir (miðað við Ísafjörð)", siglufjordur: "Norðurland (miðað við Siglufjörð)", djupivogur: "Austurland (miðað við Djúpavog)",
      "fo": "Færeyjar", "gl-s": "Vestur-Grænland sunnan 65°N", "gl-m": "Vestur-Grænland frá 65°N að Diskóflóa", "gl-n": "Diskóflói og norður úr", "gl-e": "Austur-Grænland"
    },
    aboutTitle: "Um gögnin",
    offlineTitle: "Án netsambands",
    installBtn: "Setja upp sem app",
    offlineHtml: "<p>Opnaðu vefinn einu sinni með netsambandi; þá geymir tækið töflurnar fyrir Ísland og Færeyjar. Grænland geymist þegar þú hefur opnað það einu sinni. Settu vefinn líka upp sem app: þá er hann alltaf við höndina og helst vistaður (Safari á iPhone getur annars eytt geymdum gögnum eftir nokkrar vikur).</p><div class=\"steps\"><div class=\"os\" data-os=\"ios\"><h3>iPhone og iPad (Safari)</h3><ol><li>Opnaðu <b>sjavarfoll.jaa.is</b> og bíddu þar til síðan hefur hlaðist.</li><li>Ýttu á <b>Deila</b>-hnappinn (ferningur með ör upp).</li><li>Veldu „Add to Home Screen“ og svo „Add“.</li></ol><p>Prófaðu: kveiktu á flugstillingu og opnaðu áttavitatáknið á heimaskjánum. Töflurnar virka og kortið sýnir einfalda strandlínu.</p></div><div class=\"os\" data-os=\"android\"><h3>Android (Chrome)</h3><ol><li>Opnaðu <b>sjavarfoll.jaa.is</b> og bíddu þar til síðan hefur hlaðist.</li><li>Ýttu á <b>⋮</b> efst til hægri.</li><li>Veldu „Setja upp forrit“ eða „Bæta á heimaskjá“ (heitin fara eftir tungumáli símans; á ensku „Install app“ eða „Add to Home screen“).</li></ol><p>Prófaðu: kveiktu á flugstillingu og opnaðu áttavitatáknið á heimaskjánum. Töflurnar virka og kortið sýnir einfalda strandlínu.</p></div><div class=\"os\" data-os=\"pc\"><h3>Tölva (Chrome, Edge eða Safari)</h3><ol><li>Opnaðu <b>sjavarfoll.jaa.is</b> og bíddu þar til síðan hefur hlaðist.</li><li>Chrome og Edge: smelltu á uppsetningartáknið hægra megin í vistfangastikunni, eða á „Setja upp sem app“ hér fyrir ofan.</li><li>Safari á Mac: veldu File › „Add to Dock“.</li></ol><p>Prófaðu: aftengdu netið og opnaðu appið eða síðuna aftur. Töflurnar virka og kortið sýnir einfalda strandlínu.</p></div></div>", otherDevices: "Sjá leiðbeiningar fyrir önnur tæki",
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
    donate: 'Vefurinn er ókeypis og án auglýsinga. Framlög eru vel þegin: <a class="kofi" href="https://ko-fi.com/juliusa" target="_blank" rel="noopener"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2v2M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/></svg>Styrkja á Ko-fi</a>',
    contact: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg><span>Spurningar eða ábendingar? Sendu póst á <a href="mailto:app@jaa.is?subject=Sj%C3%A1varf%C3%B6ll">app@jaa.is</a></span>',
    titles: { is: "Sjávarföll við Ísland", fo: "Sjávarföll við Færeyjar", gl: "Sjávarföll við Grænland" },
    countries: { is: "Ísland", fo: "Færeyjar", gl: "Grænland" }, countryNav: "Land",
    allTitles: { is: "Allt landið núna", fo: "Allar Færeyjar núna", gl: "Allt Grænland núna" },
    loading: "Sæki gögn…", loadFail: "Ekki tókst að sækja gögnin. Reyndu aftur.",
    refDmi: (p, zone, ser) => `Spá DMI. Tímar eru staðartími (${zone}).` + (ser ? ` Byggt á ${ser[2]} daga mælingum ${ser[0] === ser[1] ? "árið " + ser[0] : ser[0] + "–" + ser[1]}.` : ""),
    chartNoteDmi: zone => `Sjávarhæð í metrum yfir lægstu stjarnfræðilegu fjöru (LAT), sem er 0 sjókorta. Tímar eru staðartími (${zone}).`,
    levelsTitle: "Viðmiðunarhæðir", lvCol: "Hæð yfir LAT",
    lvNames: { HAT: "Hæsta stjarnfræðilega flóð (HAT)", MHWS: "Meðalstórstraumsflóð", MHW: "Meðalflóð", MSL: "Meðalsjávarborð", MLW: "Meðalfjara", MLWS: "Meðalstórstraumsfjara", LAT: "Lægsta stjarnfræðilega fjara (LAT)" },
    aboutDmi: (c, years, date) => `
      <p>Allar tölur fyrir ${c === "fo" ? "Færeyjar" : "Grænland"} koma úr <b>sjávarfallatöflum DMI</b> (Danmarks Meteorologiske Institut) fyrir ${years}, sóttum ${date}.
         DMI reiknar þær út frá sjávarfallastuðlum sem byggja á mældri sjávarhæð.${c === "gl" ? " Sumar grænlenskar stöðvar byggja aðeins á fárra mánaða mælingum; við hvern stað kemur fram á hve mörgum dögum spáin byggir." : ""}</p>
      <p>Flóð og fjara í töflunum eru þau sem DMI gefur upp. Línuritið fylgir tíu mínútna spá DMI.
         Í smástreymi telur DMI aðeins með hæðir og lægðir þar sem munurinn er að minnsta kosti jafn stór og helsti sólarliðurinn (S2), svo línuritið getur risið og hnigið lítillega milli flóðs og fjöru í töflunni.
         Þar sem tafla eins árs mætir þeirri næstu vantar í töflur DMI flóðið eða fjöruna sem fellur á áramótin; það er tekið úr tíu mínútna spánni.</p>
      <p>Hæð er í metrum yfir lægstu stjarnfræðilegu fjöru (LAT), sem er 0 sjókorta. Tímar eru staðartími með sumartíma.
         DMI gefur ${c === "fo" ? "Færeyjar upp í UTC" : "Grænland upp í UTC−2"} og hér er því breytt í staðartíma.${c === "gl" ? " Á Grænlandi er það Nuuk-tími, nema í Danmarkshavn (UTC) og Pituffik (UTC−4, á sumrin UTC−3)." : ""}</p>
      <p>Töflurnar sýna aðeins stjarnfræðileg sjávarföll. Vindur, loftþrýstingur og straumar geta breytt sjávarhæð verulega.</p>
      <p><b>Ekki ætlað til siglinga.</b> Notið opinberu töflurnar á <a href="https://www.dmi.dk/hav-og-is/temaforside-tidevand/tidevandstabeller" target="_blank" rel="noopener">dmi.dk</a>.
         Heimild: DMI. Byggt á gögnum frá DMI sem unnið hefur verið úr. Leyfi: <a href="https://creativecommons.org/licenses/by/4.0/deed.is" target="_blank" rel="noopener">CC BY 4.0</a>.</p>`,
    footerDmi: date => `Heimild fyrir Færeyjar og Grænland: DMI (Danmarks Meteorologiske Institut), sjávarfallatöflur sóttar ${date}. Byggt á gögnum frá DMI sem unnið hefur verið úr. Leyfi: <a href="https://creativecommons.org/licenses/by/4.0/deed.is" target="_blank" rel="noopener">CC BY 4.0</a>.`,
    footer: 'Heimild fyrir Ísland: Landhelgisgæsla Íslands, Sjómælinga- og siglingaöryggisdeild. Kort: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">þátttakendur í OpenStreetMap</a>.'
  },

  en: {
    locale: "en-GB", decimal: ".", W: "W", at: "",
    siteTitle: "Tides of Iceland",
    subtitle: (n, c) => c === "is" ? `High and low water at ${n} places, from the Icelandic Coast Guard tide tables` : `High and low water at ${n} places, from the tide tables of DMI (Danish Meteorological Institute)`,
    description: (n, c) => c === "is" ? `Tide times and tide tables for ${n} harbours around Iceland: high and low water, current water level, tide curves and monthly tables from the Icelandic Coast Guard.` : `Tide times and tide tables for ${n} places in ${c === "fo" ? "the Faroe Islands" : "Greenland"}: high and low water, current water level, tide curves and monthly tables from DMI.`,
    homeTitle: (n, c) => `${I18N.en.titles[c]} – tide times and tide tables for ${n} ${c === "is" ? "harbours" : "places"}`,
    language: "Language",
    map: "Map", mapAria: "Map of the places. Tap or click a dot, or choose a place from the list.", mapFail: "The map could not be loaded.",
    rising: "rising", falling: "falling", risingLong: "Rising (flood)", fallingLong: "Falling (ebb)", mainDots: "Larger dots: standard ports",
    place: "Place",
    portTitle: p => "Tides at " + p.name,
    docTitle: p => "Tides at " + p.name + " – " + I18N.en.titles[p.c],
    refMain: "Standard port: times and heights straight from the tide tables (Table I).",
    offset: min => !min ? "at the same time as at" : dur(min, "h", "min") + (min < 0 ? " earlier than at" : " later than at"),
    refSecondary: (p, off) => `Secondary port, computed from ${p.refName} with Table II: high and low water ${off} ${p.refName}.`,
    timeOnly: "Table II gives only time differences here, no heights.",
    nowLine: (rising, lvl) => ["Now: ", rising ? "rising (flood)" : "falling (ebb)", lvl == null ? "" : ` · height about ${lvl} m above chart datum`],
    noToday: "No tide data for today.",
    gap: "Tide state unknown: a high water is missing from the official tables at the turn of the year.", gapShort: "Missing from the official tables",
    osm: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>', zoomIn: "Zoom in", zoomOut: "Zoom out",
    savedYes: l => `Saved on this device: ${l}.`, savedNot: n => `${n}: open it once with a connection to save it.`, savedNone: "Nothing is saved on this device yet. Open the site once with a connection.", retry: "Try again", loadFailOffline: n => `${n}: the tables are not on this device and there is no connection. Connect and try again.`, useList: "Choose a place from the list below.", caveat: "Tide only: wind and air pressure can raise or lower the sea level. Not for navigation.", evHead: "High ▲ and low ▼ water: time and height (m)", find: "Find a place", favs: "My places", favLabel: "Keep in my places",
    mapTwoFingers: "Use two fingers to move the map", showTides: "Show tides",
    installTip: "Put the tides on your Home Screen: tap the <b>Share</b> button and choose “Add to Home Screen”. The tables then work without a connection too.", close: "Close",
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
    table2: "Mean levels and differences (Table II)",
    diffCols: ["MHWS", "MHWN", "MLWN", "MLWS"],
    diffColsTitle: ["Mean high water springs", "Mean high water neaps", "Mean low water neaps", "Mean low water springs"],
    meanAt: (p, ref) => "Mean heights at " + (ref ? p.refName : p.name),
    diffFrom: p => "Height differences from " + p.refName,
    timeDiff: "Time difference",
    timeDiffText: (p, off) => `HW and LW ${off} ${p.refName}`,
    thorNote: "Þorlákshöfn is a standard port with no secondary ports in Table II.",
    allTitle: "All of Iceland now",
    allCols: ["Place", "Now", "Next HW", "Next LW"],
    allTime: (t, time, z = "", main = true) => `As of ${I18N.en.longDay(t)}, ${time}${z}. ↑ rising, ↓ falling${main ? ", ● standard port" : ""}. Click a place for details.`,
    groups: {
      reykjavik: "South-west and west (standard port: Reykjavík)", thorlakshofn: "South",
      isafjordur: "Westfjords (standard port: Ísafjörður)", siglufjordur: "North (standard port: Siglufjörður)", djupivogur: "East (standard port: Djúpivogur)",
      "fo": "Faroe Islands", "gl-s": "West Greenland south of 65° N", "gl-m": "West Greenland from 65° N to Disko Bay", "gl-n": "Disko Bay and further north", "gl-e": "East Greenland"
    },
    aboutTitle: "About the data",
    offlineTitle: "Use it offline",
    installBtn: "Install as app",
    offlineHtml: "<p>Open the site once with a connection and your device saves the tables for Iceland and the Faroe Islands. Greenland is saved once you have opened it. Also install the site as an app: it is always at hand and stays saved (otherwise Safari on iPhone may delete stored data after a few weeks).</p><div class=\"steps\"><div class=\"os\" data-os=\"ios\"><h3>iPhone and iPad (Safari)</h3><ol><li>Open <b>sjavarfoll.jaa.is</b> and wait until the page has loaded.</li><li>Tap the <b>Share</b> button (a square with an arrow pointing up).</li><li>Choose “Add to Home Screen”, then “Add”.</li></ol><p>Try it: turn on airplane mode and open the compass icon on your Home Screen. The tables work, and the map shows a simple coastline.</p></div><div class=\"os\" data-os=\"android\"><h3>Android (Chrome)</h3><ol><li>Open <b>sjavarfoll.jaa.is</b> and wait until the page has loaded.</li><li>Tap <b>⋮</b> at the top right.</li><li>Choose “Install app” or “Add to Home screen”.</li></ol><p>Try it: turn on airplane mode and open the compass icon on your Home Screen. The tables work, and the map shows a simple coastline.</p></div><div class=\"os\" data-os=\"pc\"><h3>Computer (Chrome, Edge or Safari)</h3><ol><li>Open <b>sjavarfoll.jaa.is</b> and wait until the page has loaded.</li><li>Chrome and Edge: click the install icon at the right of the address bar, or “Install as app” above.</li><li>Safari on Mac: choose File › “Add to Dock”.</li></ol><p>Try it: disconnect from the internet and open the app or the page again. The tables work, and the map shows a simple coastline.</p></div></div>", otherDevices: "Show steps for other devices",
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
    donate: 'This site is free and ad-free. Donations are welcome: <a class="kofi" href="https://ko-fi.com/juliusa" target="_blank" rel="noopener"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2v2M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/></svg>Support on Ko-fi</a>',
    contact: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg><span>Questions or suggestions? Email <a href="mailto:app@jaa.is?subject=Sj%C3%A1varf%C3%B6ll">app@jaa.is</a></span>',
    titles: { is: "Tides of Iceland", fo: "Tides of the Faroe Islands", gl: "Tides of Greenland" },
    countries: { is: "Iceland", fo: "Faroe Islands", gl: "Greenland" }, countryNav: "Country",
    allTitles: { is: "All of Iceland now", fo: "All of the Faroe Islands now", gl: "All of Greenland now" },
    loading: "Loading data…", loadFail: "The data could not be loaded. Please try again.",
    refDmi: (p, zone, ser) => `DMI tide station. Times are local time (${zone}).` + (ser ? ` Predictions based on ${ser[2]} days of measurements (${ser[0] === ser[1] ? ser[0] : ser[0] + "–" + ser[1]}).` : ""),
    chartNoteDmi: zone => `Heights in metres above lowest astronomical tide (LAT), the chart datum. Times are local time (${zone}).`,
    levelsTitle: "Reference levels", lvCol: "Height above LAT",
    lvNames: { HAT: "Highest astronomical tide (HAT)", MHWS: "Mean high water springs", MHW: "Mean high water", MSL: "Mean sea level", MLW: "Mean low water", MLWS: "Mean low water springs", LAT: "Lowest astronomical tide (LAT)" },
    aboutDmi: (c, years, date) => `
      <p>All figures for ${c === "fo" ? "the Faroe Islands" : "Greenland"} come from the <b>tide tables of DMI</b> (Danish Meteorological Institute) for ${years}, fetched ${date}.
         DMI computes them from harmonic constituents based on measured water levels.${c === "gl" ? " Some stations in Greenland rest on only a few months of measurements; each place shows how many days its predictions are based on." : ""}</p>
      <p>The high and low waters listed are DMI's. The curve follows DMI's 10-minute prediction.
         Around neap tide DMI lists only turning points with a range at least as large as the main solar constituent (S2), so the curve can rise and fall a little between listed high and low waters.
         Where one year's table meets the next, DMI's tables leave out the turning point that falls on the turn of the year; it is taken from the 10-minute prediction.</p>
      <p>Heights are in metres above lowest astronomical tide (LAT), which is chart datum. Times are local time, with summer time.
         DMI gives ${c === "fo" ? "the Faroe Islands in UTC" : "Greenland in UTC−2"}; here the times are converted to local time.${c === "gl" ? " In Greenland that is Nuuk time, except at Danmarkshavn (UTC) and Pituffik (UTC−4, summer UTC−3)." : ""}</p>
      <p>The tables give the astronomical tide only. Wind, air pressure and currents can change the water level considerably.</p>
      <p><b>Not for navigation.</b> Use DMI's official tables at <a href="https://www.dmi.dk/hav-og-is/temaforside-tidevand/tidevandstabeller" target="_blank" rel="noopener">dmi.dk</a>.
         Source: DMI. Based on data from DMI, subsequently processed. Licence: <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.</p>`,
    footerDmi: date => `Source for the Faroe Islands and Greenland: DMI (Danish Meteorological Institute), tide tables fetched ${date}. Based on data from DMI, subsequently processed. Licence: <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.`,
    footer: 'Source for Iceland: Icelandic Coast Guard, Hydrographic Department. Map: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>.'
  },

  de: {
    locale: "de-DE", decimal: ",", W: "W", at: "",
    siteTitle: "Gezeiten in Island",
    subtitle: (n, c) => c === "is" ? `Hoch- und Niedrigwasser an ${n} Orten nach den Gezeitentafeln der isländischen Küstenwache` : `Hoch- und Niedrigwasser an ${n} Orten nach den Gezeitentafeln des DMI (Dänisches Meteorologisches Institut)`,
    description: (n, c) => c === "is" ? `Gezeitentabellen für ${n} Häfen in Island: Hoch- und Niedrigwasser, aktueller Wasserstand, Gezeitenkurven und Monatstabellen nach der isländischen Küstenwache.` : `Gezeitentabellen für ${n} Orte ${c === "fo" ? "auf den Färöern" : "in Grönland"}: Hoch- und Niedrigwasser, aktueller Wasserstand, Gezeitenkurven und Monatstabellen nach dem DMI.`,
    homeTitle: (n, c) => `${I18N.de.titles[c]} – Gezeitentabellen für ${n} ${c === "is" ? "Häfen" : "Orte"}`,
    language: "Sprache",
    map: "Karte", mapAria: "Karte der Orte. Tippen oder klicken Sie auf einen Punkt, oder wählen Sie einen Ort aus der Liste.", mapFail: "Die Karte konnte nicht geladen werden.",
    rising: "steigend", falling: "fallend", risingLong: "Steigend (Flut)", fallingLong: "Fallend (Ebbe)", mainDots: "Größere Punkte: Bezugsorte",
    place: "Ort",
    portTitle: p => "Gezeiten in " + p.name,
    docTitle: p => "Gezeiten in " + p.name + " – " + I18N.de.titles[p.c],
    refMain: "Bezugsort: Zeiten und Höhen direkt aus den Gezeitentafeln (Tafel I).",
    offset: min => !min ? "zur selben Zeit wie in" : dur(min, "Std.", "Min.") + (min < 0 ? " früher als in" : " später als in"),
    refSecondary: (p, off) => `Anschlussort zu ${p.refName}, berechnet mit Tafel II: Hoch- und Niedrigwasser ${off} ${p.refName}.`,
    timeOnly: "Tafel II gibt hier nur Zeitunterschiede an, keine Höhen.",
    nowLine: (rising, lvl) => ["Jetzt: ", rising ? "steigend (Flut)" : "fallend (Ebbe)", lvl == null ? "" : ` · Wasserstand etwa ${lvl} m über Seekartennull`],
    noToday: "Keine Gezeitendaten für heute.",
    gap: "Gezeitenstand unbekannt: In den amtlichen Tafeln fehlt zum Jahreswechsel ein Hochwasser.", gapShort: "Fehlt in den amtlichen Tafeln",
    osm: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a>', zoomIn: "Vergrößern", zoomOut: "Verkleinern",
    savedYes: l => `Auf diesem Gerät gespeichert: ${l}.`, savedNot: n => `${n}: einmal mit Internetverbindung öffnen, um es zu speichern.`, savedNone: "Auf diesem Gerät ist noch nichts gespeichert. Öffnen Sie die Seite einmal mit Internetverbindung.", retry: "Erneut versuchen", loadFailOffline: n => `${n}: Die Tabellen sind nicht auf diesem Gerät, und es besteht keine Verbindung. Verbinden Sie sich und versuchen Sie es erneut.`, useList: "Wählen Sie einen Ort aus der Liste unten.", caveat: "Nur Gezeiten: Wind und Luftdruck können den Wasserstand heben oder senken. Nicht für die Navigation.", evHead: "Hochwasser ▲ und Niedrigwasser ▼: Zeit und Höhe (m)", find: "Ort suchen", favs: "Meine Orte", favLabel: "In meinen Orten behalten",
    mapTwoFingers: "Karte mit zwei Fingern verschieben", showTides: "Gezeiten anzeigen",
    installTip: "Gezeiten auf den Home-Bildschirm: Tippen Sie auf <b>Teilen</b> und wählen Sie „Zum Home-Bildschirm“. Dann funktionieren die Tabellen auch ohne Internet.", close: "Schließen",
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
    table2: "Mittlere Wasserstände und Unterschiede (Tafel II)",
    diffCols: ["MSpHW", "MNpHW", "MNpNW", "MSpNW"],
    diffColsTitle: ["Mittleres Springhochwasser", "Mittleres Nipphochwasser", "Mittleres Nippniedrigwasser", "Mittleres Springniedrigwasser"],
    meanAt: (p, ref) => "Mittlere Höhen in " + (ref ? p.refName : p.name),
    diffFrom: p => "Höhenunterschiede gegenüber " + p.refName,
    timeDiff: "Zeitunterschied",
    timeDiffText: (p, off) => `HW und NW ${off} ${p.refName}`,
    thorNote: "Þorlákshöfn ist ein Bezugsort ohne Anschlussorte in Tafel II.",
    allTitle: "Ganz Island jetzt",
    allCols: ["Ort", "Jetzt", "Nächstes HW", "Nächstes NW"],
    allTime: (t, time, z = "", main = true) => `Stand: ${I18N.de.longDay(t)}, ${time} Uhr${z}. ↑ steigend, ↓ fallend${main ? ", ● Bezugsort" : ""}. Klicken Sie auf einen Ort für Details.`,
    groups: {
      reykjavik: "Südwesten und Westen (bezogen auf Reykjavík)", thorlakshofn: "Süden",
      isafjordur: "Westfjorde (bezogen auf Ísafjörður)", siglufjordur: "Norden (bezogen auf Siglufjörður)", djupivogur: "Osten (bezogen auf Djúpivogur)",
      "fo": "Färöer", "gl-s": "Westgrönland südlich von 65° N", "gl-m": "Westgrönland von 65° N bis zur Diskobucht", "gl-n": "Diskobucht und weiter nördlich", "gl-e": "Ostgrönland"
    },
    aboutTitle: "Über die Daten",
    offlineTitle: "Offline nutzen",
    installBtn: "Als App installieren",
    offlineHtml: "<p>Öffnen Sie die Seite einmal mit Internetverbindung, dann speichert Ihr Gerät die Tabellen für Island und die Färöer. Grönland wird gespeichert, sobald Sie es einmal geöffnet haben. Installieren Sie die Seite außerdem als App: So ist sie immer griffbereit und bleibt gespeichert (Safari auf dem iPhone löscht gespeicherte Daten sonst unter Umständen nach einigen Wochen).</p><div class=\"steps\"><div class=\"os\" data-os=\"ios\"><h3>iPhone und iPad (Safari)</h3><ol><li>Öffnen Sie <b>sjavarfoll.jaa.is</b> und warten Sie, bis die Seite geladen ist.</li><li>Tippen Sie auf <b>Teilen</b> (Quadrat mit Pfeil nach oben).</li><li>Wählen Sie „Zum Home-Bildschirm“ und dann „Hinzufügen“.</li></ol><p>Zum Ausprobieren: Flugmodus einschalten und das Kompass-Symbol auf dem Home-Bildschirm öffnen. Die Tabellen funktionieren, und die Karte zeigt eine einfache Küstenlinie.</p></div><div class=\"os\" data-os=\"android\"><h3>Android (Chrome)</h3><ol><li>Öffnen Sie <b>sjavarfoll.jaa.is</b> und warten Sie, bis die Seite geladen ist.</li><li>Tippen Sie oben rechts auf <b>⋮</b>.</li><li>Wählen Sie „App installieren“ oder „Zum Startbildschirm hinzufügen“.</li></ol><p>Zum Ausprobieren: Flugmodus einschalten und das Kompass-Symbol auf dem Home-Bildschirm öffnen. Die Tabellen funktionieren, und die Karte zeigt eine einfache Küstenlinie.</p></div><div class=\"os\" data-os=\"pc\"><h3>Computer (Chrome, Edge oder Safari)</h3><ol><li>Öffnen Sie <b>sjavarfoll.jaa.is</b> und warten Sie, bis die Seite geladen ist.</li><li>Chrome und Edge: Klicken Sie auf das Installationssymbol rechts in der Adressleiste oder oben auf „Als App installieren“.</li><li>Safari auf dem Mac: Wählen Sie Ablage › „Zum Dock hinzufügen“.</li></ol><p>Zum Ausprobieren: Internetverbindung trennen und die App oder die Seite erneut öffnen. Die Tabellen funktionieren, und die Karte zeigt eine einfache Küstenlinie.</p></div></div>", otherDevices: "Anleitung für andere Geräte anzeigen",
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
    donate: 'Diese Seite ist kostenlos und werbefrei. Spenden sind willkommen: <a class="kofi" href="https://ko-fi.com/juliusa" target="_blank" rel="noopener"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2v2M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/></svg>Auf Ko-fi unterstützen</a>',
    contact: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg><span>Fragen oder Anregungen? Schreiben Sie an <a href="mailto:app@jaa.is?subject=Sj%C3%A1varf%C3%B6ll">app@jaa.is</a></span>',
    titles: { is: "Gezeiten in Island", fo: "Gezeiten auf den Färöern", gl: "Gezeiten in Grönland" },
    countries: { is: "Island", fo: "Färöer", gl: "Grönland" }, countryNav: "Land",
    allTitles: { is: "Ganz Island jetzt", fo: "Alle Färöer jetzt", gl: "Ganz Grönland jetzt" },
    loading: "Daten werden geladen …", loadFail: "Die Daten konnten nicht geladen werden. Bitte versuchen Sie es erneut.",
    refDmi: (p, zone, ser) => `DMI-Pegel. Zeiten in Ortszeit (${zone}).` + (ser ? ` Vorhersage auf Grundlage von ${ser[2]} Tagen Messungen (${ser[0] === ser[1] ? ser[0] : ser[0] + "–" + ser[1]}).` : ""),
    chartNoteDmi: zone => `Höhen in Metern über dem niedrigsten Gezeitenwasserstand (LAT), dem Seekartennull. Zeiten in Ortszeit (${zone}).`,
    levelsTitle: "Bezugswasserstände", lvCol: "Höhe über LAT",
    lvNames: { HAT: "Höchster Gezeitenwasserstand (HAT)", MHWS: "Mittleres Springhochwasser", MHW: "Mittleres Hochwasser", MSL: "Mittlerer Wasserstand", MLW: "Mittleres Niedrigwasser", MLWS: "Mittleres Springniedrigwasser", LAT: "Niedrigster Gezeitenwasserstand (LAT)" },
    aboutDmi: (c, years, date) => `
      <p>Alle Werte für ${c === "fo" ? "die Färöer" : "Grönland"} stammen aus den <b>Gezeitentafeln des DMI</b> (Dänisches Meteorologisches Institut) für ${years}, abgerufen am ${date}.
         Das DMI berechnet sie aus harmonischen Gezeitenkonstanten, die auf gemessenen Wasserständen beruhen.${c === "gl" ? " Manche Pegel in Grönland beruhen auf nur wenigen Monaten Messungen; bei jedem Ort steht, auf wie vielen Tagen die Vorhersage beruht." : ""}</p>
      <p>Die aufgeführten Hoch- und Niedrigwasser sind die des DMI. Die Kurve folgt der 10-Minuten-Vorhersage des DMI.
         Um die Nippzeit führt das DMI nur Wendepunkte auf, deren Hub mindestens so groß ist wie die Hauptsonnentide (S2); die Kurve kann daher zwischen den aufgeführten Hoch- und Niedrigwassern leicht steigen und fallen.
         Wo die Tafel eines Jahres an die nächste stößt, fehlt in den Tafeln des DMI der Wendepunkt um den Jahreswechsel; er ist der 10-Minuten-Vorhersage entnommen.</p>
      <p>Höhen in Metern über dem niedrigsten Gezeitenwasserstand (LAT), dem Seekartennull. Zeiten in Ortszeit mit Sommerzeit.
         Das DMI gibt ${c === "fo" ? "die Färöer in UTC" : "Grönland in UTC−2"} an; hier sind die Zeiten in Ortszeit umgerechnet.${c === "gl" ? " In Grönland ist das die Zeit von Nuuk, außer in Danmarkshavn (UTC) und Pituffik (UTC−4, im Sommer UTC−3)." : ""}</p>
      <p>Die Tafeln enthalten nur die astronomischen Gezeiten. Wind, Luftdruck und Strömung können den Wasserstand erheblich verändern.</p>
      <p><b>Nicht für die Navigation.</b> Verwenden Sie die amtlichen Tafeln auf <a href="https://www.dmi.dk/hav-og-is/temaforside-tidevand/tidevandstabeller" target="_blank" rel="noopener">dmi.dk</a>.
         Quelle: DMI. Auf Grundlage von Daten des DMI, weiterverarbeitet. Lizenz: <a href="https://creativecommons.org/licenses/by/4.0/deed.de" target="_blank" rel="noopener">CC BY 4.0</a>.</p>`,
    footerDmi: date => `Quelle für die Färöer und Grönland: DMI (Dänisches Meteorologisches Institut), Gezeitentafeln abgerufen am ${date}. Auf Grundlage von Daten des DMI, weiterverarbeitet. Lizenz: <a href="https://creativecommons.org/licenses/by/4.0/deed.de" target="_blank" rel="noopener">CC BY 4.0</a>.`,
    footer: 'Quelle für Island: Isländische Küstenwache, Abteilung für Hydrographie. Karte: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a>.'
  },

  fr: {
    locale: "fr-FR", decimal: ",", W: "O", at: "",
    siteTitle: "Marées en Islande",
    subtitle: (n, c) => c === "is" ? `Pleines et basses mers en ${n} lieux, d’après l’annuaire des marées de la Garde côtière islandaise` : `Pleines et basses mers en ${n} lieux, d’après les tables de marée du DMI (Institut météorologique danois)`,
    description: (n, c) => c === "is" ? `Horaires et annuaire des marées pour ${n} ports d’Islande : pleines et basses mers, hauteur d’eau actuelle, courbes et tableaux mensuels d’après la Garde côtière islandaise.` : `Horaires des marées pour ${n} lieux ${c === "fo" ? "aux îles Féroé" : "au Groenland"} : pleines et basses mers, hauteur d’eau actuelle, courbes et tableaux mensuels d’après le DMI.`,
    homeTitle: (n, c) => `${I18N.fr.titles[c]} – horaires des marées pour ${n} ${c === "is" ? "ports" : "lieux"}`,
    language: "Langue",
    map: "Carte", mapAria: "Carte des lieux. Touchez ou cliquez sur un point, ou choisissez un lieu dans la liste.", mapFail: "La carte n’a pas pu être chargée.",
    rising: "montante", falling: "descendante", risingLong: "Marée montante (flot)", fallingLong: "Marée descendante (jusant)", mainDots: "Points plus grands : ports de référence",
    place: "Lieu",
    portTitle: p => "Marées à " + p.name,
    docTitle: p => "Marées à " + p.name + " – " + I18N.fr.titles[p.c],
    refMain: "Port de référence : heures et hauteurs tirées directement des tables de marées (table I).",
    offset: min => !min ? "à la même heure qu’à" : dur(min, "h", "min") + (min < 0 ? " plus tôt qu’à" : " plus tard qu’à"),
    refSecondary: (p, off) => `Port secondaire, calculé à partir de ${p.refName} avec la table II : pleines et basses mers ${off} ${p.refName}.`,
    timeOnly: "La table II ne donne ici que des différences d’heure, sans hauteurs.",
    nowLine: (rising, lvl) => ["Maintenant : ", rising ? "marée montante" : "marée descendante", lvl == null ? "" : ` · hauteur d’environ ${lvl} m au-dessus du zéro des cartes`],
    noToday: "Pas de données de marée pour aujourd’hui.",
    gap: "État de la marée inconnu : il manque une pleine mer dans les tables officielles au passage de l’année.", gapShort: "Absente des tables officielles",
    osm: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">les contributeurs d’OpenStreetMap</a>', zoomIn: "Zoom avant", zoomOut: "Zoom arrière",
    savedYes: l => `Enregistré sur cet appareil : ${l}.`, savedNot: n => `${n} : ouvrez-le une fois avec une connexion pour l’enregistrer.`, savedNone: "Rien n’est encore enregistré sur cet appareil. Ouvrez le site une fois avec une connexion.", retry: "Réessayer", loadFailOffline: n => `${n} : les tables ne sont pas sur cet appareil et il n’y a pas de connexion. Connectez-vous et réessayez.`, useList: "Choisissez un lieu dans la liste ci-dessous.", caveat: "Marée seule : le vent et la pression atmosphérique peuvent élever ou abaisser le niveau de la mer. Ne pas utiliser pour la navigation.", evHead: "Pleine mer ▲ et basse mer ▼ : heure et hauteur (m)", find: "Chercher un lieu", favs: "Mes lieux", favLabel: "Garder dans mes lieux",
    mapTwoFingers: "Utilisez deux doigts pour déplacer la carte", showTides: "Voir les marées",
    installTip: "Ajoutez les marées à l’écran d’accueil : touchez <b>Partager</b>, puis « Sur l’écran d’accueil ». Les tables fonctionneront aussi sans connexion.", close: "Fermer",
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
    table2: "Niveaux moyens et différences (table II)",
    diffCols: ["PMVE", "PMME", "BMME", "BMVE"],
    diffColsTitle: ["Pleine mer moyenne de vives-eaux", "Pleine mer moyenne de mortes-eaux", "Basse mer moyenne de mortes-eaux", "Basse mer moyenne de vives-eaux"],
    meanAt: (p, ref) => "Hauteurs moyennes à " + (ref ? p.refName : p.name),
    diffFrom: p => "Corrections par rapport à " + p.refName,
    timeDiff: "Différence d’heure",
    timeDiffText: (p, off) => `PM et BM ${off} ${p.refName}`,
    thorNote: "Þorlákshöfn est un port de référence sans port secondaire dans la table II.",
    allTitle: "Toute l’Islande maintenant",
    allCols: ["Lieu", "Maintenant", "Prochaine PM", "Prochaine BM"],
    allTime: (t, time, z = "", main = true) => `Situation du ${I18N.fr.longDay(t).toLowerCase()} à ${time}${z}. ↑ montante, ↓ descendante${main ? ", ● port de référence" : ""}. Cliquez sur un lieu pour le détail.`,
    groups: {
      reykjavik: "Sud-ouest et ouest (rattachés à Reykjavík)", thorlakshofn: "Sud",
      isafjordur: "Fjords de l’Ouest (rattachés à Ísafjörður)", siglufjordur: "Nord (rattachés à Siglufjörður)", djupivogur: "Est (rattachés à Djúpivogur)",
      "fo": "Îles Féroé", "gl-s": "Groenland occidental, au sud de 65° N", "gl-m": "Groenland occidental, de 65° N à la baie de Disko", "gl-n": "Baie de Disko et plus au nord", "gl-e": "Groenland oriental"
    },
    aboutTitle: "À propos des données",
    offlineTitle: "Utiliser hors connexion",
    installBtn: "Installer comme appli",
    offlineHtml: "<p>Ouvrez le site une fois avec une connexion : votre appareil enregistre alors les tables de l’Islande et des îles Féroé. Le Groenland est enregistré dès que vous l’avez ouvert une fois. Installez aussi le site comme appli : il est toujours à portée de main et reste enregistré (sinon, Safari sur iPhone peut effacer les données après quelques semaines).</p><div class=\"steps\"><div class=\"os\" data-os=\"ios\"><h3>iPhone et iPad (Safari)</h3><ol><li>Ouvrez <b>sjavarfoll.jaa.is</b> et attendez que la page soit chargée.</li><li>Touchez le bouton <b>Partager</b> (un carré avec une flèche vers le haut).</li><li>Choisissez « Sur l’écran d’accueil », puis « Ajouter ».</li></ol><p>Pour essayer : activez le mode avion et ouvrez l’icône de la boussole sur l’écran d’accueil. Les tables fonctionnent et la carte affiche un trait de côte simplifié.</p></div><div class=\"os\" data-os=\"android\"><h3>Android (Chrome)</h3><ol><li>Ouvrez <b>sjavarfoll.jaa.is</b> et attendez que la page soit chargée.</li><li>Touchez <b>⋮</b> en haut à droite.</li><li>Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».</li></ol><p>Pour essayer : activez le mode avion et ouvrez l’icône de la boussole sur l’écran d’accueil. Les tables fonctionnent et la carte affiche un trait de côte simplifié.</p></div><div class=\"os\" data-os=\"pc\"><h3>Ordinateur (Chrome, Edge ou Safari)</h3><ol><li>Ouvrez <b>sjavarfoll.jaa.is</b> et attendez que la page soit chargée.</li><li>Chrome et Edge : cliquez sur l’icône d’installation à droite de la barre d’adresse, ou sur « Installer comme appli » ci-dessus.</li><li>Safari sur Mac : choisissez Fichier › « Ajouter au Dock ».</li></ol><p>Pour essayer : coupez la connexion et rouvrez l’appli ou la page. Les tables fonctionnent et la carte affiche un trait de côte simplifié.</p></div></div>", otherDevices: "Voir les étapes pour d’autres appareils",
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
    donate: 'Ce site est gratuit et sans publicité. Les dons sont les bienvenus : <a class="kofi" href="https://ko-fi.com/juliusa" target="_blank" rel="noopener"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2v2M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/></svg>Soutenir sur Ko-fi</a>',
    contact: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg><span>Des questions ou des suggestions ? Écrivez à <a href="mailto:app@jaa.is?subject=Sj%C3%A1varf%C3%B6ll">app@jaa.is</a></span>',
    titles: { is: "Marées en Islande", fo: "Marées aux îles Féroé", gl: "Marées au Groenland" },
    countries: { is: "Islande", fo: "Féroé", gl: "Groenland" }, countryNav: "Pays",
    allTitles: { is: "Toute l’Islande maintenant", fo: "Toutes les Féroé maintenant", gl: "Tout le Groenland maintenant" },
    loading: "Chargement des données…", loadFail: "Les données n’ont pas pu être chargées. Veuillez réessayer.",
    refDmi: (p, zone, ser) => `Station du DMI. Heures en heure locale (${zone}).` + (ser ? ` Prédictions fondées sur ${ser[2]} jours de mesures (${ser[0] === ser[1] ? ser[0] : ser[0] + "–" + ser[1]}).` : ""),
    chartNoteDmi: zone => `Hauteurs en mètres au-dessus de la plus basse mer astronomique (PBMA, en anglais LAT), qui est le zéro des cartes. Heures en heure locale (${zone}).`,
    levelsTitle: "Niveaux de référence", lvCol: "Hauteur au-dessus de la PBMA",
    lvNames: { HAT: "Plus haute mer astronomique (PHMA)", MHWS: "Pleine mer moyenne de vives-eaux", MHW: "Pleine mer moyenne", MSL: "Niveau moyen", MLW: "Basse mer moyenne", MLWS: "Basse mer moyenne de vives-eaux", LAT: "Plus basse mer astronomique (PBMA)" },
    aboutDmi: (c, years, date) => `
      <p>Toutes les valeurs pour ${c === "fo" ? "les îles Féroé" : "le Groenland"} proviennent des <b>tables de marée du DMI</b> (Institut météorologique danois) pour ${years}, récupérées le ${date}.
         Le DMI les calcule à partir de constantes harmoniques fondées sur des hauteurs d’eau mesurées.${c === "gl" ? " Certaines stations du Groenland ne reposent que sur quelques mois de mesures ; chaque lieu indique sur combien de jours ses prédictions sont fondées." : ""}</p>
      <p>Les pleines et basses mers indiquées sont celles du DMI. La courbe suit la prédiction du DMI au pas de 10 minutes.
         En mortes-eaux, le DMI ne retient que les extrêmes dont le marnage atteint au moins celui de l’onde solaire principale (S2) : la courbe peut donc monter et descendre légèrement entre les pleines et basses mers indiquées.
         Là où la table d’une année rejoint la suivante, il manque dans les tables du DMI l’extrême qui tombe au passage de l’année ; il est repris de la prédiction au pas de 10 minutes.</p>
      <p>Hauteurs en mètres au-dessus de la plus basse mer astronomique (PBMA), qui est le zéro des cartes. Heures en heure locale, avec l’heure d’été.
         Le DMI donne ${c === "fo" ? "les îles Féroé en UTC" : "le Groenland en UTC−2"} ; les heures sont ici converties en heure locale.${c === "gl" ? " Au Groenland, c’est l’heure de Nuuk, sauf à Danmarkshavn (UTC) et à Pituffik (UTC−4, UTC−3 en été)." : ""}</p>
      <p>Les tables ne donnent que la marée astronomique. Le vent, la pression atmosphérique et les courants peuvent modifier sensiblement la hauteur d’eau.</p>
      <p><b>Ne pas utiliser pour la navigation.</b> Utilisez les tables officielles du DMI sur <a href="https://www.dmi.dk/hav-og-is/temaforside-tidevand/tidevandstabeller" target="_blank" rel="noopener">dmi.dk</a>.
         Source : DMI. D’après des données du DMI, retraitées. Licence : <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>.</p>`,
    footerDmi: date => `Source pour les îles Féroé et le Groenland : DMI (Institut météorologique danois), tables de marée récupérées le ${date}. D’après des données du DMI, retraitées. Licence : <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>.`,
    footer: 'Source pour l’Islande : Garde côtière islandaise, service hydrographique. Carte : © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">les contributeurs d’OpenStreetMap</a>.'
  },

  da: {
    locale: "da-DK", decimal: ",", timeSep: ".", W: "V", at: "kl. ",
    siteTitle: "Tidevand ved Island",
    subtitle: (n, c) => c === "is" ? `Højvande og lavvande på ${n} steder efter den islandske kystvagts tidevandstabeller` : `Højvande og lavvande på ${n} steder efter DMI's tidevandstabeller`,
    description: (n, c) => c === "is" ? `Tidevandstabeller for ${n} havne i Island: højvande og lavvande, aktuel vandstand, tidevandskurver og månedstabeller efter den islandske kystvagts tabeller.` : `Tidevandstabeller for ${n} steder ${c === "fo" ? "på Færøerne" : "i Grønland"}: højvande og lavvande, aktuel vandstand, tidevandskurver og månedstabeller efter DMI.`,
    homeTitle: (n, c) => `${I18N.da.titles[c]} – tidevandstabeller for ${n} ${c === "is" ? "havne" : "steder"}`,
    language: "Sprog",
    map: "Kort", mapAria: "Kort over stederne. Tryk eller klik på en prik, eller vælg et sted på listen.", mapFail: "Kortet kunne ikke indlæses.",
    rising: "stigende", falling: "faldende", risingLong: "Stigende (flod)", fallingLong: "Faldende (ebbe)", mainDots: "Større prikker: standardhavne",
    place: "Sted",
    portTitle: p => "Tidevand i " + p.name,
    docTitle: p => "Tidevand i " + p.name + " – " + I18N.da.titles[p.c],
    refMain: "Standardhavn: tider og højder direkte fra tidevandstabellerne (tabel I).",
    offset: min => !min ? "på samme tid som i" : dur(min, "t", "min") + (min < 0 ? " tidligere end i" : " senere end i"),
    refSecondary: (p, off) => `Sekundærhavn, beregnet ud fra ${p.refName} med tabel II: højvande og lavvande ${off} ${p.refName}.`,
    timeOnly: "Tabel II giver her kun tidsforskel, ikke højde.",
    nowLine: (rising, lvl) => ["Nu: ", rising ? "stigende (flod)" : "faldende (ebbe)", lvl == null ? "" : ` · vandstand cirka ${lvl} m over kortdatum`],
    noToday: "Ingen tidevandsdata for i dag.",
    gap: "Ukendt tidevandstilstand: et højvande mangler i de officielle tabeller ved årsskiftet.", gapShort: "Mangler i de officielle tabeller",
    osm: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-bidragydere</a>', zoomIn: "Zoom ind", zoomOut: "Zoom ud",
    savedYes: l => `Gemt på denne enhed: ${l}.`, savedNot: n => `${n}: åbn det én gang med forbindelse for at gemme det.`, savedNone: "Intet er gemt på denne enhed endnu. Åbn siden én gang med forbindelse.", retry: "Prøv igen", loadFailOffline: n => `${n}: tabellerne er ikke på denne enhed, og der er ingen forbindelse. Opret forbindelse, og prøv igen.`, useList: "Vælg et sted på listen nedenfor.", caveat: "Kun tidevand: vind og lufttryk kan hæve eller sænke vandstanden. Ikke til navigation.", evHead: "Højvande ▲ og lavvande ▼: tid og højde (m)", find: "Søg efter et sted", favs: "Mine steder", favLabel: "Gem i mine steder",
    mapTwoFingers: "Brug to fingre til at flytte kortet", showTides: "Vis tidevand",
    installTip: "Læg tidevandet på hjemmeskærmen: tryk på <b>Del</b> og vælg „Føj til hjemmeskærm“. Så virker tabellerne også uden net.", close: "Luk",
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
    table2: "Middelvandstande og forskelle (tabel II)",
    diffCols: ["Spring HV", "Nip HV", "Nip LV", "Spring LV"],
    diffColsTitle: ["Middelhøjvande ved springtid", "Middelhøjvande ved niptid", "Middellavvande ved niptid", "Middellavvande ved springtid"],
    meanAt: (p, ref) => "Middelhøjder i " + (ref ? p.refName : p.name),
    diffFrom: p => "Højdeforskelle i forhold til " + p.refName,
    timeDiff: "Tidsforskel",
    timeDiffText: (p, off) => `HV og LV ${off} ${p.refName}`,
    thorNote: "Þorlákshöfn er en standardhavn uden sekundærhavne i tabel II.",
    allTitle: "Hele Island nu",
    allCols: ["Sted", "Nu", "Næste HV", "Næste LV"],
    allTime: (t, time, z = "", main = true) => `Opdateret ${I18N.da.longDay(t).toLowerCase()} kl. ${time}${z}. ↑ stigende, ↓ faldende${main ? ", ● standardhavn" : ""}. Klik på et sted for detaljer.`,
    groups: {
      reykjavik: "Sydvest og vest (standardhavn: Reykjavík)", thorlakshofn: "Syd",
      isafjordur: "Vestfjordene (standardhavn: Ísafjörður)", siglufjordur: "Nord (standardhavn: Siglufjörður)", djupivogur: "Øst (standardhavn: Djúpivogur)",
      "fo": "Færøerne", "gl-s": "Vestgrønland syd for 65° N", "gl-m": "Vestgrønland fra 65° N til Disko Bugt", "gl-n": "Disko Bugt og nordpå", "gl-e": "Østgrønland"
    },
    aboutTitle: "Om data",
    offlineTitle: "Brug uden net",
    installBtn: "Installér som app",
    offlineHtml: "<p>Åbn siden én gang med forbindelse, så gemmer enheden tabellerne for Island og Færøerne. Grønland gemmes, når du har åbnet det én gang. Installér også siden som app: Så er den altid ved hånden og forbliver gemt (ellers kan Safari på iPhone slette gemte data efter nogle uger).</p><div class=\"steps\"><div class=\"os\" data-os=\"ios\"><h3>iPhone og iPad (Safari)</h3><ol><li>Åbn <b>sjavarfoll.jaa.is</b>, og vent til siden er indlæst.</li><li>Tryk på <b>Del</b> (en firkant med en pil op).</li><li>Vælg „Føj til hjemmeskærm“ og derefter „Tilføj“.</li></ol><p>Prøv det: Slå flytilstand til, og åbn kompasikonet på hjemmeskærmen. Tabellerne virker, og kortet viser en enkel kystlinje.</p></div><div class=\"os\" data-os=\"android\"><h3>Android (Chrome)</h3><ol><li>Åbn <b>sjavarfoll.jaa.is</b>, og vent til siden er indlæst.</li><li>Tryk på <b>⋮</b> øverst til højre.</li><li>Vælg „Installer app“ eller „Føj til startskærm“.</li></ol><p>Prøv det: Slå flytilstand til, og åbn kompasikonet på hjemmeskærmen. Tabellerne virker, og kortet viser en enkel kystlinje.</p></div><div class=\"os\" data-os=\"pc\"><h3>Computer (Chrome, Edge eller Safari)</h3><ol><li>Åbn <b>sjavarfoll.jaa.is</b>, og vent til siden er indlæst.</li><li>Chrome og Edge: Klik på installationsikonet til højre i adresselinjen, eller på „Installér som app“ ovenfor.</li><li>Safari på Mac: Vælg Arkiv › „Føj til Dock“.</li></ol><p>Prøv det: Afbryd netforbindelsen, og åbn appen eller siden igen. Tabellerne virker, og kortet viser en enkel kystlinje.</p></div></div>", otherDevices: "Vis vejledning til andre enheder",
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
    donate: 'Siden er gratis og uden reklamer. Bidrag modtages med tak: <a class="kofi" href="https://ko-fi.com/juliusa" target="_blank" rel="noopener"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2v2M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/></svg>Støt på Ko-fi</a>',
    contact: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg><span>Spørgsmål eller forslag? Skriv til <a href="mailto:app@jaa.is?subject=Sj%C3%A1varf%C3%B6ll">app@jaa.is</a></span>',
    titles: { is: "Tidevand ved Island", fo: "Tidevand ved Færøerne", gl: "Tidevand i Grønland" },
    countries: { is: "Island", fo: "Færøerne", gl: "Grønland" }, countryNav: "Land",
    allTitles: { is: "Hele Island nu", fo: "Hele Færøerne nu", gl: "Hele Grønland nu" },
    loading: "Henter data …", loadFail: "Data kunne ikke hentes. Prøv igen.",
    refDmi: (p, zone, ser) => `DMI-station. Tiderne er lokal tid (${zone}).` + (ser ? ` Forudsigelsen bygger på ${ser[2]} dages målinger (${ser[0] === ser[1] ? ser[0] : ser[0] + "–" + ser[1]}).` : ""),
    chartNoteDmi: zone => `Højder i meter over laveste astronomiske tidevand (LAT), som er kortdatum. Tiderne er lokal tid (${zone}).`,
    levelsTitle: "Referenceniveauer", lvCol: "Højde over LAT",
    lvNames: { HAT: "Højeste astronomiske tidevand (HAT)", MHWS: "Middelhøjvande ved springtid", MHW: "Middelhøjvande", MSL: "Middelvandstand", MLW: "Middellavvande", MLWS: "Middellavvande ved springtid", LAT: "Laveste astronomiske tidevand (LAT)" },
    aboutDmi: (c, years, date) => `
      <p>Alle tal for ${c === "fo" ? "Færøerne" : "Grønland"} stammer fra <b>DMI's tidevandstabeller</b> for ${years}, hentet ${date}.
         DMI beregner dem ud fra harmoniske tidevandskonstituenter, der bygger på målt vandstand.${c === "gl" ? " Nogle stationer i Grønland bygger kun på få måneders målinger; ved hvert sted står det, hvor mange dages målinger forudsigelsen bygger på." : ""}</p>
      <p>De viste højvander og lavvander er DMI's. Kurven følger DMI's forudsigelse med 10 minutters interval.
         Omkring niptid medtager DMI kun vendepunkter, hvor forskellen mindst svarer til amplituden af den primære soltidevandskonstituent (S2), så kurven kan stige og falde lidt mellem de viste højvander og lavvander.
         Hvor ét års tabel møder det næste års, mangler DMI's tabeller det vendepunkt, der falder ved årsskiftet; det er taget fra 10-minutters-forudsigelsen.</p>
      <p>Højder i meter over laveste astronomiske tidevand (LAT), som er kortdatum. Tiderne er lokal tid med sommertid.
         DMI angiver ${c === "fo" ? "Færøerne i UTC" : "Grønland i UTC−2"}; her er tiderne omregnet til lokal tid.${c === "gl" ? " I Grønland er det Nuuk-tid, undtagen i Danmarkshavn (UTC) og Pituffik (UTC−4, om sommeren UTC−3)." : ""}</p>
      <p>Tabellerne viser kun det astronomiske tidevand. Vind, lufttryk og strøm kan ændre vandstanden betydeligt.</p>
      <p><b>Må ikke anvendes til navigation.</b> Brug DMI's officielle tabeller på <a href="https://www.dmi.dk/hav-og-is/temaforside-tidevand/tidevandstabeller" target="_blank" rel="noopener">dmi.dk</a>.
         Kilde: DMI. Baseret på data fra DMI og efterfølgende bearbejdet. Licens: <a href="https://creativecommons.org/licenses/by/4.0/deed.da" target="_blank" rel="noopener">CC BY 4.0</a>.</p>`,
    footerDmi: date => `Kilde for Færøerne og Grønland: DMI. Baseret på data fra DMI og efterfølgende bearbejdet; tidevandstabeller hentet ${date}. Licens: <a href="https://creativecommons.org/licenses/by/4.0/deed.da" target="_blank" rel="noopener">CC BY 4.0</a>.`,
    footer: 'Kilde for Island: Den islandske kystvagt, afdelingen for søopmåling og sejladssikkerhed. Kort: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-bidragydere</a>.'
  },

  nb: {
    locale: "nb-NO", decimal: ",", W: "V", at: "kl. ",
    siteTitle: "Tidevann på Island",
    subtitle: (n, c) => c === "is" ? `Høyvann og lavvann på ${n} steder, fra tidevannstabellene til den islandske kystvakten` : `Høyvann og lavvann på ${n} steder, fra tidevannstabellene til DMI (Danmarks meteorologiske institutt)`,
    description: (n, c) => c === "is" ? `Tidevannstabeller for ${n} havner på Island: høyvann og lavvann, vannstand nå, tidevannskurver og månedstabeller fra den islandske kystvakten.` : `Tidevannstabeller for ${n} steder ${c === "fo" ? "på Færøyene" : "på Grønland"}: høyvann og lavvann, vannstand nå, tidevannskurver og månedstabeller fra DMI.`,
    homeTitle: (n, c) => `${I18N.nb.titles[c]} – tidevannstabeller for ${n} ${c === "is" ? "havner" : "steder"}`,
    language: "Språk",
    map: "Kart", mapAria: "Kart over stedene. Trykk eller klikk på en prikk, eller velg et sted i listen.", mapFail: "Kartet kunne ikke lastes.",
    rising: "stigende", falling: "synkende", risingLong: "Stigende (flo)", fallingLong: "Synkende (fjære)", mainDots: "Større prikker: standardhavner",
    place: "Sted",
    portTitle: p => "Tidevann i " + p.name,
    docTitle: p => "Tidevann i " + p.name + " – " + I18N.nb.titles[p.c],
    refMain: "Standardhavn: tider og høyder rett fra tidevannstabellene (tabell I).",
    offset: min => !min ? "samtidig som i" : dur(min, "t", "min") + (min < 0 ? " tidligere enn i" : " senere enn i"),
    refSecondary: (p, off) => `Sekundærhavn, beregnet fra ${p.refName} med tabell II: høyvann og lavvann ${off} ${p.refName}.`,
    timeOnly: "Tabell II gir bare tidsforskjell her, ikke høyde.",
    nowLine: (rising, lvl) => ["Nå: ", rising ? "stigende (flo)" : "synkende (fjære)", lvl == null ? "" : ` · vannstand omtrent ${lvl} m over sjøkartnull`],
    noToday: "Ingen tidevannsdata for i dag.",
    gap: "Ukjent tidevannstilstand: et høyvann mangler i de offisielle tabellene ved årsskiftet.", gapShort: "Mangler i de offisielle tabellene",
    osm: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-bidragsytere</a>', zoomIn: "Zoom inn", zoomOut: "Zoom ut",
    savedYes: l => `Lagret på denne enheten: ${l}.`, savedNot: n => `${n}: åpne det én gang med nettforbindelse for å lagre det.`, savedNone: "Ingenting er lagret på denne enheten ennå. Åpne siden én gang med nettforbindelse.", retry: "Prøv igjen", loadFailOffline: n => `${n}: tabellene er ikke på denne enheten, og det er ingen nettforbindelse. Koble til og prøv igjen.`, useList: "Velg et sted i listen nedenfor.", caveat: "Bare tidevann: vind og lufttrykk kan heve eller senke vannstanden. Ikke for navigasjon.", evHead: "Høyvann ▲ og lavvann ▼: tid og høyde (m)", find: "Søk etter et sted", favs: "Mine steder", favLabel: "Behold i mine steder",
    mapTwoFingers: "Bruk to fingre for å flytte kartet", showTides: "Vis tidevann",
    installTip: "Legg tidevannet på Hjem-skjermen: trykk på <b>Del</b> og velg «Legg til på Hjem-skjerm». Da virker tabellene også uten nett.", close: "Lukk",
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
    table2: "Middelvannstander og forskjeller (tabell II)",
    diffCols: ["Spring HV", "Nipp HV", "Nipp LV", "Spring LV"],
    diffColsTitle: ["Middel springhøyvann", "Middel nipphøyvann", "Middel nipplavvann", "Middel springlavvann"],
    meanAt: (p, ref) => "Middelhøyder i " + (ref ? p.refName : p.name),
    diffFrom: p => "Høydeforskjell fra " + p.refName,
    timeDiff: "Tidsforskjell",
    timeDiffText: (p, off) => `HV og LV ${off} ${p.refName}`,
    thorNote: "Þorlákshöfn er en standardhavn uten sekundærhavner i tabell II.",
    allTitle: "Hele Island nå",
    allCols: ["Sted", "Nå", "Neste HV", "Neste LV"],
    allTime: (t, time, z = "", main = true) => `Status ${I18N.nb.longDay(t).toLowerCase()} kl. ${time}${z}. ↑ stigende, ↓ synkende${main ? ", ● standardhavn" : ""}. Klikk på et sted for detaljer.`,
    groups: {
      reykjavik: "Sørvest og vest (standardhavn: Reykjavík)", thorlakshofn: "Sør",
      isafjordur: "Vestfjordene (standardhavn: Ísafjörður)", siglufjordur: "Nord (standardhavn: Siglufjörður)", djupivogur: "Øst (standardhavn: Djúpivogur)",
      "fo": "Færøyene", "gl-s": "Vest-Grønland sør for 65° N", "gl-m": "Vest-Grønland fra 65° N til Diskobukta", "gl-n": "Diskobukta og nordover", "gl-e": "Øst-Grønland"
    },
    aboutTitle: "Om dataene",
    offlineTitle: "Bruk uten nett",
    installBtn: "Installer som app",
    offlineHtml: "<p>Åpne siden én gang med nettforbindelse, så lagrer enheten tabellene for Island og Færøyene. Grønland lagres når du har åpnet det én gang. Installer også siden som app: Da er den alltid for hånden og forblir lagret (ellers kan Safari på iPhone slette lagrede data etter noen uker).</p><div class=\"steps\"><div class=\"os\" data-os=\"ios\"><h3>iPhone og iPad (Safari)</h3><ol><li>Åpne <b>sjavarfoll.jaa.is</b> og vent til siden er lastet inn.</li><li>Trykk på <b>Del</b> (en firkant med en pil opp).</li><li>Velg «Legg til på Hjem-skjerm» og deretter «Legg til».</li></ol><p>Prøv det: Slå på flymodus og åpne kompassikonet på Hjem-skjermen. Tabellene virker, og kartet viser en enkel kystlinje.</p></div><div class=\"os\" data-os=\"android\"><h3>Android (Chrome)</h3><ol><li>Åpne <b>sjavarfoll.jaa.is</b> og vent til siden er lastet inn.</li><li>Trykk på <b>⋮</b> øverst til høyre.</li><li>Velg «Installer app» eller «Legg til på startskjermen».</li></ol><p>Prøv det: Slå på flymodus og åpne kompassikonet på Hjem-skjermen. Tabellene virker, og kartet viser en enkel kystlinje.</p></div><div class=\"os\" data-os=\"pc\"><h3>Datamaskin (Chrome, Edge eller Safari)</h3><ol><li>Åpne <b>sjavarfoll.jaa.is</b> og vent til siden er lastet inn.</li><li>Chrome og Edge: Klikk på installeringsikonet til høyre i adressefeltet, eller på «Installer som app» ovenfor.</li><li>Safari på Mac: Velg Arkiv › «Legg til i Dock».</li></ol><p>Prøv det: Koble fra nettet og åpne appen eller siden igjen. Tabellene virker, og kartet viser en enkel kystlinje.</p></div></div>", otherDevices: "Vis veiledning for andre enheter",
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
    donate: 'Nettstedet er gratis og reklamefritt. Bidrag mottas med takk: <a class="kofi" href="https://ko-fi.com/juliusa" target="_blank" rel="noopener"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2v2M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/></svg>Støtt på Ko-fi</a>',
    contact: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg><span>Spørsmål eller forslag? Send e-post til <a href="mailto:app@jaa.is?subject=Sj%C3%A1varf%C3%B6ll">app@jaa.is</a></span>',
    titles: { is: "Tidevann på Island", fo: "Tidevann på Færøyene", gl: "Tidevann på Grønland" },
    countries: { is: "Island", fo: "Færøyene", gl: "Grønland" }, countryNav: "Land",
    allTitles: { is: "Hele Island nå", fo: "Hele Færøyene nå", gl: "Hele Grønland nå" },
    loading: "Henter data …", loadFail: "Kunne ikke hente dataene. Prøv igjen.",
    refDmi: (p, zone, ser) => `DMI-stasjon. Tidene er lokal tid (${zone}).` + (ser ? ` Varselet bygger på ${ser[2]} dager med målinger (${ser[0] === ser[1] ? ser[0] : ser[0] + "–" + ser[1]}).` : ""),
    chartNoteDmi: zone => `Høyder i meter over laveste astronomiske tidevann (LAT), som er sjøkartnull. Tidene er lokal tid (${zone}).`,
    levelsTitle: "Referansenivåer", lvCol: "Høyde over LAT",
    lvNames: { HAT: "Høyeste astronomiske tidevann (HAT)", MHWS: "Middel springhøyvann", MHW: "Middel høyvann", MSL: "Middelvann", MLW: "Middel lavvann", MLWS: "Middel springlavvann", LAT: "Laveste astronomiske tidevann (LAT)" },
    aboutDmi: (c, years, date) => `
      <p>Alle tall for ${c === "fo" ? "Færøyene" : "Grønland"} kommer fra <b>tidevannstabellene til DMI</b> (Danmarks meteorologiske institutt) for ${years}, hentet ${date}.
         DMI beregner dem ut fra harmoniske tidevannskonstituenter som bygger på målt vannstand.${c === "gl" ? " Noen stasjoner på Grønland bygger bare på noen få måneders målinger; ved hvert sted står det hvor mange dagers målinger varselet bygger på." : ""}</p>
      <p>Høyvann og lavvann i tabellene er DMIs. Kurven følger DMIs varsel med 10 minutters intervall.
         Rundt nipptid tar DMI bare med vendepunkter der forskjellen er minst like stor som den viktigste soltidevannskomponenten (S2), så kurven kan stige og synke litt mellom høyvann og lavvann i tabellen.
         Der ett års tabell møter det neste årets, mangler DMIs tabeller vendepunktet som faller ved årsskiftet; det er hentet fra 10-minuttersvarselet.</p>
      <p>Høyder i meter over laveste astronomiske tidevann (LAT), som er sjøkartnull. Tidene er lokal tid med sommertid.
         DMI oppgir ${c === "fo" ? "Færøyene i UTC" : "Grønland i UTC−2"}; her er tidene regnet om til lokal tid.${c === "gl" ? " På Grønland er det Nuuk-tid, unntatt i Danmarkshavn (UTC) og Pituffik (UTC−4, om sommeren UTC−3)." : ""}</p>
      <p>Tabellene viser bare det astronomiske tidevannet. Vind, lufttrykk og strøm kan endre vannstanden betydelig.</p>
      <p><b>Ikke til navigasjon.</b> Bruk DMIs offisielle tabeller på <a href="https://www.dmi.dk/hav-og-is/temaforside-tidevand/tidevandstabeller" target="_blank" rel="noopener">dmi.dk</a>.
         Kilde: DMI. Basert på data fra DMI, videre bearbeidet. Lisens: <a href="https://creativecommons.org/licenses/by/4.0/deed.no" target="_blank" rel="noopener">CC BY 4.0</a>.</p>`,
    footerDmi: date => `Kilde for Færøyene og Grønland: DMI (Danmarks meteorologiske institutt), tidevannstabeller hentet ${date}. Basert på data fra DMI, videre bearbeidet. Lisens: <a href="https://creativecommons.org/licenses/by/4.0/deed.no" target="_blank" rel="noopener">CC BY 4.0</a>.`,
    footer: 'Kilde for Island: Den islandske kystvakten, sjømålingsavdelingen. Kart: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-bidragsytere</a>.'
  },

  // Faroese. A native speaker should read this over.
  fo: {
    locale: "fo-FO", decimal: ",", timeSep: ".", W: "V", at: "kl. ",
    longDay: t => { const d = new Date(t); return cap1(FO_WEEKDAYS[d.getUTCDay()]) + " " + d.getUTCDate() + ". " + FO_MONTHS[d.getUTCMonth()]; },
    shortDay: t => { const d = new Date(t); return cap1(FO_WD_SHORT[d.getUTCDay()]) + " " + d.getUTCDate() + "."; },
    wd: t => cap1(FO_WD_SHORT[new Date(t).getUTCDay()]),
    monthYear: t => { const d = new Date(t); return FO_MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear(); },
    fullDate: t => { const d = new Date(t); return d.getUTCDate() + ". " + FO_MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear(); },
    siteTitle: "Sjóvarfall við Ísland",
    subtitle: (n, c) => c === "is" ? `Flóð og fjøra á ${n} støðum eftir sjóvarfallstalvunum hjá íslendsku landhelgisgøsluni` : `Flóð og fjøra á ${n} støðum eftir sjóvarfallstalvunum hjá DMI (Danmarks Meteorologiske Institut)`,
    description: (n, c) => c === "is" ? `Sjóvarfallstalvur fyri ${n} havnir í Íslandi: flóð og fjøra, vatnstøða nú, kurvur og mánaðartalvur eftir íslendsku landhelgisgøsluni.` : `Sjóvarfallstalvur fyri ${n} støð ${c === "fo" ? "í Føroyum" : "í Grønlandi"}: flóð og fjøra, vatnstøða nú, kurvur og mánaðartalvur eftir DMI.`,
    homeTitle: (n, c) => `${I18N.fo.titles[c]} – sjóvarfallstalvur fyri ${n} ${c === "is" ? "havnir" : "støð"}`,
    language: "Mál",
    map: "Kort", mapAria: "Kort yvir støðini. Trýst ella klikk á ein prikk, ella vel eitt stað á listanum.", mapFail: "Kortið kundi ikki lesast inn.",
    rising: "stígandi", falling: "fallandi", risingLong: "Stígandi sjógvur", fallingLong: "Fallandi sjógvur", mainDots: "Størri prikkar: høvuðshavnir",
    place: "Stað",
    portTitle: p => "Flóð og fjøra – " + p.name,
    docTitle: p => "Sjóvarfall – " + p.name + " – " + I18N.fo.titles[p.c],
    refMain: "Høvuðshavn: tíðir og hæddir beint úr sjóvarfallstalvunum (talva I).",
    offset: min => !min ? "um somu tíð sum í" : dur(min, "t.", "min.") + (min < 0 ? " fyrr enn í" : " seinni enn í"),
    refSecondary: (p, off) => `Aukahavn, roknað út frá ${p.refName} við talvu II: flóð og fjøra ${off} ${p.refName}.`,
    timeOnly: "Talva II gevur her bara tíðarmun, ikki hædd.",
    nowLine: (rising, lvl) => ["Nú: ", rising ? "stígandi" : "fallandi", lvl == null ? "" : ` · vatnstøðan umleið ${lvl} m yvir kortnull`],
    noToday: "Eingin sjóvarfallsdáta fyri í dag.",
    gap: "Støðan er óviss: eitt flóð manglar í almennu talvunum um áramótini.", gapShort: "Manglar í almennu talvunum",
    osm: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-luttakarar</a>', zoomIn: "Stækka", zoomOut: "Minka",
    savedYes: l => `Goymt á hesum tóli: ${l}.`, savedNot: n => `${n}: lat tað upp eina ferð við netsambandi fyri at goyma tað.`, savedNone: "Einki er goymt á hesum tóli enn. Lat síðuna upp eina ferð við netsambandi.", retry: "Royn aftur", loadFailOffline: n => `${n}: talvurnar eru ikki á hesum tóli, og einki netsamband er. Knýt teg í netið og royn aftur.`, useList: "Vel eitt stað á listanum niðanfyri.", caveat: "Bert sjóvarfall: vindur og lufttrýst kunnu hækka ella lækka sjóvarmálið. Ikki ætlað til sigling.", evHead: "Flóð ▲ og fjøra ▼: tíð og hædd (m)", find: "Leita eftir stað", favs: "Míni støð", favLabel: "Goym í mínum støðum",
    mapTwoFingers: "Brúka tveir fingrar at flyta kortið", showTides: "Vís sjóvarfall",
    installTip: "Legg sjóvarfallið á heimaskíggjan: trýst á <b>Deil</b>-knøttin og vel „Add to Home Screen“ (ella „Føj til hjemmeskærm“). Tá virka talvurnar eisini uttan net.", close: "Lat aftur",
    nextHigh: "Næsta flóð", nextLow: "Næsta fjøra",
    today: "Í dag", tomorrow: "Í morgin", yesterday: "Í gjár",
    prevDay: "Dagin fyri", nextDay: "Dagin eftir", date: "Dagfesting", daysGroup: "Tal av døgum",
    days: ["1 dagur", "2 dagar", "3 dagar", "Vika"],
    chartNote: "Hædd í metrum yvir kortnull í íslendsku sjókortunum (nær miðal fjøru í stórstreymi). Tíðirnar eru íslendsk tíð: UTC, eingin summartíð.",
    chartHint: "Fær músina ella fingurin yvir kurvuna fyri at lesa hæddina.",
    noTables: "Ongar sjóvarfallstalvur fyri hesar dagarnar.",
    now: "Nú",
    chartAria: (p, t0, n) => `Vatnstøða – ${p.name}: ${I18N.fo.longDay(t0).toLowerCase()} og fram, ${n} ${n === 1 ? "dagur" : "dagar"}`,
    hw: "flóð", lw: "fjøra", HW: "Flóð", LW: "Fjøra",
    monthTitle: (p, m) => `Mánaðartalva fyri ${p.name}: ${m}`,
    month: "Mánaði", prevMonth: "Undanfarni mánaði", nextMonth: "Næsti mánaði", print: "Prenta",
    dayCol: "Dagur", evCol: "Tíð · hædd",
    monthAria: p => `Flóð (feitt) og fjøra – ${p.name}, hædd í metrum`,
    table2: "Miðalhæddir og munur (talva II)",
    diffCols: ["Stórstr. flóð", "Smástr. flóð", "Smástr. fjøra", "Stórstr. fjøra"],
    diffColsTitle: ["Miðal flóð í stórstreymi", "Miðal flóð í smástreymi", "Miðal fjøra í smástreymi", "Miðal fjøra í stórstreymi"],
    meanAt: (p, ref) => "Miðalhædd – " + (ref ? p.refName : p.name),
    diffFrom: p => "Hæddarmunur frá " + p.refName,
    timeDiff: "Tíðarmunur",
    timeDiffText: (p, off) => `Flóð og fjøra ${off} ${p.refName}`,
    thorNote: "Þorlákshöfn er ein høvuðshavn uttan aukahavnir í talvu II.",
    allTitle: "Alt Ísland nú",
    allCols: ["Stað", "Nú", "Næsta flóð", "Næsta fjøra"],
    allTime: (t, time, z = "", main = true) => `Støðan: ${I18N.fo.longDay(t).toLowerCase()} kl. ${time}${z}. ↑ stígandi, ↓ fallandi${main ? ", ● høvuðshavn" : ""}. Trýst á eitt stað fyri at síggja meira.`,
    groups: {
      reykjavik: "Suðvestur og vestur (høvuðshavn: Reykjavík)", thorlakshofn: "Suðurland",
      isafjordur: "Vestfirðir (høvuðshavn: Ísafjørður)", siglufjordur: "Norðurland (høvuðshavn: Siglufjørður)", djupivogur: "Eysturland (høvuðshavn: Djúpivogur)",
      "fo": "Føroyar", "gl-s": "Vesturgrønland sunnan fyri 65° N", "gl-m": "Vesturgrønland frá 65° N til Diskovíkina", "gl-n": "Diskovíkin og norðureftir", "gl-e": "Eysturgrønland"
    },
    aboutTitle: "Um dátuna",
    offlineTitle: "Nýt uttan net",
    installBtn: "Set upp sum app",
    offlineHtml: "<p>Lat síðuna upp eina ferð við netsambandi, so goymir tólið talvurnar fyri Ísland og Føroyar. Grønland verður goymt, tá ið tú hevur latið tað upp eina ferð. Set eisini síðuna upp sum app: tá er hon altíð við hond og verður verandi goymd (annars kann Safari á iPhone strika goymd dátu eftir nakrar vikur).</p><div class=\"steps\"><div class=\"os\" data-os=\"ios\"><h3>iPhone og iPad (Safari)</h3><ol><li>Lat <b>sjavarfoll.jaa.is</b> upp og bíða til síðan er innlisin.</li><li>Trýst á <b>Deil</b>-knøttin (ein fýrkantur við pílu upp).</li><li>Vel „Add to Home Screen“ (ella „Føj til hjemmeskærm“) og síðan „Add“.</li></ol><p>Royn tað: set flogstøðu til og lat kompassmerkið á heimaskíggjanum upp. Talvurnar virka, og kortið vísir eina einfalda strandlinju.</p></div><div class=\"os\" data-os=\"android\"><h3>Android (Chrome)</h3><ol><li>Lat <b>sjavarfoll.jaa.is</b> upp og bíða til síðan er innlisin.</li><li>Trýst á <b>⋮</b> ovast til høgru.</li><li>Vel „Install app“ ella „Add to Home screen“ (heitini eru eftir máli telefonarinnar).</li></ol><p>Royn tað: set flogstøðu til og lat kompassmerkið á heimaskíggjanum upp. Talvurnar virka, og kortið vísir eina einfalda strandlinju.</p></div><div class=\"os\" data-os=\"pc\"><h3>Telda (Chrome, Edge ella Safari)</h3><ol><li>Lat <b>sjavarfoll.jaa.is</b> upp og bíða til síðan er innlisin.</li><li>Chrome og Edge: klikk á innleggingarmerkið høgrumegin í adressustongini, ella á „Set upp sum app“ omanfyri.</li><li>Safari á Mac: vel File › „Add to Dock“.</li></ol><p>Royn tað: slóka netið og lat appina ella síðuna upp aftur. Talvurnar virka, og kortið vísir eina einfalda strandlinju.</p></div></div>", otherDevices: "Vís vegleiðing fyri onnur tól",
    about: (years) => `
      <p>Øll tøl koma úr <b>sjóvarfallstalvunum hjá íslendsku landhelgisgøsluni</b> (Landhelgisgæsla Íslands) fyri ${years}.
         Talva I gevur tíð og hædd fyri flóð og fjøru hvønn dag í árinum í fimm høvuðshavnum: Reykjavík, Ísafirði, Siglufirði, Djúpavogi og Þorlákshöfn.
         Talva II gevur tíðar- og hæddarmun fyri aukahavnir. Hæddin í aukahavnunum verður roknað millum muninum í stórstreymi og smástreymi eftir, hvussu stórt sjóvarfallið er í høvuðshavnini.</p>
      <p>Kurvan fylgir einari hálvari kosinusbylgju millum flóð og fjøru, eftir somu reglu sum talva III.
         Tølini fyri aukahavnir byggja á færri mátingar og eru ikki so neyv sum talva I.</p>
      <p>Talvurnar ganga út frá miðal lufttrýsti. Fellur lufttrýstið 10 hPa, stendur sjógvurin umleið 0,1 m hægri, og øvugt.
         Álandsvindur og lágtrýst hækka sjóvarmálið; frálandsvindur og hátrýst lækka tað.</p>
      <p>Fyri Hvammsfjarðarröst gevur talva II bara tíðarmun, so har verða tíðir vístar uttan hædd.
         Í almennu talvunum manglar flóðið í Þorlákshöfn um midnátt náttina til 1. januar 2027, tí tað fellur millum árini.</p>
      <p><b>Ikki ætlað til sigling.</b> Nýt almennu talvurnar á <a href="https://www.lhg.is/siglingaoryggi/sjavarfoll/" target="_blank" rel="noopener">lhg.is</a>.</p>`,
    and: "og",
    donate: 'Heimasíðan er ókeypis og uttan lýsingar. Stuðul er vælkomin: <a class="kofi" href="https://ko-fi.com/juliusa" target="_blank" rel="noopener"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2v2M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/></svg>Stuðla á Ko-fi</a>',
    contact: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg><span>Spurningar ella uppskot? Skriva til <a href="mailto:app@jaa.is?subject=Sj%C3%A1varf%C3%B6ll">app@jaa.is</a></span>',
    titles: { is: "Sjóvarfall við Ísland", fo: "Sjóvarfall í Føroyum", gl: "Sjóvarfall við Grønland" },
    countries: { is: "Ísland", fo: "Føroyar", gl: "Grønland" }, countryNav: "Land",
    allTitles: { is: "Alt Ísland nú", fo: "Allar Føroyar nú", gl: "Alt Grønland nú" },
    loading: "Lesi dátu…", loadFail: "Dátan kundi ikki lesast inn. Royn aftur.",
    refDmi: (p, zone, ser) => `Sjóvarfallsstøð hjá DMI. Tíðirnar eru staðartíð (${zone}).` + (ser ? ` Spádómurin byggir á ${ser[2]} dagar av mátingum (${ser[0] === ser[1] ? ser[0] : ser[0] + "–" + ser[1]}).` : ""),
    chartNoteDmi: zone => `Hædd í metrum yvir lægsta stjørnufrøðiliga sjóvarfall (LAT), sum er kortnull. Tíðirnar eru staðartíð (${zone}).`,
    levelsTitle: "Viðmiðunarhæddir", lvCol: "Hædd yvir LAT",
    lvNames: { HAT: "Hægsta stjørnufrøðiliga flóð (HAT)", MHWS: "Miðal flóð í stórstreymi", MHW: "Miðal flóð", MSL: "Miðal sjóvarmál", MLW: "Miðal fjøra", MLWS: "Miðal fjøra í stórstreymi", LAT: "Lægsta stjørnufrøðiliga fjøra (LAT)" },
    aboutDmi: (c, years, date) => `
      <p>Øll tøl fyri ${c === "fo" ? "Føroyar" : "Grønland"} koma úr <b>sjóvarfallstalvunum hjá DMI</b> (Danmarks Meteorologiske Institut) fyri ${years}, heintaðar ${date}.
         DMI roknar tær út frá harmoniskum sjóvarfallsliðum, sum byggja á mátaða vatnstøðu.${c === "gl" ? " Summar støðir í Grønlandi byggja bara á fáar mánaðir av mátingum; við hvørt stað stendur, hvussu nógvar dagar spádómurin byggir á." : ""}</p>
      <p>Flóð og fjøra í talvunum eru tey, sum DMI gevur upp. Kurvan fylgir spádóminum hjá DMI við 10 minuttum millum hvørt virði.
         Í smástreymi tekur DMI bara við vendipunkt, har munurin er í minsta lagi so stórur sum høvuðssólarliðurin (S2), so kurvan kann stíga og falla eitt sindur millum flóð og fjøru í talvuni.
         Har talvan fyri eitt ár møtir talvuni fyri næsta ár, manglar vendipunktið, sum fellur um áramótini; tað er tikið úr 10-minuttaspádóminum.</p>
      <p>Hædd í metrum yvir lægsta stjørnufrøðiliga sjóvarfall (LAT), sum er kortnull. Tíðirnar eru staðartíð við summartíð.
         DMI gevur ${c === "fo" ? "Føroyar upp í UTC" : "Grønland upp í UTC−2"}; her eru tíðirnar umroknaðar til staðartíð.${c === "gl" ? " Í Grønlandi er tað Nuuk-tíð, uttan í Danmarkshavn (UTC) og Pituffik (UTC−4, um summarið UTC−3)." : ""}</p>
      <p>Talvurnar vísa bara tað stjørnufrøðiliga sjóvarfallið. Vindur, lufttrýst og streymur kunnu broyta vatnstøðuna munandi.</p>
      <p><b>Ikki ætlað til sigling.</b> Nýt almennu talvurnar hjá DMI á <a href="https://www.dmi.dk/hav-og-is/temaforside-tidevand/tidevandstabeller" target="_blank" rel="noopener">dmi.dk</a>.
         Kelda: DMI. Grundað á dátu frá DMI, sum síðani er viðgjørd. Loyvi: <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.</p>`,
    footerDmi: date => `Kelda fyri Føroyar og Grønland: DMI (Danmarks Meteorologiske Institut), sjóvarfallstalvur heintaðar ${date}. Grundað á dátu frá DMI, sum síðani er viðgjørd. Loyvi: <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.`,
    footer: 'Kelda fyri Ísland: Íslendska landhelgisgøslan, sjómátingar- og siglingartrygdardeildin. Kort: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-luttakarar</a>.'
  }
};

// Date helpers for the languages that use the browser's own names (all but Icelandic).
for (const [code, T] of Object.entries(I18N)) {
  if (T.longDay) continue; // Icelandic and Faroese have their own
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const f = o => new Intl.DateTimeFormat(T.locale, { timeZone: "UTC", ...o });
  const fLong = f({ weekday: "long", day: "numeric", month: "long" });
  const fShort = f({ weekday: "short", day: "numeric" });
  const fWd = f({ weekday: "short" });
  const fMonth = f({ month: "long", year: "numeric" });
  const fDate = f({ day: "numeric", month: "long", year: "numeric" });
  T.longDay = t => cap(fLong.format(t));
  T.shortDay = t => cap(fShort.format(t));
  T.wd = t => cap(fWd.format(t));
  T.monthYear = t => fMonth.format(t);
  T.fullDate = t => fDate.format(t);
}

