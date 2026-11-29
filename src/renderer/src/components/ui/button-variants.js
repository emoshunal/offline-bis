import { cva } from 'class-variance-authority'

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:size-4 [&_svg]:shrink-0 select-none',
  {
    variants: {
      variant: {
        default: 'bg-primary-solid text-primary-foreground shadow-sm shadow-primary-solid/25 hover:bg-primary-solid/90 hover:shadow-md hover:shadow-primary-solid/30',
        destructive: 'bg-destructive text-destructive-foreground shadow-sm shadow-destructive/25 hover:bg-destructive/90',
        gold: 'bg-gold text-gold-foreground shadow-sm hover:bg-gold/90',
        outline: 'border border-input bg-card text-foreground hover:bg-subtle hover:text-subtle-foreground hover:border-primary-solid/30',
        subtle: 'bg-subtle text-subtle-foreground hover:bg-primary-solid/10',
        ghost: 'text-foreground hover:bg-subtle hover:text-subtle-foreground',
        link: 'text-primary-solid underline-offset-4 hover:underline'
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 px-3 text-xs',
        lg: 'h-12 px-6 text-base',
        xl: 'h-14 px-8 text-base',
        icon: 'size-10',
        'icon-sm': 'size-9'
      }
    },
    defaultVariants: { variant: 'default', size: 'default' }
  }
)
