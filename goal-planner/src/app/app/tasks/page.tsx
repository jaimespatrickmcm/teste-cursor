"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle,
  Clock,
  Filter,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDateShort, getDaysUntil } from "@/lib/utils";
import { TaskWithObjective } from "@/types";

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskWithObjective[]>([]);
  const [areas, setAreas] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: "all",
    area: "all",
    category: "all",
  });

  const fetchTasks = async () => {
    try {
      const params = new URLSearchParams();
      if (filter.status !== "all") params.append("status", filter.status);
      if (filter.area !== "all") params.append("areaId", filter.area);
      if (filter.category !== "all") params.append("category", filter.category);

      const [tasksRes, areasRes] = await Promise.all([
        fetch(`/api/tasks?${params.toString()}`),
        fetch("/api/areas"),
      ]);

      if (tasksRes.ok) {
        const data = await tasksRes.json();
        setTasks(data);
      }
      if (areasRes.ok) {
        const data = await areasRes.json();
        setAreas(data);
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [filter]);

  const handleStatusChange = async (taskId: string, done: boolean) => {
    const status = done ? "done" : "todo";
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      fetchTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const overdueTasks = tasks.filter(
    (t) => t.status !== "done" && getDaysUntil(t.dueDate) < 0
  );
  const upcomingTasks = tasks.filter(
    (t) => t.status !== "done" && getDaysUntil(t.dueDate) >= 0
  );
  const completedTasks = tasks.filter((t) => t.status === "done");

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  const TaskItem = ({ task }: { task: TaskWithObjective }) => {
    const daysUntil = getDaysUntil(task.dueDate);
    const isOverdue = daysUntil < 0 && task.status !== "done";

    return (
      <div
        className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
          task.status === "done"
            ? "bg-secondary/30"
            : isOverdue
            ? "bg-destructive/5 border border-destructive/10"
            : "bg-secondary/50 hover:bg-secondary"
        }`}
      >
        <Checkbox
          checked={task.status === "done"}
          onCheckedChange={(checked) =>
            handleStatusChange(task.id, checked as boolean)
          }
          className="mt-0.5"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="text-xs">
              {task.objective.area.name}
            </Badge>
            <Badge variant="secondary" className="text-xs">
              {task.category === "planning"
                ? "Planejamento"
                : task.category === "execution"
                ? "Execução"
                : "Revisão"}
            </Badge>
          </div>
          <p
            className={`text-sm font-medium ${
              task.status === "done" ? "line-through text-muted-foreground" : ""
            }`}
          >
            {task.title}
          </p>
          <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
            <span className={isOverdue ? "text-destructive" : ""}>
              {isOverdue ? (
                <AlertCircle className="w-3 h-3 inline mr-1" />
              ) : (
                <Calendar className="w-3 h-3 inline mr-1" />
              )}
              {formatDateShort(task.dueDate)}
            </span>
            <span>
              <Clock className="w-3 h-3 inline mr-1" />
              Esforço: {task.effort}/5
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <PageHeader
        title="Tarefas"
        description="Todas as suas tarefas em um só lugar"
      />

      {/* Filters */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <Filter className="w-4 h-4 text-muted-foreground" />

            <Select
              value={filter.status}
              onValueChange={(value) =>
                setFilter({ ...filter, status: value })
              }
            >
              <SelectTrigger className="w-[140px] h-9">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos status</SelectItem>
                <SelectItem value="todo">Pendente</SelectItem>
                <SelectItem value="doing">Em progresso</SelectItem>
                <SelectItem value="done">Concluído</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filter.area}
              onValueChange={(value) => setFilter({ ...filter, area: value })}
            >
              <SelectTrigger className="w-[140px] h-9">
                <SelectValue placeholder="Área" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas áreas</SelectItem>
                {areas.map((area) => (
                  <SelectItem key={area.id} value={area.id}>
                    {area.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filter.category}
              onValueChange={(value) =>
                setFilter({ ...filter, category: value })
              }
            >
              <SelectTrigger className="w-[140px] h-9">
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="planning">Planejamento</SelectItem>
                <SelectItem value="execution">Execução</SelectItem>
                <SelectItem value="review">Revisão</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">
            Pendentes ({overdueTasks.length + upcomingTasks.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Concluídas ({completedTasks.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <div className="space-y-4">
            {overdueTasks.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2 text-destructive">
                    <AlertCircle className="w-4 h-4" />
                    Atrasadas ({overdueTasks.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {overdueTasks.map((task) => (
                    <TaskItem key={task.id} task={task} />
                  ))}
                </CardContent>
              </Card>
            )}

            {upcomingTasks.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    Próximas ({upcomingTasks.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {upcomingTasks.map((task) => (
                    <TaskItem key={task.id} task={task} />
                  ))}
                </CardContent>
              </Card>
            )}

            {overdueTasks.length === 0 && upcomingTasks.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle className="w-10 h-10 mx-auto text-emerald-500/50 mb-2" />
                  <p className="text-sm font-medium">Tudo em dia!</p>
                  <p className="text-xs text-muted-foreground">
                    Você não tem tarefas pendentes
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="completed">
          <Card>
            <CardContent className="pt-5 space-y-2">
              {completedTasks.length > 0 ? (
                completedTasks.map((task) => (
                  <TaskItem key={task.id} task={task} />
                ))
              ) : (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Nenhuma tarefa concluída
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
