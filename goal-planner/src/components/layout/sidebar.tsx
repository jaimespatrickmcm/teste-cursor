"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Folder,
  Target,
  CheckSquare,
  CalendarCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navSections = [
  {
    title: "MENU",
    items: [
      { href: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/app/areas", label: "Áreas", icon: Folder },
    ],
  },
  {
    title: "PLANEJAMENTO",
    items: [
      { href: "/app/objectives", label: "Objetivos", icon: Target },
      { href: "/app/tasks", label: "Tarefas", icon: CheckSquare },
    ],
  },
  {
    title: "ACOMPANHAMENTO",
    items: [
      { href: "/app/review", label: "Revisão Semanal", icon: CalendarCheck },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 h-screen w-60 bg-sidebar-bg flex flex-col dark-scrollbar overflow-y-auto">
      {/* Logo */}
      <div className="px-5 py-6">
        <Link href="/app/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Target className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-white text-lg">Goals</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 pb-6">
        {navSections.map((section) => (
          <div key={section.title} className="mb-6">
            <p className="px-3 mb-2 text-[11px] font-medium text-sidebar-foreground/50 tracking-wider">
              {section.title}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-sidebar-foreground hover:bg-sidebar-hover hover:text-white"
                    )}
                  >
                    <item.icon className="w-[18px] h-[18px]" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white text-xs font-medium">
            U
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">Usuário</p>
            <p className="text-xs text-sidebar-foreground truncate">Plano Gratuito</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
