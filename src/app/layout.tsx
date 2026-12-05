import type { Metadata } from "next";
import { WorkspaceProvider } from "@/lib/workspace";
import "./globals.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const metadata: Metadata = {
  metadataBase: new URL("https://andrewclements84.github.io"),
  title: { default: "Aurelium — Financial clarity, beautifully simple", template: "%s | Aurelium" },
  description:
    "A financial-sector treasury workspace for cash visibility, scenario forecasting, and thoughtful payment review.",
  openGraph: {
    title: "Aurelium — Financial clarity, beautifully simple",
    description:
      "A financial-sector treasury workspace for cash visibility, scenario forecasting, and payment review.",
    images: [{ url: `${basePath}/social.png`, width: 1200, height: 630 }],
  },
  icons: { icon: `${basePath}/icon.svg` },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <WorkspaceProvider>{children}</WorkspaceProvider>
      </body>
    </html>
  );
}
