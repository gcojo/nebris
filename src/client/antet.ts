/* Bara de sus: fundal după primii pași de derulare și secțiunea curentă subliniată.
   Meniul de pe telefon este un <dialog> nativ. */

export function pornesteAntet() {
  const antet = document.getElementById("antet")
  if (!antet) return
  const jos = () => antet.toggleAttribute("data-jos", scrollY > 80)
  jos()
  addEventListener("scroll", jos, { passive: true })

  // Pe pagina principală: care secțiune e acum la mijlocul ecranului
  const legaturi = [...antet.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]')]
  const sectiuni = legaturi.map((a) => document.querySelector(a.hash)).filter((s): s is Element => !!s)
  if (!sectiuni.length) return
  const obs = new IntersectionObserver((intrari) => {
    for (const x of intrari) {
      const a = legaturi.find((l) => l.hash === "#" + x.target.id)
      if (!a) continue
      if (x.isIntersecting) { legaturi.forEach((l) => l.removeAttribute("aria-current")); a.setAttribute("aria-current", "true") }
      else if (a.getAttribute("aria-current") === "true") a.removeAttribute("aria-current")
    }
  }, { rootMargin: "-45% 0px -54% 0px" })
  sectiuni.forEach((s) => obs.observe(s))
}

export function pornesteMeniu() {
  const meniu = document.getElementById("meniu") as HTMLDialogElement | null
  if (!meniu) return
  // Browserele fără „commandfor”: deschidem și închidem noi
  if (!("command" in HTMLButtonElement.prototype)) {
    document.querySelectorAll<HTMLButtonElement>('button[commandfor="meniu"]').forEach((b) =>
      b.addEventListener("click", () => (b.getAttribute("command") === "close" ? meniu.close() : meniu.showModal())),
    )
  }
  // O legătură din meniu îl închide, apoi pagina merge la secțiune
  meniu.addEventListener("click", (e) => {
    if ((e.target as Element).closest("a")) meniu.close()
    // Clic pe fundal, în afara conținutului: închide
    else if (e.target === meniu) meniu.close()
  })
  // Dacă ecranul se lărgește (telefonul întors), meniul de telefon nu mai are rost
  matchMedia("(min-width: 768px)").addEventListener("change", (m) => m.matches && meniu.close())
}

/* Bara de jos de pe telefon se retrage cât timp butoanele mari sunt pe ecran */
export function pornesteBara() {
  const bara = document.getElementById("bara-telefon")
  if (!bara) return
  const tinte = [document.getElementById("intrare-actiuni"), document.getElementById("contact")].filter((e): e is HTMLElement => !!e)
  const vazute = new Set<Element>()
  const obs = new IntersectionObserver((l) => {
    l.forEach((x) => (x.isIntersecting ? vazute.add(x.target) : vazute.delete(x.target)))
    const ascunde = vazute.size > 0
    bara.toggleAttribute("data-ascunsa", ascunde)
    // Nici tastatura nu trebuie să ajungă la butoane ascunse
    bara.toggleAttribute("inert", ascunde)
  })
  tinte.forEach((e) => obs.observe(e))
}
