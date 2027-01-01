// Atributele pentru butoanele care deschid și închid <dialog> fără JavaScript
// (Invoker Commands). React le trimite mai departe, dar tipurile nu le știu încă.
import "react"
declare module "react" {
  interface ButtonHTMLAttributes<T> {
    commandfor?: string
    command?: "show-modal" | "close" | "request-close" | (string & {})
  }
}
