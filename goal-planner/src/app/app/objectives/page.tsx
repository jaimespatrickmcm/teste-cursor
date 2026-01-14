"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Target, Calendar, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatDate, getDaysUntil, calculateProgress } from "@/lib/utils";

interface Objective {
  id: string;
  title: string;
  year: number;
  dueDate: string;
  difficulty: number;
  area: {
    id: string;
    name: string;
    icon: string | null;
    color: string | null;
  };
  plan: {
    id: string;
  } | null;
  _count: {
    tasks: number;
  };
  completedTasks: number;
}

export default function ObjectivesPage() {
  const [objectives, setObjectives] = useState<Objective[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchObjectives() {
      try {
        const res = await fetch("/api/objectives");
        if (res.ok) {
          const data = await res.json();
          setObjectives(data);
        }
      } catch (error) {
        console.error("Error fetching objectives:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchObjectives();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Objetivos"
        description="Seus objetivos para este ano"
        action={
          <Link href="/app/objectives/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Novo Objetivo
            </Button>
          </Link>
        }
      />

      {objectives.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Target className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <h3 className="text-base font-medium mb-1">Nenhum objetivo criado</h3>
            <p className="text-sm text-muted-foreground text-center mb-4">
              Comece criando seu primeiro objetivo
            </p>
            <Link href="/app/objectives/new">
              <Button size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Criar Objetivo
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {objectives.map((objective) => {
            const progress = calculateProgress(
              objective.completedTasks,
              objective._count.tasks
            );
            const daysLeft = getDaysUntil(objective.dueDate);

            return (
              <Link key={objective.id} href={`/app/objectives/${objective.id}`}>
                <Card className="h-full hover:shadow-card-hover transition-shadow cursor-pointer group">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3 mb-4">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-lg shrink-0"
                        style={{
                          backgroundColor: `${objective.area.color || "#ec4899"}15`,
                        }}
                      >
                        {objective.area.icon || "🎯"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Badge variant="secondary" className="mb-1.5 text-xs">
                          {objective.area.name}
                        </Badge>
                        <h3 className="font-medium text-sm leading-snug group-hover:text-primary transition-colors">
                          {objective.title}
                        </h3>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs text-muted-foreground">
                            Progresso
                          </span>
                          <span className="text-xs font-medium">
                            {objective.completedTasks}/{objective._count.tasks}
                          </span>
                        </div>
                        <Progress value={progress} className="h-1.5" />
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{formatDate(objective.dueDate)}</span>
                        </div>
                        <Badge
                          variant={
                            daysLeft < 30
                              ? "destructive"
                              : daysLeft < 90
                              ? "warning"
                              : "secondary"
                          }
                        >
                          {daysLeft > 0 ? `${daysLeft}d` : "Vencido"}
                        </Badge>
                      </div>

                      {!objective.plan && (
                        <Badge variant="outline" className="w-full justify-center text-xs">
                          Plano não gerado
                        </Badge>
                      )}
                    </div>

                    <div className="mt-3 pt-3 border-t border-border flex items-center justify-end text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      Ver detalhes
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
