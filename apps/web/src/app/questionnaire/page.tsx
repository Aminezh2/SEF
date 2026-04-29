"use client";

import * as React from "react";
import { Container } from "@/components/site/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type TechnicalLevel = "Beginner" | "Intermediate" | "Advanced";
type Goal =
  | "AI career"
  | "Automation"
  | "AI agents"
  | "Business transformation"
  | "Cybersecurity"
  | "Product development";
type UserType =
  | "Student"
  | "Developer"
  | "Entrepreneur"
  | "Manager"
  | "HR"
  | "IT Support";

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  educationLevel: string;
  currentField: string;
  yearsExperience: string;
  usedChatGPT: "Yes" | "No";
  knowsPython: "Yes" | "No";
  builtAIProjects: "Yes" | "No";
  technicalLevel: TechnicalLevel;
  goals: Goal[];
  userType: UserType;
};

const DEFAULT_STATE: FormState = {
  fullName: "",
  email: "",
  phone: "",
  country: "",
  educationLevel: "",
  currentField: "",
  yearsExperience: "",
  usedChatGPT: "Yes",
  knowsPython: "No",
  builtAIProjects: "No",
  technicalLevel: "Beginner",
  goals: [],
  userType: "Student",
};

function TogglePill({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "rounded-full border px-3 py-1 text-sm transition-colors",
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-card text-foreground hover:bg-muted",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="text-sm font-medium">{label}</div>
      {children}
    </div>
  );
}

export default function QuestionnairePage() {
  const [state, setState] = React.useState<FormState>(DEFAULT_STATE);
  const [submitted, setSubmitted] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<{
    user_id: number;
    recommended_module_ids: string[];
    skill_gaps: string[];
    roadmap: Array<{ week: number; focus: string; outcome: string }>;
  } | null>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setState((s) => ({ ...s, [key]: value }));

  const toggleGoal = (goal: Goal) =>
    setState((s) => {
      const exists = s.goals.includes(goal);
      return {
        ...s,
        goals: exists ? s.goals.filter((g) => g !== goal) : [...s.goals, goal],
      };
    });

  async function onGenerate() {
    setSubmitted(true);
    setLoading(true);
    setError(null);

    try {
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(`${base}/recommendations`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          full_name: state.fullName,
          email: state.email,
          phone: state.phone || null,
          country: state.country || null,
          education_level: state.educationLevel || null,
          current_field: state.currentField || null,
          years_experience: state.yearsExperience || null,
          used_chatgpt: state.usedChatGPT === "Yes",
          knows_python: state.knowsPython === "Yes",
          built_ai_projects: state.builtAIProjects === "Yes",
          technical_level: state.technicalLevel,
          goals: state.goals,
          user_type: state.userType,
        }),
      });
      clearTimeout(timer);

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Request failed");
      }

      const data = (await res.json()) as {
        user_id: number;
        recommended_module_ids: string[];
        skill_gaps: string[];
        roadmap: Array<{ week: number; focus: string; outcome: string }>;
      };
      setResult(data);
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") {
        setError("Request timed out. Please retry.");
      } else {
        setError(e instanceof Error ? e.message : "Unknown error");
      }
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-background">
      <Container className="py-12 md:py-16">
        <div className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Personalized AI Path
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Answer a few questions to generate a recommended module sequence,
            highlight skill gaps, and propose a learning roadmap.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Questionnaire</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <section className="space-y-4">
                <div className="text-sm font-semibold">Personal information</div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name">
                    <input
                      value={state.fullName}
                      onChange={(e) => set("fullName", e.target.value)}
                      className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
                      placeholder="Your name"
                    />
                  </Field>
                  <Field label="Email">
                    <input
                      value={state.email}
                      onChange={(e) => set("email", e.target.value)}
                      className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
                      placeholder="you@company.com"
                      inputMode="email"
                    />
                  </Field>
                  <Field label="Phone">
                    <input
                      value={state.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
                      placeholder="+1 555 0100"
                    />
                  </Field>
                  <Field label="Country">
                    <input
                      value={state.country}
                      onChange={(e) => set("country", e.target.value)}
                      className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
                      placeholder="Country"
                    />
                  </Field>
                  <Field label="Education level">
                    <input
                      value={state.educationLevel}
                      onChange={(e) => set("educationLevel", e.target.value)}
                      className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
                      placeholder="Bachelor / Master / PhD"
                    />
                  </Field>
                  <Field label="Current field">
                    <input
                      value={state.currentField}
                      onChange={(e) => set("currentField", e.target.value)}
                      className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
                      placeholder="Software / Product / Finance..."
                    />
                  </Field>
                  <Field label="Years of experience">
                    <input
                      value={state.yearsExperience}
                      onChange={(e) => set("yearsExperience", e.target.value)}
                      className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
                      placeholder="e.g. 3"
                      inputMode="numeric"
                    />
                  </Field>
                </div>
              </section>

              <section className="space-y-4">
                <div className="text-sm font-semibold">AI experience</div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Have you used ChatGPT before?">
                    <div className="flex gap-2">
                      {(["Yes", "No"] as const).map((v) => (
                        <TogglePill
                          key={v}
                          active={state.usedChatGPT === v}
                          onClick={() => set("usedChatGPT", v)}
                        >
                          {v}
                        </TogglePill>
                      ))}
                    </div>
                  </Field>
                  <Field label="Do you know Python?">
                    <div className="flex gap-2">
                      {(["Yes", "No"] as const).map((v) => (
                        <TogglePill
                          key={v}
                          active={state.knowsPython === v}
                          onClick={() => set("knowsPython", v)}
                        >
                          {v}
                        </TogglePill>
                      ))}
                    </div>
                  </Field>
                  <Field label="Have you built AI projects before?">
                    <div className="flex gap-2">
                      {(["Yes", "No"] as const).map((v) => (
                        <TogglePill
                          key={v}
                          active={state.builtAIProjects === v}
                          onClick={() => set("builtAIProjects", v)}
                        >
                          {v}
                        </TogglePill>
                      ))}
                    </div>
                  </Field>
                  <Field label="Technical level">
                    <div className="flex flex-wrap gap-2">
                      {(
                        ["Beginner", "Intermediate", "Advanced"] as const
                      ).map((v) => (
                        <TogglePill
                          key={v}
                          active={state.technicalLevel === v}
                          onClick={() => set("technicalLevel", v)}
                        >
                          {v}
                        </TogglePill>
                      ))}
                    </div>
                  </Field>
                </div>
              </section>

              <section className="space-y-4">
                <div className="text-sm font-semibold">Professional goals</div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      "AI career",
                      "Automation",
                      "AI agents",
                      "Business transformation",
                      "Cybersecurity",
                      "Product development",
                    ] as const
                  ).map((g) => (
                    <TogglePill
                      key={g}
                      active={state.goals.includes(g)}
                      onClick={() => toggleGoal(g)}
                    >
                      {g}
                    </TogglePill>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <div className="text-sm font-semibold">User type</div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      "Student",
                      "Developer",
                      "Entrepreneur",
                      "Manager",
                      "HR",
                      "IT Support",
                    ] as const
                  ).map((t) => (
                    <TogglePill
                      key={t}
                      active={state.userType === t}
                      onClick={() => set("userType", t)}
                    >
                      {t}
                    </TogglePill>
                  ))}
                </div>
              </section>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setState(DEFAULT_STATE)}
                >
                  Reset
                </Button>
                <Button
                  type="button"
                  variant="brand"
                  onClick={onGenerate}
                  disabled={!state.email || state.goals.length === 0}
                >
                  {loading ? "Generating..." : "Generate recommendation"}
                </Button>
              </div>
              {!state.email || state.goals.length === 0 ? (
                <div className="text-xs text-muted-foreground">
                  Provide an email and select at least one goal to generate a
                  roadmap.
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              {!submitted ? (
                <div>
                  Submit the form to generate recommendations. Next step will
                  call the backend recommendation engine.
                </div>
              ) : error ? (
                <div className="space-y-2">
                  <div className="font-medium text-foreground">
                    Couldn’t generate recommendation
                  </div>
                  <div className="text-xs whitespace-pre-wrap">{error}</div>
                  <div className="text-xs">
                    Make sure the API is running at{" "}
                    <span className="text-foreground">
                      {process.env.NEXT_PUBLIC_API_BASE_URL ||
                        "http://localhost:8000"}
                    </span>
                    .
                  </div>
                </div>
              ) : result ? (
                <div className="space-y-4">
                  <div className="font-medium text-foreground">
                    Your recommended roadmap
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs uppercase tracking-wide text-muted-foreground">
                      Recommended modules
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.recommended_module_ids.map((m) => (
                        <span
                          key={m}
                          className="rounded-full border border-border bg-card px-3 py-1 text-xs text-foreground"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs uppercase tracking-wide text-muted-foreground">
                      Skill gaps
                    </div>
                    {result.skill_gaps.length ? (
                      <ul className="space-y-1 text-sm">
                        {result.skill_gaps.map((g) => (
                          <li key={g} className="rounded-lg border border-border/60 bg-card px-3 py-2">
                            {g}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-sm">No major gaps detected.</div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs uppercase tracking-wide text-muted-foreground">
                      Roadmap
                    </div>
                    <ul className="space-y-2">
                      {result.roadmap.map((r) => (
                        <li
                          key={`${r.week}-${r.focus}`}
                          className="rounded-lg border border-border/60 bg-card px-3 py-2"
                        >
                          <div className="text-foreground font-medium">
                            Week {r.week}: {r.focus}
                          </div>
                          <div className="text-xs">{r.outcome}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="font-medium text-foreground">
                    Recommendation preview (placeholder)
                  </div>
                  <div>
                    Technical level:{" "}
                    <span className="text-foreground">{state.technicalLevel}</span>
                  </div>
                  <div>
                    Goals:{" "}
                    <span className="text-foreground">
                      {state.goals.join(", ") || "—"}
                    </span>
                  </div>
                  <div>
                    User type:{" "}
                    <span className="text-foreground">{state.userType}</span>
                  </div>
                  <div className="pt-2 text-xs">
                    Next: backend scoring will return recommended modules,
                    skill gaps, and a week-by-week roadmap.
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </Container>
    </div>
  );
}

