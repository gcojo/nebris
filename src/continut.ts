/* Textele care se schimbă cel mai des, într-un singur loc.
   Ce lipsește se scrie LIPSA: apare ca [DE COMPLETAT] în npm run dev
   și este scos din varianta publicată (build-ul te anunță). */

// Ce printăm. Al treilea text e mesajul de WhatsApp trimis când apeși pe rând.
export const FELURI = [
  ["Piese de schimb", "S-a rupt ceva și nu mai găsești piesa. Pornim de la cea veche sau de la măsuri.", "Bună ziua. Am nevoie de o piesă de schimb. Vă trimit o poză cu ea."],
  ["Prototipuri", "Ții ideea în mână înainte să o faci mai departe.", "Bună ziua. Aș vrea să printez un prototip."],
  ["Decorațiuni și lămpi", "Pentru casă, în forma și mărimea pe care le vrei.", "Bună ziua. Aș vrea o decorațiune sau o lampă printată."],
  ["Machete", "Pentru școală, pentru un proiect sau pentru o prezentare.", "Bună ziua. Aș vrea să printez o machetă."],
  ["Cadouri", "Un lucru gândit pentru un singur om.", "Bună ziua. Aș vrea un cadou printat la comandă."],
  ["Cranii și trofee", "Pentru vânători și taxidermiști. Sunt printate, nu os adevărat.", "Bună ziua. Aș vrea să printez o parte de craniu pentru un trofeu."],
] as const

export const PASI = [
  ["Ne scrii ideea", "O poză, o schiță sau câteva cuvinte. Atât e destul ca să începem."],
  ["Stabilim dimensiunea și prețul", "Le știi înainte să pornim printarea."],
  ["Printăm și finisăm", "Piesa iese din imprimantă și trece prin mâna noastră."],
  ["Primești piesa", "Gata de folosit sau de pus la locul ei."],
] as const

// Conversația de exemplu. true = vizitatorul, false = Nebris.
export const CONVERSATIE = [
  [true, "Bună ziua. Mi s-a rupt o piesă de la un sertar. O puteți face din nou?"],
  [false, "Bună ziua. Ne trimiți o poză cu ea și lungimea, în milimetri?"],
  [true, "Da, le trimit acum."],
  [false, "Mulțumim. Revenim cu dimensiunea și prețul."],
] as const

// răspuns: ce știm sigur. completare: ce lipsește încă (apare doar când e scris).
export const INTREBARI: { q: string; raspuns?: string; completare?: string }[] = [
  { q: "Din ce material sunt piesele?", raspuns: "PLA sau PETG." },
  { q: "Ce dimensiuni puteți face?", raspuns: "Mărimea o stabilim împreună, pentru fiecare piesă.", completare: "Dimensiunea maximă: 25 × 25 × 25 cm." },
  { q: "Cât durează o comandă?", raspuns: "Între 3 și 7 zile." },
  { q: "Cum livrați?", raspuns: "Prin curier sau cu ridicare personală, din București." },
  { q: "Faceți și piese personalizate?", raspuns: "Da. Fiecare piesă se face la comandă. Ne scrii ideea, iar noi îți spunem dacă se poate printa." },
]
