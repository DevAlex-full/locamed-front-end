import { cva } from "class-variance-authority"

// Estilos do badge separados do componente para que o arquivo do componente
// exporte apenas componentes (regra react-refresh/only-export-components).
export const badgeVariants = cva(
  "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium transition-colors border",
  {
    variants: {
      variant: {
        success: "bg-emerald-50 text-emerald-700 border-emerald-200",
        warning: "bg-amber-50 text-amber-700 border-amber-200",
        error: "bg-red-50 text-red-700 border-red-200",
        neutral: "bg-slate-50 text-slate-600 border-slate-200",
        primary: "bg-brand-navy text-white border-brand-navy",
        outline: "bg-transparent text-brand-slate border-slate-200",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
)
