import Link from "next/link";
import { Logo } from "@/components/ui";
export default function NotFound() {
  return (
    <main className="not-found">
      <Logo />
      <span className="eyebrow">A DIFFERENT DIRECTION</span>
      <h1>
        Let’s bring things
        <br />
        back into focus.
      </h1>
      <p>This page could not be found.</p>
      <Link className="button primary" href="/">
        Back to your workspace
      </Link>
    </main>
  );
}
