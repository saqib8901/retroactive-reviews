import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const cardVariants = cva("", {
  variants: {
    variant: {
      glass: "rounded-2xl border backdrop-blur-[15px]",
      "glass-solid": "rounded-2xl border backdrop-blur-md",
      outline: "rounded-xl border border-zinc-200 dark:border-zinc-800",
    },
    interactive: {
      true: "transition-transform duration-200 hover:scale-[1.02]",
      false: "",
    },
  },
  defaultVariants: {
    variant: "glass-solid",
    interactive: false,
  },
});

type CardProps = React.ComponentProps<"div"> & VariantProps<typeof cardVariants>;

export function Card({ className, variant, interactive, style, ...props }: CardProps) {
  const glassStyle =
    variant === "glass"
      ? { backgroundColor: "var(--glass-bg)", borderColor: "var(--glass-border)", ...style }
      : variant === "glass-solid" || variant === undefined
        ? {
            backgroundColor: "var(--glass-bg-solid)",
            borderColor: "var(--glass-border-solid)",
            ...style,
          }
        : style;

  return (
    <div
      className={cn(cardVariants({ variant, interactive }), "p-4", className)}
      style={glassStyle}
      {...props}
    />
  );
}
