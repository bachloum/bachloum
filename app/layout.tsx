import type { Metadata } from "next";
import { LangProvider } from "@/components/LangProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "LiveLab — bachirloum.com",
  description:
    "LiveLab: request intake, routing & launch-trigger tracker. Tell us what you need — we launch when three of you ask.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body style={{ minHeight: "100vh", background: "#F1F3F4", color: "#161F38" }}>
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  );
}
