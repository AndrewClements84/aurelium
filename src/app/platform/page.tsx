import Link from "next/link";
import type { Metadata } from "next";
import {
  Wallet,
  ChartNoAxesCombined,
  ShieldCheck,
  Layers,
  Sparkles,
  CodeXml,
  Check,
} from "lucide-react";
import { Logo } from "@/components/ui";
export const metadata: Metadata = { title: "Financial clarity, beautifully simple" };
export default function Platform() {
  return (
    <div className="marketing">
      <nav className="marketing-nav" aria-label="Product navigation">
        <Link href="/platform/" aria-label="Aurelium home">
          <Logo />
        </Link>
        <div>
          <a href="#possibilities">The platform</a>
          <a href="#principles">Our approach</a>
          <Link className="button primary" href="/">
            Explore workspace
          </Link>
        </div>
      </nav>
      <main>
        <section className="marketing-hero">
          <div className="marketing-hero-copy">
            <span className="marketing-eyebrow">
              <span />A CALMER WAY TO MANAGE CAPITAL
            </span>
            <h1>
              See the bigger
              <br />
              financial <em>picture.</em>
            </h1>
            <p>
              Less time piecing things together. More space to think ahead. Meet the financial
              workspace that brings clarity to your cash, confidence to your plans, and perspective
              to every decision.
            </p>
            <div className="marketing-actions">
              <Link className="button primary large" href="/">
                Explore the workspace
              </Link>
              <a className="button secondary large" href="#possibilities">
                Discover the possibilities
              </a>
            </div>
            <p className="marketing-demo-note">
              <Check size={14} />
              An interactive demo. A complete perspective.
            </p>
          </div>
          <div
            className="hero-illustration"
            aria-label="Illustration of the Aurelium financial workspace"
            role="img"
          >
            <div className="illustration-glow" />
            <div className="floating-note">
              <span>
                <Sparkles size={16} />A little foresight
              </span>
              <strong>
                Good decisions start
                <br />
                with a clearer view.
              </strong>
            </div>
            <div className="illustration-window">
              <div className="illustration-header">
                <Logo compact />
                <span>Your financial pulse</span>
                <span className="illustration-dots">•••</span>
              </div>
              <div className="illustration-balance">
                <small>Total cash balance</small>
                <strong>
                  £2,438,920<span>+6.8%</span>
                </strong>
              </div>
              <svg viewBox="0 0 440 190" aria-hidden="true">
                <defs>
                  <linearGradient id="hero-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#8874dd" stopOpacity=".28" />
                    <stop offset="1" stopColor="#8874dd" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 150Q40 155 65 123T130 126T200 85T280 66T350 44T440 12V190H0Z"
                  fill="url(#hero-fill)"
                />
                <path
                  d="M0 150Q40 155 65 123T130 126T200 85T280 66T350 44T440 12"
                  fill="none"
                  stroke="#8c78df"
                  strokeWidth="3"
                />
                <path d="M0 170H440M0 115H440M0 60H440" stroke="#eeedf4" strokeDasharray="3 5" />
              </svg>
              <div className="illustration-months">
                <span>Jul</span>
                <span>Aug</span>
                <span>Sep</span>
                <span>Oct</span>
                <span>Nov</span>
                <span>Dec</span>
              </div>
              <div className="illustration-accounts">
                <div>
                  <span className="legend-dot purple" />
                  Operating<strong>£1.46m</strong>
                </div>
                <div>
                  <span className="legend-dot mint" />
                  Treasury<strong>£642.6k</strong>
                </div>
                <div>
                  <span className="legend-dot amber" />
                  Reserve<strong>£340k</strong>
                </div>
              </div>
            </div>
            <div className="floating-review">
              <span>
                <ShieldCheck size={23} />
              </span>
              <div>
                <strong>Thoughtful checks.</strong>
                <small>Smoother operations.</small>
              </div>
              <Check size={18} />
            </div>
          </div>
        </section>
        <section className="marketing-benefits" id="possibilities">
          <div className="marketing-section-heading">
            <p className="eyebrow">CONNECTED THINKING. CLEARER DECISIONS.</p>
            <h2>
              Everything in perspective.
              <br />
              Every possibility in reach.
            </h2>
            <p>One considered workspace for the way finance teams think and work.</p>
          </div>
          <div className="marketing-feature-grid">
            {[
              {
                icon: Wallet,
                title: "Know where you stand.",
                text: "Bring balances, cash movements and account allocations into one clear, connected view.",
                label: "Cash visibility",
                href: "/",
              },
              {
                icon: ChartNoAxesCombined,
                title: "Think a few moves ahead.",
                text: "Model growth, expenses and collection timing. Compare scenarios and see the cash impact instantly.",
                label: "Scenario planning",
                href: "/forecast/",
              },
              {
                icon: ShieldCheck,
                title: "Move with confidence.",
                text: "Give every payment a thoughtful review, with decision notes and a clear record for your team.",
                label: "Payment reviews",
                href: "/approvals/",
              },
            ].map(({ icon: Icon, title, text, label, href }) => (
              <article key={title}>
                <span className="marketing-feature-icon">
                  <Icon size={25} />
                </span>
                <p className="eyebrow">{label}</p>
                <h3>{title}</h3>
                <p>{text}</p>
                <Link href={href}>Explore {label.toLowerCase()}</Link>
              </article>
            ))}
          </div>
        </section>
        <section className="marketing-principles" id="principles">
          <div>
            <span className="marketing-feature-icon">
              <Layers size={26} />
            </span>
            <h2>
              Complexity, considered.
              <br />
              Simplicity, delivered.
            </h2>
            <p>
              Financial work deserves more than another crowded dashboard. Aurelium brings the
              essentials into focus, with thoughtful details that help you move from information to
              understanding.
            </p>
          </div>
          <div className="principle-list">
            <article>
              <span>Clarity by design</span>
              <p>
                Quiet interfaces, purposeful hierarchy, and the detail you need exactly where you
                expect it.
              </p>
            </article>
            <article>
              <span>Room for exploration</span>
              <p>
                Transparent assumptions and immediate feedback help you understand the impact of
                each choice.
              </p>
            </article>
            <article>
              <span>Context that stays with you</span>
              <p>
                Searchable transactions, exportable reports and review notes keep the full picture
                within reach.
              </p>
            </article>
          </div>
        </section>
        <section className="marketing-cta">
          <Sparkles size={28} />
          <h2>
            Your next move starts
            <br />
            with a clearer view.
          </h2>
          <p>Step into the workspace. See what’s possible.</p>
          <Link className="button primary large" href="/">
            Explore Aurelium
          </Link>
        </section>
      </main>
      <footer className="marketing-footer">
        <Logo />
        <p>A financial-sector app. Designed for perspective.</p>
        <a href="https://github.com/AndrewClements84/aurelium" target="_blank" rel="noreferrer">
          <CodeXml size={17} />
          View the source
        </a>
        <span>Illustrative demo · No live banking connection</span>
      </footer>
    </div>
  );
}
