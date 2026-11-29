import { cva } from 'class-variance-authority'

export const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold transition-colors whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'bg-primary-solid/10 text-primary-solid',
        solid: 'bg-primary-solid text-primary-foreground',
        success: 'bg-success/12 text-success',
        warning: 'bg-gold/15 text-gold-foreground',
        destructive: 'bg-destructive/12 text-destructive',
        gold: 'bg-gold/15 text-[#8a6d00]',
        muted: 'bg-muted text-muted-foreground',
        outline: 'border border-input text-foreground'
      }
    },
    defaultVariants: { variant: 'default' }
  }
)
