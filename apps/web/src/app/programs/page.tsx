import { Container } from "@/components/site/container";
import { PROGRAM_MODULES } from "@/lib/curriculum";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProgramsPage() {
  return (
    <div className="bg-background">
      <Container className="py-12 md:py-16">
        <div className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Programs & Curriculum
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Explore eight advanced modules—from foundations of generative AI to
            governance and strategy. Each module is designed for professional,
            real-world application.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Structure</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start justify-between gap-4">
                <span>Total modules</span>
                <span className="text-foreground font-medium">8</span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <span>Focus</span>
                <span className="text-foreground font-medium">
                  GenAI + Agentic AI
                </span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <span>Emphasis</span>
                <span className="text-foreground font-medium">
                  Security, governance, production
                </span>
              </div>
              <div className="pt-2 text-xs">
                Tip: use the “Personalized Path” questionnaire for a tailored
                roadmap.
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-8">
            <CardHeader>
              <CardTitle>Modules</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {PROGRAM_MODULES.map((m, idx) => (
                  <AccordionItem key={m.id} value={m.id}>
                    <AccordionTrigger>
                      <div className="flex w-full flex-col gap-1 pr-3">
                        <div className="flex items-center justify-between gap-4">
                          <span>
                            Module {idx + 1} — {m.title}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {m.difficulty}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground font-normal">
                          {m.description}
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                        {m.lessons.map((l) => (
                          <li
                            key={l}
                            className="rounded-lg border border-border/60 bg-card px-3 py-2"
                          >
                            {l}
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </div>
      </Container>
    </div>
  );
}

