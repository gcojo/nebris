/* Butonul rotunjit Nebris. Pe site toate butoanele sunt legături (<a>). */
import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import type { Legatura } from "@/lib/contact"
import { cn } from "@/lib/utils"

export const stilButon = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-base font-medium tracking-[0.02em] whitespace-nowrap transition-[background-color,color,transform] duration-300 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[.98] [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/88",
        // Fără estompare în spate: pe telefon costă mult la desenare, peste peisajul mare
        sticla: "bg-foreground/16 text-foreground hover:bg-foreground/26",
        fildes: "bg-foreground text-background hover:bg-foreground/85",
        ghost: "hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        default: "h-13 px-7",
        sm: "h-11 px-5",
        lg: "h-14 px-7 sm:min-w-48 sm:px-8",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
)

type Props = Omit<ComponentProps<"a">, "href"> & VariantProps<typeof stilButon> & { href: string; lipsa?: boolean }

export function Buton({ className, variant, size, lipsa, ...rest }: Props) {
  return <a data-lipsa={lipsa || undefined} className={cn(stilButon({ variant, size }), className)} {...rest} />
}

/* Buton de contact: dacă legătura lipsește (null), nu desenăm nimic. */
export function ButonContact({ legatura, ...rest }: Omit<Props, "href" | "lipsa"> & { legatura: Legatura }) {
  if (!legatura) return null
  const extern = legatura.href.startsWith("https://")
  return <Buton href={legatura.href} lipsa={legatura.lipsa} {...(extern ? { target: "_blank", rel: "noopener" } : {})} {...rest} />
}
