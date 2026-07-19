import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        primary:
          "rounded-full bg-zinc-900 text-white hover:opacity-90 active:scale-[0.98] dark:bg-zinc-50 dark:text-zinc-900",
        secondary:
          "rounded-full border border-zinc-300 text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-900",
        link: "underline underline-offset-4 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50",
      },
      size: {
        default: "px-5 py-2.5 text-sm font-medium",
        sm: "px-4 py-2 text-sm font-medium",
        link: "",
      },
    },
    compoundVariants: [{ variant: "link", size: ["default", "sm"], className: "px-0 py-0" }],
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

type ButtonProps = React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}
