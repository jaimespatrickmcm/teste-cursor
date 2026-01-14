"use client";

import Link from "next/link";
import { Target, CheckCircle, Calendar, TrendingUp, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Target,
    title: "Defina Metas Claras",
    description: "Crie objetivos SMART para cada área da sua vida",
  },
  {
    icon: Calendar,
    title: "Planos Automáticos",
    description: "Receba um plano de ação detalhado com tarefas e prazos",
  },
  {
    icon: CheckCircle,
    title: "Acompanhe o Progresso",
    description: "Visualize seu avanço e mantenha-se motivado",
  },
  {
    icon: TrendingUp,
    title: "Revisões Semanais",
    description: "Reflita sobre seu progresso e ajuste sua rota",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center">
              <Target className="w-7 h-7 text-white" />
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 tracking-tight">
            Transforme sonhos em{" "}
            <span className="text-primary">planos de ação</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
            Defina seus objetivos anuais e receba um plano personalizado com 
            marcos, tarefas e rotinas para alcançar cada meta.
          </p>

          <Link href="/app/dashboard">
            <Button size="lg">
              Começar Agora
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="p-5 rounded-xl border border-border bg-white hover:shadow-card transition-shadow"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                <feature.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-medium text-foreground mb-1">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border py-6">
        <div className="max-w-5xl mx-auto px-6 text-center text-sm text-muted-foreground">
          <p>Goal Planner • Planejamento de metas pessoais</p>
        </div>
      </footer>
    </div>
  );
}
