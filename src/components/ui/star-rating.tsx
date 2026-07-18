import { cva } from "class-variance-authority";
import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

interface StarRatingProps {
  ratingScale: number;
  value?: number;
  readonly?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  starClassName?: string;
  buttonClassName?: string;
  onRatingChange?: (rating: number) => void;
}

const starRatingVariants = cva("transition-all duration-150", {
  variants: {
    size: {
      sm: "size-3.5",
      md: "size-5",
      lg: "size-8",
      xl: "size-11",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export function StarRating({
  ratingScale,
  value,
  readonly,
  size = "md",
  className,
  starClassName,
  buttonClassName,
  onRatingChange,
}: StarRatingProps) {
  function handleClick(index: number) {
    if (readonly) return;
    onRatingChange?.(index + 1);
  }

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {Array.from({ length: ratingScale }).map((_, index) => {
        const n = index + 1;
        return (
          <button
            key={index}
            type="button"
            disabled={readonly}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            onClick={() => handleClick(index)}
            className={cn(
              "group rounded-full p-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current disabled:cursor-default",
              buttonClassName,
            )}
          >
            <Star
              data-slot="star"
              className={cn(
                starRatingVariants({ size }),
                {
                  "fill-current": value != null && index < value,
                  "group-hover:scale-110": !readonly,
                },
                starClassName,
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
