import * as React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Brand({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Link>, "href">) {
  return (
    <Link
      {...props}
      href="/"
      className={cn(
        "inline-flex items-center gap-2 font-semibold tracking-tight text-foreground",
        className,
      )}
    >
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card shadow-sm">
        <Sparkles className="h-4 w-4 text-brand" aria-hidden="true" />
      </span>
      <span className="text-sm sm:text-base">AI Professional Education</span>
    </Link>
  );
}

