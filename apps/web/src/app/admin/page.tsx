"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Container } from "@/components/site/container";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Stats = {
  users: number;
  conversations: number;
  recommendations: number;
  generated_at: string;
};

export default function AdminPage() {
  const router = useRouter();
  const [stats, setStats] = React.useState<Stats | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const hasToken =
    typeof window !== "undefined" && !!localStorage.getItem("admin_token");

  React.useEffect(() => {
    if (!hasToken) {
      router.replace("/admin/login");
    }
  }, [hasToken, router]);

  async function loadStats() {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.replace("/admin/login");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
      const res = await fetch(`${base}/admin/stats`, {
        cache: "no-store",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      setStats((await res.json()) as Stats);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  if (!hasToken) {
    return null;
  }

  return (
    <div className="bg-background">
      <Container className="py-12 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground">
              Leads, recommendations, chat usage, and platform activity.
            </p>
          </div>
          <Button variant="outline" onClick={() => void loadStats()} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
        {!stats ? (
          <div className="mt-4 text-sm text-muted-foreground">
            Click Refresh to load live dashboard stats.
          </div>
        ) : null}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Users", value: stats?.users ?? 0 },
            { label: "Recommendations", value: stats?.recommendations ?? 0 },
            { label: "Conversations", value: stats?.conversations ?? 0 },
            {
              label: "Last update",
              value: stats?.generated_at
                ? new Date(stats.generated_at).toLocaleString()
                : "—",
            },
          ].map((kpi) => (
            <Card key={kpi.label}>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">{kpi.label}</CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-semibold">{kpi.value}</CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Lead Management</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              API scaffold is ready with admin endpoints for users and
              conversations. Next step can add searchable lead tables and
              status pipelines.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>AI Usage Analytics</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Add charts for prompt volume, response latency, and recommendation
              conversion rates.
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Exports</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <a
                href={`${
                  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
                }/admin/export/recommendations.csv`}
                onClick={(e) => {
                  e.preventDefault();
                  const token = localStorage.getItem("admin_token");
                  const url = `${
                    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
                  }/admin/export/recommendations.csv`;
                  fetch(url, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                  })
                    .then((r) => r.text())
                    .then((txt) => {
                      const blob = new Blob([txt], { type: "text/csv" });
                      const href = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = href;
                      a.download = "recommendations.csv";
                      a.click();
                      URL.revokeObjectURL(href);
                    });
                }}
                target="_blank"
                rel="noreferrer"
              >
                Export Recommendations CSV
              </a>
            </Button>
            <Button asChild variant="outline">
              <a
                href={`${
                  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
                }/admin/export/conversations.csv`}
                onClick={(e) => {
                  e.preventDefault();
                  const token = localStorage.getItem("admin_token");
                  const url = `${
                    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
                  }/admin/export/conversations.csv`;
                  fetch(url, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                  })
                    .then((r) => r.text())
                    .then((txt) => {
                      const blob = new Blob([txt], { type: "text/csv" });
                      const href = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = href;
                      a.download = "conversations.csv";
                      a.click();
                      URL.revokeObjectURL(href);
                    });
                }}
                target="_blank"
                rel="noreferrer"
              >
                Export Conversations CSV
              </a>
            </Button>
          </CardContent>
        </Card>

        {error ? <div className="mt-4 text-xs text-red-500">{error}</div> : null}
      </Container>
    </div>
  );
}

