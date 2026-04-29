"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Container } from "@/components/site/container";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("admin@example.com");
  const [password, setPassword] = React.useState("admin123");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onLogin() {
    setError(null);
    setLoading(true);
    try {
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
      const res = await fetch(`${base}/auth/admin/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = (await res.json()) as { access_token: string };
      localStorage.setItem("admin_token", data.access_token);
      router.push("/admin");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-background">
      <Container className="py-14 md:py-20">
        <Card className="mx-auto max-w-md">
          <CardHeader>
            <CardTitle>Admin Login</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <input
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin email"
            />
            <input
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="password"
            />
            <Button className="w-full" variant="brand" onClick={() => void onLogin()} disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </Button>
            {error ? <div className="text-xs text-red-500">{error}</div> : null}
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}

