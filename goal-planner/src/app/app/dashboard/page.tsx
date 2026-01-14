"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Target,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  ArrowRight,
  Calendar,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DashboardStats, TaskWithObjective } from "@/types";
import { formatDateShort } from "@/lib/utils";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [upcomingTasks, setUpcomingTasks] = useState<TaskWithObjective[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, tasksRes] = await Promise.all([
          fetch("/api/dashboard/stats"),
          fetch("/api/tasks?upcoming=true&limit=5"),
        ]);

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }

        if (tasksRes.ok) {
          const tasksData = await tasksRes.json();
          setUpcomingTasks(tasksData);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Objetivos",
      value: stats?.totalObjectives || 0,
      icon: Target,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Tarefas Concluídas",
      value: `${stats?.completedTasks || 0}/${stats?.totalTasks || 0}`,
      icon: CheckCircle,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Atrasadas",
      value: stats?.overdueTasks || 0,
      icon: AlertCircle,
      color: "text-destructive",
      bg: "bg-destructive/10",
    },
    {
      label: "Progresso Geral",
      value: `${stats?.overallProgress || 0}%`,
      icon: TrendingUp,
      color: "text-primary",
      bg: "bg-primary/10",
      showProgress: true,
      progress: stats?.overallProgress || 0,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Acompanhe suas métricas em tempo real"
        action={
          <Link href="/app/objectives/new">
            <Button>
              <Target className="w-4 h-4 mr-2" />
              Novo Objetivo
            </Button>
          </Link>
        }
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground">{stat.label}</span>
                <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
              <p className="text-2xl font-semibold">{stat.value}</p>
              {stat.showProgress && (
                <Progress value={stat.progress} className="mt-3 h-1.5" />
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Progress by Area */}
        <Card>
          <CardHeader>
            <CardTitle>Progresso por Área</CardTitle>
          </CardHeader>
          <CardContent>
            {stats?.progressByArea && stats.progressByArea.length > 0 ? (
              <div className="space-y-4">
                {stats.progressByArea.map((area) => (
                  <div key={area.areaId}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">{area.areaName}</span>
                      <span className="text-sm text-muted-foreground">
                        {area.completed}/{area.total}
                      </span>
                    </div>
                    <Progress value={area.progress} className="h-1.5" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">Nenhum objetivo criado ainda</p>
                <Link href="/app/objectives/new">
                  <Button variant="link" size="sm" className="mt-2">
                    Criar primeiro objetivo
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Tasks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Próximas Tarefas</CardTitle>
            <Link href="/app/tasks">
              <Button variant="ghost" size="sm">
                Ver todas
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {upcomingTasks.length > 0 ? (
              <div className="space-y-2">
                {upcomingTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                  >
                    <Calendar className="w-4 h-4 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{task.title}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {task.objective.area.name}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {formatDateShort(task.dueDate)}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">Nenhuma tarefa pendente</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
