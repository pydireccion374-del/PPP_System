import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-[hsl(var(--color-rejected))] text-primary-foreground hover:bg-[hsl(var(--color-rejected))]/80",
        outline: "text-foreground",
        success:
          "border-transparent bg-[hsl(var(--color-approved))] text-primary-foreground hover:bg-[hsl(var(--color-approved))]/80",
        warning: 
          "border-transparent bg-[hsl(var(--color-modification))] text-primary-foreground hover:bg-[hsl(var(--color-modification))]/80",
        pending:
          "border-transparent bg-[hsl(var(--color-pending))] text-primary-foreground hover:bg-[hsl(var(--color-pending))]/80",
        "in-review":
          "border-transparent bg-[hsl(var(--color-in-review))] text-primary-foreground hover:bg-[hsl(var(--color-in-review))]/80",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
