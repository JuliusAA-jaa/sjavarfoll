# Sjávarföll við Ísland

Flóð og fjara á 50 stöðum við Ísland, úr sjávarfallatöflum Landhelgisgæslu Íslands (Tafla I og II).
Vefur: https://sjavarfoll.jaa.is

- `index.html`, `app.js`: síðan
- `i18n.js`: allir textar á íslensku, ensku, þýsku, frönsku og norsku (`?lang=is|en|de|fr|nb`)
- `data.js`: öll gögnin, búin til með `tools/parse.mjs` (ekki breyta í höndunum)
- `tools/parse.mjs`: les PDF-töflur LHG. Leiðbeiningar efst í skránni; PDF- og textaskrár fara í möppuna `work/` (fer hvorki í git né á vefinn).
- `tools/serve.mjs`: prufuþjónn, `node tools/serve.mjs` og opna http://localhost:8790

Birting: `npx wrangler deploy` (Cloudflare, sjavarfoll.jaa.is).
