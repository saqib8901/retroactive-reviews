import { cn } from "@/lib/utils";

export function SectionHeading({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      className={cn("text-sm font-medium text-zinc-500 dark:text-zinc-400", className)}
      {...props}
    />
  );
}
