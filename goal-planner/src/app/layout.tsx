import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Goal Planner - Planeje suas metas anuais",
  description: "App de planejamento pessoal de metas anuais com geração inteligente de planos de ação",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
