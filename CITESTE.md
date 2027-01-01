# Nebris, sursa site-ului

Site static: Vite, React, TypeScript, Tailwind 4 și componente shadcn/ui. Ce se publică este folderul `dist` după `npm run build` (în arhivă, folderul `site`).

- Telefon, WhatsApp, email, oraș, firmă: `public/config.js`
- Pozele de pe pagina Lucrări: `public/piese.js` și `public/poze`
- Paginile: `src/main.tsx` alege între pagina principală și Lucrări; `lucrari.html` se face singur la build, din `vite.config.ts`
- Fundalul cu munți printați: `unelte/relief.py` (Python cu numpy, numba, pillow). Din folderul proiectului: `python unelte/relief.py mare 31`, apoi `tel 31` și `contact 31`

    npm install
    npm run dev      # pagina principală, în timp ce lucrezi
    npm run build    # rezultatul complet, în dist

În publicare, `config.js` și `piese.js` se pot schimba direct, fără build.
