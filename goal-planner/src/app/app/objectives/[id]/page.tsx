"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Target,
  AlertTriangle,
  RefreshCw,
  Trash2,
  Clock,
  Loader2,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { formatDate, calculateProgress } from "@/lib/utils";
import { SmartObjective, WeeklyRoutine, Risk } from "@/types";

interface Task {
  id: string;
  title: string;
  description: string | null;
  dueDate: string;
  effort: number;
  category: string;
  status: string;
}

interface Milestone {
  id: string;
  title: string;
  description: string | null;
  targetDate: string;
  status: string;
}

interface ObjectiveDetail {
  id: string;
  title: string;
  motivation: string;
  successMetric: string;
  constraints: string | null;
  resources: string | null;
  dueDate: string;
  difficulty: number;
  stylePreference: string;
  area: {
    id: string;
    name: string;
    icon: string | null;
    color: string | null;
  };
  plan: {
    id: string;
    smartJson: string;
    weeklyRoutineJson: string;
    risksJson: string;
    milestones: Milestone[];
  } | null;
  tasks: Task[];
}

export default function ObjectiveDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [objective, setObjective] = useState<ObjectiveDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchObjective = async () => {
    try {
      const res = await fetch(`/api/objectives/${id}`);
      if (res.ok) {
        const data = await res.json();
        setObjective(data);
      }
    } catch (error) {
      console.error("Error fetching objective:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchObjective();
  }, [id]);

  const handleTaskStatusChange = async (taskId: string, done: boolean) => {
    const status = done ? "done" : "todo";
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      fetchObjective();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const handleMilestoneStatusChange = async (milestoneId: string, done: boolean) => {
    const status = done ? "done" : "pending";
    try {
      await fetch(`/api/milestones/${milestoneId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      fetchObjective();
    } catch (error) {
      console.error("Error updating milestone:", error);
    }
  };

  const handleRegeneratePlan = async () => {
    setRegenerating(true);
    try {
      const res = await fetch("/api/plans/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objectiveId: id, regenerate: true }),
      });
      if (res.ok) {
        fetchObjective();
      }
    } catch (error) {
      console.error("Error regenerating plan:", error);
    } finally {
      setRegenerating(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/objectives/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/app/objectives");
      }
    } catch (error) {
      console.error("Error deleting objective:", error);
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  if (!objective) {
    return (
      <div className="text-center py-16">
        <h2 className="text-lg font-medium mb-3">Objetivo não encontrado</h2>
        <Link href="/app/objectives">
          <Button variant="outline" size="sm">Voltar</Button>
        </Link>
      </div>
    );
  }

  const completedTasks = objective.tasks.filter((t) => t.status === "done").length;
  const totalTasks = objective.tasks.length;
  const progress = calculateProgress(completedTasks, totalTasks);

  const smart: SmartObjective | null = objective.plan?.smartJson
    ? JSON.parse(objective.plan.smartJson)
    : null;
  const weeklyRoutine: WeeklyRoutine | null = objective.plan?.weeklyRoutineJson
    ? JSON.parse(objective.plan.weeklyRoutineJson)
    : null;
  const risks: Risk[] = objective.plan?.risksJson
    ? JSON.parse(objective.plan.risksJson)
    : [];

  return (
    <div>
      <div className="mb-4">
        <Link
          href="/app/objectives"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Voltar
        </Link>
      </div>

      <PageHeader
        title={objective.title}
        description={`${objective.area.icon || ""} ${objective.area.name}`}
        action={
          <div className="flex gap-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" disabled={regenerating}>
                  {regenerating ? (
                    <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4 mr-1.5" />
                  )}
                  Regenerar
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Regenerar plano?</AlertDialogTitle>
                  <AlertDialogDescription>
                    O plano atual será substituído por um novo.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleRegeneratePlan}>
                    Regenerar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="text-destructive" disabled={deleting}>
                  <Trash2 className="w-4 h-4 mr-1.5" />
                  Excluir
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Excluir objetivo?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação não pode ser desfeita.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    className="bg-destructive hover:bg-destructive/90"
                  >
                    Excluir
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        }
      />

      {/* Progress */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <div className="grid md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <p className="text-sm text-muted-foreground mb-2">Progresso</p>
              <div className="flex items-center gap-3">
                <Progress value={progress} className="flex-1 h-2" />
                <span className="text-xl font-semibold">{progress}%</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                {completedTasks} de {totalTasks} tarefas
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Prazo</p>
              <p className="font-medium text-sm">{formatDate(objective.dueDate)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Dificuldade</p>
              <p className="font-medium text-sm">{objective.difficulty}/5</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="plan" className="space-y-4">
        <TabsList>
          <TabsTrigger value="plan">Plano</TabsTrigger>
          <TabsTrigger value="milestones">Marcos ({objective.plan?.milestones.length || 0})</TabsTrigger>
          <TabsTrigger value="tasks">Tarefas ({totalTasks})</TabsTrigger>
          <TabsTrigger value="routine">Rotina</TabsTrigger>
          <TabsTrigger value="risks">Riscos</TabsTrigger>
        </TabsList>

        <TabsContent value="plan">
          {smart ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Objetivo SMART</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Título</p>
                  <p className="text-sm font-medium">{smart.title}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Definição</p>
                  <p className="text-sm">{smart.definition}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Métrica</p>
                  <p className="text-sm">{smart.successMetric}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Importância</p>
                  <p className="text-sm">{smart.whyItMatters}</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Target className="w-10 h-10 mx-auto text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground">Plano não gerado</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="milestones">
          <Card>
            <CardContent className="pt-5">
              {objective.plan?.milestones && objective.plan.milestones.length > 0 ? (
                <div className="space-y-2">
                  {objective.plan.milestones.map((milestone, index) => (
                    <div
                      key={milestone.id}
                      className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50"
                    >
                      <Checkbox
                        checked={milestone.status === "done"}
                        onCheckedChange={(checked) =>
                          handleMilestoneStatusChange(milestone.id, checked as boolean)
                        }
                        className="mt-0.5"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs text-muted-foreground">
                            Marco {index + 1}
                          </span>
                          <Badge
                            variant={milestone.status === "done" ? "success" : "secondary"}
                            className="text-xs"
                          >
                            {milestone.status === "done" ? "Concluído" : "Pendente"}
                          </Badge>
                        </div>
                        <p
                          className={`text-sm font-medium ${
                            milestone.status === "done"
                              ? "line-through text-muted-foreground"
                              : ""
                          }`}
                        >
                          {milestone.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          <Calendar className="w-3 h-3 inline mr-1" />
                          {formatDate(milestone.targetDate)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  Nenhum marco definido
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks">
          <Card>
            <CardContent className="pt-5">
              {objective.tasks.length > 0 ? (
                <div className="space-y-2">
                  {objective.tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50"
                    >
                      <Checkbox
                        checked={task.status === "done"}
                        onCheckedChange={(checked) =>
                          handleTaskStatusChange(task.id, checked as boolean)
                        }
                        className="mt-0.5"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <Badge variant="outline" className="text-xs">
                            {task.category === "planning"
                              ? "Planejamento"
                              : task.category === "execution"
                              ? "Execução"
                              : "Revisão"}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            Esforço: {task.effort}
                          </Badge>
                        </div>
                        <p
                          className={`text-sm font-medium ${
                            task.status === "done"
                              ? "line-through text-muted-foreground"
                              : ""
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          <Clock className="w-3 h-3 inline mr-1" />
                          {formatDate(task.dueDate)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  Nenhuma tarefa definida
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="routine">
          {weeklyRoutine ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Rotina Semanal</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-lg">
                  <Clock className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">
                    {weeklyRoutine.timeBudgetHours}h por semana
                  </span>
                </div>

                <div className="space-y-2">
                  {weeklyRoutine.blocks.map((block, index) => (
                    <div key={index} className="p-3 rounded-lg border border-border">
                      <p className="text-sm font-medium mb-1">{block.label}</p>
                      <div className="flex flex-wrap gap-1 mb-1">
                        {block.days.map((day) => (
                          <Badge key={day} variant="secondary" className="text-xs">
                            {day}
                          </Badge>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {block.minutes}min • {block.notes}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Clock className="w-10 h-10 mx-auto text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground">Rotina não definida</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="risks">
          <Card>
            <CardContent className="pt-5">
              {risks.length > 0 ? (
                <div className="space-y-2">
                  {risks.map((risk, index) => (
                    <div key={index} className="p-3 rounded-lg border border-border">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-sm font-medium">{risk.risk}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            <strong>Impacto:</strong> {risk.impact}
                          </p>
                          <p className="text-xs text-emerald-600 mt-0.5">
                            <strong>Mitigação:</strong> {risk.mitigation}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  Nenhum risco identificado
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
