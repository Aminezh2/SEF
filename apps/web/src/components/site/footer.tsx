import Link from "next/link";
import { Container } from "@/components/site/container";

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-background">
      <Container className="py-12">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <div className="text-sm font-semibold">AI Professional Education</div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Premium, enterprise-grade AI education for builders and leaders.
            </p>
          </div>
          <div className="space-y-3">
            <div className="text-sm font-semibold">Platform</div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link className="hover:text-foreground" href="/programs">
                  Programs
                </Link>
              </li>
              <li>
                <Link className="hover:text-foreground" href="/questionnaire">
                  Personalized Path
                </Link>
              </li>
              <li>
                <Link className="hover:text-foreground" href="/advisor">
                  AI Advisor
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <div className="text-sm font-semibold">Company</div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a className="hover:text-foreground" href="#faq">
                  FAQ
                </a>
              </li>
              <li>
                <a className="hover:text-foreground" href="#contact">
                  Contact
                </a>
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <div className="text-sm font-semibold">Admin</div>
            <p className="text-sm text-muted-foreground">
              Internal tools and analytics.
            </p>
            <Link className="text-sm underline underline-offset-4" href="/admin">
              Go to dashboard
            </Link>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-border/60 pt-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <div>© {new Date().getFullYear()} AI Professional Education Platform</div>
          <div>Built for enterprise-grade AI learning experiences.</div>
        </div>
      </Container>
    </footer>
  );
}

