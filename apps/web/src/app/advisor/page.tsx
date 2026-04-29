"use client";

import * as React from "react";
import { Container } from "@/components/site/container";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AdvisorPage() {
  const [message, setMessage] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [history, setHistory] = React.useState<
    Array<{ role: "user" | "assistant"; content: string }>
  >([]);

  async function ask() {
    if (!message.trim()) return;
    const question = message.trim();
    setMessage("");
    setError(null);
    setHistory((h) => [...h, { role: "user", content: question }]);
    setLoading(true);

    try {
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(`${base}/chat`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ message: question }),
      });
      clearTimeout(timer);
      if (!res.ok) {
        throw new Error(await res.text());
      }
      const data = (await res.json()) as { response: string };
      setHistory((h) => [...h, { role: "assistant", content: data.response }]);
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") {
        setError("Request timed out. Please try again.");
      } else {
        setError(e instanceof Error ? e.message : "Unknown error");
      }
      setHistory((h) => [
        ...h,
        {
          role: "assistant",
          content:
            "I could not reach the API right now. Ensure the backend is running on http://localhost:8000.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-background">
      <Container className="py-12 md:py-16">
        <div className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            AI Advisor
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Ask about modules, prerequisites, schedules, careers, certifications,
            and learning paths. This will be powered by a RAG knowledge base.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-8">
            <CardHeader>
              <CardTitle>Chat</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-[340px] overflow-auto rounded-lg border border-border/60 bg-card p-3">
                {history.length === 0 ? (
                  <div className="text-sm text-muted-foreground">
                    Ask your first question (e.g. &quot;Which modules should a beginner manager start with?&quot;).
                  </div>
                ) : (
                  <div className="space-y-3">
                    {history.map((msg, idx) => (
                      <div
                        key={`${idx}-${msg.role}`}
                        className={[
                          "rounded-lg px-3 py-2 text-sm",
                          msg.role === "user"
                            ? "ml-auto max-w-[85%] bg-foreground text-background"
                            : "max-w-[90%] border border-border/60 bg-background text-foreground",
                        ].join(" ")}
                      >
                        {msg.content}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void ask();
                    }
                  }}
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
                  placeholder="Ask about modules, prerequisites, schedules, careers..."
                />
                <Button type="button" variant="brand" onClick={() => void ask()} disabled={loading}>
                  {loading ? "Thinking..." : "Ask"}
                </Button>
              </div>
              {error ? <div className="text-xs text-red-500">{error}</div> : null}
            </CardContent>
          </Card>
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Capabilities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <div>- Module explanations and prerequisites</div>
              <div>- Personalized paths and skill-gap guidance</div>
              <div>- Career and certification FAQs</div>
              <div>- Tech stack and business use cases</div>
            </CardContent>
          </Card>
        </div>
      </Container>
    </div>
  );
}

