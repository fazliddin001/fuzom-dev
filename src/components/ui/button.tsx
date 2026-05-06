import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B4FF] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[rgba(0,180,255,0.12)] border border-[rgba(0,180,255,0.4)] text-[#00B4FF] hover:bg-[rgba(0,180,255,0.18)] hover:border-[rgba(0,180,255,0.7)] hover:shadow-[0_0_20px_rgba(0,180,255,0.25)] hover:-translate-y-px active:scale-[0.97]",
        destructive:
          "bg-[rgba(255,59,59,0.12)] border border-[rgba(255,59,59,0.4)] text-[#FF3B3B] hover:bg-[rgba(255,59,59,0.18)] hover:border-[rgba(255,59,59,0.7)]",
        outline:
          "border border-[rgba(0,180,255,0.2)] bg-transparent text-[#8BA5C8] hover:border-[rgba(0,180,255,0.4)] hover:text-[#00B4FF] hover:bg-[rgba(0,180,255,0.06)]",
        secondary:
          "bg-[rgba(13,18,37,0.8)] border border-[rgba(0,180,255,0.12)] text-[#8BA5C8] hover:bg-[rgba(13,18,37,1)] hover:border-[rgba(0,180,255,0.25)] hover:text-[#F0F6FF]",
        ghost:
          "text-[#8BA5C8] hover:bg-[rgba(0,180,255,0.06)] hover:text-[#00B4FF]",
        link: "text-[#00B4FF] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-lg px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
