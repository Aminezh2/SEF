import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Timer,
} from "lucide-react";
import { Container } from "@/components/site/container";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  return (
    <div className="bg-background">
      <section className="relative overflow-hidden border-b border-border/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(900px circle at 20% 20%, hsl(var(--brand) / 0.20), transparent 55%), radial-gradient(700px circle at 80% 30%, hsl(var(--brand) / 0.14), transparent 60%), radial-gradient(800px circle at 50% 90%, hsl(var(--foreground) / 0.08), transparent 60%)",
          }}
        />

        <Container className="relative py-16 md:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                Premium MIT-style professional education, AI-native.
              </div>
              <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">
                Master Generative and Agentic AI for the Future
              </h1>
              <p className="text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl">
                A modern, enterprise-grade curriculum for builders and leaders, from foundations to governance and strategy.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild variant="brand" size="lg">
                  <Link href="/programs">
                    Explore Programs <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/questionnaire">Get Personalized AI Path</Link>
                </Button>
              </div>
              <div className="grid gap-3 pt-4 sm:grid-cols-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Timer className="h-4 w-4" aria-hidden="true" />
                  8 modules
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Governance-first
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  Strategy capstone
                </div>
              </div>
            </div>

            <Card className="relative overflow-hidden bg-card/60 backdrop-blur">
              <CardHeader>
                <CardTitle>What you get</CardTitle>
                <CardDescription>
                  A professional roadmap personalized to your goals and technical level.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  "Module recommendations and progression path",
                  "Skill gaps and prerequisites, clearly mapped",
                  "AI Advisor for module and career questions",
                  "Admin-ready analytics foundation",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-brand" aria-hidden="true" />
                    <span className="text-muted-foreground">{item}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </Container>

        <div className="border-t border-border/60">
          <Container className="py-14 md:py-20">
            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>About the program</CardTitle>
                  <CardDescription>Built for the realities of AI in organizations.</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground leading-relaxed">
                  Learn the full lifecycle: foundations, platforms, integration, security, governance, and strategy.
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Premium experience</CardTitle>
                  <CardDescription>Modern UI with smooth interactions.</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground leading-relaxed">
                  Responsive, accessible, and engineered for scale with Next.js, FastAPI, Postgres, and RAG.
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Outcome driven</CardTitle>
                  <CardDescription>Go from pilots to measurable impact.</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground leading-relaxed">
                  Choose architectures, reduce risk, and put monitoring and compliance into practice.
                </CardContent>
              </Card>
            </div>
          </Container>
        </div>

        <div className="border-t border-border/60">
          <Container className="py-14 md:py-20">
            <Card className="overflow-hidden bg-card/60 backdrop-blur">
              <div className="grid gap-8 p-8 md:grid-cols-2 md:p-10">
                <div className="space-y-3">
                  <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
                    Get a personalized learning plan
                  </h2>
                  <p className="text-muted-foreground">
                    Start the questionnaire to receive module recommendations and a roadmap.
                  </p>
                </div>
                <div className="flex flex-col items-start gap-3 md:items-end md:justify-center">
                  <Button asChild variant="brand" size="lg">
                    <Link href="/questionnaire">
                      Start questionnaire <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/advisor">Ask the AI Advisor</Link>
                  </Button>
                </div>
              </div>
            </Card>
          </Container>
        </div>
      </section>
    </div>
  );
}
