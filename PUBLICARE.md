# Cum pui site-ul Nebris pe internet

Recomandare: **Cloudflare Pages**, planul gratuit.

De ce:
- Condițiile Cloudflare nu interzic site-urile de firmă pe planul gratuit. Interzic doar colectarea datelor de card pe un site gratuit, iar Nebris nu are plăți.
- Traficul pentru un site static e nelimitat, iar certificatul (https) e inclus.
- Se publică trăgând un folder cu mouse-ul, fără programe în plus.
- Citește fișierul `_headers` pe care build-ul îl pune în `dist`: cache lung pentru imagini și reguli stricte de securitate.

Alternativele verificate (ianuarie 2027):
- **GitHub Pages**: regulile lui spun că nu e pentru afaceri online.
- **Vercel Hobby**: doar pentru uz necomercial.
- **Netlify Free**: permis pentru firme, dar are 300 de „credite” pe lună. Fiecare publicare și fiecare GB de trafic consumă din ele, iar când se termină, site-ul se oprește până luna viitoare.

Limite Cloudflare Pages de reținut (documentația din noiembrie 2026):
- prin tragere cu mouse-ul: cel mult 1.000 de fișiere și 25 MB pe fișier (site-ul are acum circa 150 de fișiere);
- un proiect creat prin tragere nu mai poate fi legat mai târziu de git (se poate face un proiect nou oricând);
- Cloudflare recomandă acum „Workers” pentru proiecte noi, dar Pages rămâne documentat și funcționează. Pentru tragere cu mouse-ul, Pages e cel mai simplu.

Verifică din nou condițiile înainte să publici: <https://www.cloudflare.com/terms/> și <https://developers.cloudflare.com/pages/platform/limits/>.

---

## O singură dată: pregătirea

1. **Completează `public/config.js`**: telefonul, WhatsApp (dacă e alt număr), emailul, orașul, datele firmei. Domeniul îl pui după pasul 4.
2. **Completează răspunsurile** din `src/continut.ts` (materiale, termene, livrare) și cele două locuri din pagina de confidențialitate (`src/components/pagini-simple.tsx`).
3. Într-un terminal, în folderul `sursa`:

       npm install
       npm run build

   La final, build-ul listează cu galben tot ce mai lipsește. Când lista e goală, site-ul e gata.
4. Rezultatul e folderul **`dist`**. Pe el îl publici.

## Prima publicare

1. Fă-ți cont pe <https://dash.cloudflare.com/sign-up> (email și parolă; nu cere card pentru planul gratuit).
2. În panou: **Workers & Pages** → **Create application** → fila **Pages** → **Upload assets** (la unele conturi se numește „Drag and drop your files”).
3. Numele proiectului: de exemplu `nebris`. Din el se face adresa de probă, `nebris.pages.dev` (dacă numele e luat, alege altul).
4. Trage folderul **`dist`** (nu folderul `sursa`) în fereastră și apasă **Deploy site**.
5. În câteva secunde, site-ul e la `https://nebris.pages.dev`. Deschide-l pe telefon și verifică butoanele Sună și WhatsApp.

## Domeniul propriu (de exemplu nebris.ro)

Pentru asta trebuie cumpărat un domeniu, de la orice registrator .ro. Costă câțiva zeci de lei pe an și se plătește separat de Cloudflare.

1. În proiectul din Cloudflare: **Custom domains** → **Set up a custom domain** → scrie domeniul.
2. Cloudflare îți arată ce înregistrare DNS să adaugi (de obicei un `CNAME` spre `nebris.pages.dev`). O adaugi în panoul registratorului. Dacă muți DNS-ul la Cloudflare, o face singur.
3. După ce domeniul merge, scrie-l în `public/config.js` la `domeniu` (cu `https://`), rulează din nou `npm run build` și publică din nou (pașii de mai jos). Abia atunci apar adresele canonice, `sitemap.xml` și imaginea de distribuire pentru Facebook și WhatsApp.
4. Opțional: trimite `https://domeniul-tau.ro/sitemap.xml` în Google Search Console.

## Când schimbi ceva

1. Schimbi textul, numărul sau pozele (pentru poze: `npm run poze`, vezi `CITESTE.md`).
2. `npm run build`
3. În Cloudflare: proiectul → **Create deployment** (sau „Upload new version”) → tragi din nou folderul `dist`.

Versiunile vechi rămân în listă, iar la nevoie poți reveni la una cu un clic (**Rollback**).

## Ce să nu faci

- Nu activa „Web Analytics” sau alte servicii de măsurare. Pagina de confidențialitate spune că site-ul nu urmărește vizitatorii.
- Nu urca folderul `sursa`, `node_modules` sau `poze-noi`: în `poze-noi` stau pozele originale, cu locația GPS în ele.
