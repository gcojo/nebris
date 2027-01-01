/* Fundalul primei secțiuni: munții printați strat cu strat. */
export function Peisaj() {
  return (
    <div aria-hidden className="peisaj absolute inset-0 -z-10">
      <picture>
        <source media="(max-width: 1023px) and (orientation: portrait)" srcSet="/poze/relief-telefon.webp" />
        <img src="/poze/relief.webp" alt="" width={2560} height={1440} fetchPriority="high" />
      </picture>
    </div>
  )
}
