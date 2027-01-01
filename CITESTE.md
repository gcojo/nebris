# Nebris, sursa site-ului

Site static. Paginile se fac la build din componente React (`src/components`), deci textul există și fără JavaScript. În browser ajunge un singur script mic (`src/client`, circa 5 KB comprimat), pentru meniu și mișcare. Ce se publică este folderul `dist`. Pașii de publicare sunt în `PUBLICARE.md`.

## Comenzi

    npm install          # o singură dată
    npm run dev          # site-ul pe http://localhost:5173, se reface când salvezi
    npm run build        # rezultatul complet în dist; la final, lista cu ce mai lipsește
    npm run preview      # dist, pe http://localhost:4173, exact ca pe găzduire
    npm run poze         # adaugă poze noi pe pagina Lucrări (vezi mai jos)
    npm test             # testele automate (Playwright), pe build și pe dev
    npm run capturi -- capturi/acum      # capturi ale ambelor pagini la 5 lățimi
    npm run lighthouse -- eticheta       # scorurile Lighthouse pe mobil (cu npm run preview pornit)

## Ce schimbi și unde

| Ce | Unde |
|---|---|
| Telefon, WhatsApp, email, oraș, firmă, **domeniu**, video | `public/config.js` |
| Pozele de pe pagina Lucrări | `public/piese.js` și `public/poze` (sau `npm run poze`) |
| Texte: ce printăm, pașii, întrebările și răspunsurile | `src/continut.ts` |
| Pagina de confidențialitate | `src/components/pagini-simple.tsx` |
| Titlul și descrierea fiecărei pagini (Google, distribuire) | `src/randare.tsx` |

După orice schimbare: `npm run build`, apoi publici din nou folderul `dist`.

**Ce lipsește nu apare.** Dacă un număr sau emailul e gol în `config.js`, butoanele și rândurile lui dispar din varianta publicată. În `npm run dev` apar cu linie punctată. Întrebările fără răspuns sunt scoase la build. Build-ul afișează cu galben tot ce lipsește.

## Poze noi pe pagina Lucrări

1. Pune pozele (JPG sau PNG, direct din telefon) în folderul `poze-noi`. Poți folosi și alt folder: `npm run poze -- D:\Poze\atelier`.
2. `npm run poze`. Pentru fiecare poză, comanda:
   - o întoarce după cum a fost ținut telefonul;
   - șterge datele ascunse (locația GPS, modelul telefonului, data);
   - o micșorează la cel mult 2000 px și o salvează ca WebP în `public/poze`;
   - o adaugă la sfârșitul listei din `public/piese.js`.

   Originalele rămân neatinse. Folderul `poze-noi` nu intră în git și nu se publică.
3. Deschide `public/piese.js` și scrie la fiecare poză nouă ce se vede în ea (`alt`). Textul nu apare pe site, dar îl aud cei care folosesc un cititor de ecran.
4. `npm run build` face singur mărimile pentru telefon și calculator, în AVIF și WebP (`public/poze/gen`). Prima dată durează câteva minute, apoi se refac doar pozele schimbate.

Ordinea din `piese.js` e ordinea de pe pagină. Ca să scoți o poză, ștergi rândul ei. Pozele HEIC de la iPhone nu se pot citi: pe iPhone alegi Setări › Cameră › Formate › Cel mai compatibil.

## Fundalul cu munți

- `unelte/relief.py` desenează peisajul, strat cu strat. Din folderul proiectului: `python unelte/relief.py mare 31`, apoi `tel 31` și `contact 31`. Are nevoie de Python cu numpy, numba și pillow.
- `unelte/animatie.py` face datele pentru fundalul viu: muntele crește, iar duza merge pe ultimul strat și îl luminează (`python unelte/animatie.py mare 31`, apoi `tel 31`). Rulează-l din nou doar după ce schimbi peisajul.
- Animația pornește după încărcarea paginii. Nu pornește cu „reduce motion”, cu economie de date sau fără WebGL; atunci rămâne imaginea.
- **Video cu imprimanta:** pune fișierul (MP4, ideal sub 6 MB, 1280 px lățime, 10–20 secunde, fără sunet) în `public/poze`, de exemplu `public/poze/imprimanta.mp4`, și scrie în `config.js`: `video: "poze/imprimanta.mp4"`. Cât timp câmpul e gol, rămâne peisajul.

## Cum e făcut

- `src/randare.tsx`: lista paginilor și ce conține fiecare
- `src/components`: secțiunile, câte un fișier pe bucată
- `src/client`: scriptul din browser (meniul, bara de sus, desenul din straturi, fundalul viu)
- `unelte/pagini.ts`: pluginul Vite care face paginile, `sitemap.xml`, `robots.txt`, `404.html` și `_headers`
- `unelte/imagini.ts`: variantele AVIF și WebP
- `teste`: testele Playwright

Fonturile sunt locale (Cormorant Garamond și Jost, licențele în `public/licente`). Site-ul nu încarcă nimic de pe alte site-uri și nu folosește cookie-uri.
