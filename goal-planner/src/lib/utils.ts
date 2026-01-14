import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateShort(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
  });
}

export function formatDateISO(date: Date): string {
  return date.toISOString().split("T")[0];
}

export function getDaysUntil(date: Date | string): number {
  const target = new Date(date);
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function getProgressColor(progress: number): string {
  if (progress >= 80) return "text-green-600";
  if (progress >= 50) return "text-primary";
  if (progress >= 25) return "text-yellow-600";
  return "text-accent";
}

export function getProgressBgColor(progress: number): string {
  if (progress >= 80) return "bg-green-500";
  if (progress >= 50) return "bg-primary";
  if (progress >= 25) return "bg-yellow-500";
  return "bg-accent";
}

export function getStatusColor(status: string): string {
  switch (status) {
    case "done":
      return "bg-green-100 text-green-700";
    case "doing":
      return "bg-primary-100 text-primary-700";
    case "pending":
    case "todo":
    default:
      return "bg-muted text-muted-foreground";
  }
}

export function calculateProgress(completed: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}
