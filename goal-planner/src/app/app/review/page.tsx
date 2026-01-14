"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  CheckCircle,
  AlertCircle,
  Target,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { formatDateShort, getDaysUntil } from "@/lib/utils";
import { WeeklyReviewData, TaskWithObjective, MilestoneProgress } from "@/types";

export default function WeeklyReviewPage() {
  const [reviewData, setReviewData] = useState<WeeklyReviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const fetchReviewData = async () => {
    try {
      const res = await fetch("/api/review");
      if (res.ok) {
        const data = await res.json();
        setReviewData(data);
      }
    } catch (error) {
      console.error("Error fetching review data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviewData();
  }, []);

  const handleTaskStatusChange = async (taskId: string, done: boolean) => {
    const status = done ? "done" : "todo";
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      fetchReviewData();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  if (!reviewData) {
    return (
      <div>
        <PageHeader
          title="Revisão Semanal"
          description="Reflita sobre seu progresso"
        />
        <Card>
          <CardContent className="py-12 text-center">
            <CalendarCheck className="w-10 h-10 mx-auto text-muted-foreground/30 mb-2" />
            <p className="text-sm font-medium">Nenhum dado para revisar</p>
            <p className="text-xs text-muted-foreground">
              Crie objetivos e tarefas para começar
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const TaskItem = ({
    task,
    showCheckbox = true,
  }: {
    task: TaskWithObjective;
    showCheckbox?: boolean;
  }) => {
    const daysUntil = getDaysUntil(task.dueDate);
    const isOverdue = daysUntil < 0;

    return (
      <div
        className={`flex items-start gap-2.5 p-2.5 rounded-lg text-sm ${
          isOverdue ? "bg-destructive/5" : "bg-secondary/50"
        }`}
      >
        {showCheckbox && (
          <Checkbox
            checked={task.status === "done"}
            onCheckedChange={(checked) =>
              handleTaskStatusChange(task.id, checked as boolean)
            }
            className="mt-0.5"
          />
        )}
        <div className="flex-1 min-w-0">
          <p
            className={`font-medium ${
              task.status === "done" ? "line-through text-muted-foreground" : ""
            }`}
          >
            {task.title}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {task.objective.area.name}
          </p>
        </div>
        <Badge
          variant={isOverdue ? "destructive" : "secondary"}
          className="shrink-0 text-xs"
        >
          {formatDateShort(task.dueDate)}
        </Badge>
      </div>
    );
  };

  const defaultQuestions = [
    "Quais foram minhas 3 principais conquistas esta semana?",
    "O que poderia ter sido feito melhor?",
    "Estou no caminho certo para atingir minhas metas?",
    "O que preciso priorizar na próxima semana?",
  ];

  const questions = reviewData.reviewQuestions.length > 0 
    ? reviewData.reviewQuestions 
    : defaultQuestions;

  return (
    <div>
      <PageHeader
        title="Revisão Semanal"
        description="Reflita sobre seu progresso e planeje a próxima semana"
        action={
          <Button variant="outline" size="sm" onClick={fetchReviewData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </Button>
        }
      />

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Overdue Tasks */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-destructive" />
                Atrasadas
                <Badge variant="destructive" className="ml-auto text-xs">
                  {reviewData.overdueTasks.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {reviewData.overdueTasks.length > 0 ? (
                <div className="space-y-2">
                  {reviewData.overdueTasks.map((task) => (
                    <TaskItem key={task.id} task={task} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-xs text-muted-foreground">
                  <CheckCircle className="w-6 h-6 mx-auto mb-1 text-emerald-500" />
                  Nenhuma atrasada!
                </div>
              )}
            </CardContent>
          </Card>

          {/* This Week Tasks */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-primary" />
                Esta Semana
                <Badge variant="secondary" className="ml-auto text-xs">
                  {reviewData.thisWeekTasks.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {reviewData.thisWeekTasks.length > 0 ? (
                <div className="space-y-2">
                  {reviewData.thisWeekTasks.map((task) => (
                    <TaskItem key={task.id} task={task} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-xs text-muted-foreground">
                  Nenhuma tarefa para esta semana
                </div>
              )}
            </CardContent>
          </Card>

          {/* Completed This Week */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                Concluídas
                <Badge variant="success" className="ml-auto text-xs">
                  {reviewData.completedThisWeek.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {reviewData.completedThisWeek.length > 0 ? (
                <div className="space-y-2">
                  {reviewData.completedThisWeek.slice(0, 5).map((task) => (
                    <TaskItem key={task.id} task={task} showCheckbox={false} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-xs text-muted-foreground">
                  Nenhuma concluída esta semana
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Milestones */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" />
                Próximos Marcos
              </CardTitle>
            </CardHeader>
            <CardContent>
              {reviewData.milestoneProgress.length > 0 ? (
                <div className="space-y-2">
                  {reviewData.milestoneProgress.map((milestone) => (
                    <div
                      key={milestone.id}
                      className="p-2.5 rounded-lg bg-secondary/50 text-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium">{milestone.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {milestone.plan.objective.title}
                          </p>
                        </div>
                        <Badge
                          variant={
                            getDaysUntil(milestone.targetDate) < 7
                              ? "warning"
                              : "secondary"
                          }
                          className="shrink-0 text-xs"
                        >
                          {formatDateShort(milestone.targetDate)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-xs text-muted-foreground">
                  Nenhum marco próximo
                </div>
              )}
            </CardContent>
          </Card>

          {/* Questions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-primary" />
                Reflexão
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {questions.slice(0, 4).map((question, index) => (
                  <div key={index}>
                    <p className="text-sm font-medium mb-1.5">
                      {index + 1}. {question}
                    </p>
                    <Textarea
                      placeholder="Escreva sua reflexão..."
                      value={answers[index] || ""}
                      onChange={(e) =>
                        setAnswers({ ...answers, [index]: e.target.value })
                      }
                      className="min-h-[60px] text-sm"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
