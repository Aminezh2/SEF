"use client";

import Link from "next/link";
import { Container } from "@/components/site/container";
import { Brand } from "@/components/site/brand";
import { ModeToggle } from "@/components/site/mode-toggle";
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <Brand />
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <Link className="hover:text-foreground transition-colors" href="/programs">
              Programs
            </Link>
            <Link className="hover:text-foreground transition-colors" href="/questionnaire">
              Personalized Path
            </Link>
            <Link className="hover:text-foreground transition-colors" href="/advisor">
              AI Advisor
            </Link>
            <Link className="hover:text-foreground transition-colors" href="/admin/login">
              Admin
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ModeToggle />
          <Button asChild variant="outline" className="hidden sm:inline-flex">
            <Link href="/programs">Explore Programs</Link>
          </Button>
          <Button asChild variant="brand">
            <Link href="/questionnaire">Get Personalized AI Path</Link>
          </Button>
        </div>
      </Container>
    </header>
  );
}

