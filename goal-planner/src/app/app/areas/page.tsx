"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Folder } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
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

interface Area {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  _count?: {
    objectives: number;
  };
}

const AREA_ICONS = ["💰", "❤️", "👨‍👩‍👧‍👦", "💼", "🎓", "🏋️", "🎨", "🌍", "🏠", "🎯"];
const AREA_COLORS = [
  "#ec4899",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#8b5cf6",
];

export default function AreasPage() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<Area | null>(null);
  const [formData, setFormData] = useState({ name: "", icon: "💰", color: "#ec4899" });

  const fetchAreas = async () => {
    try {
      const res = await fetch("/api/areas");
      if (res.ok) {
        const data = await res.json();
        setAreas(data);
      }
    } catch (error) {
      console.error("Error fetching areas:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAreas();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const method = editingArea ? "PUT" : "POST";
      const url = editingArea ? `/api/areas/${editingArea.id}` : "/api/areas";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        fetchAreas();
        setIsDialogOpen(false);
        setEditingArea(null);
        setFormData({ name: "", icon: "💰", color: "#ec4899" });
      }
    } catch (error) {
      console.error("Error saving area:", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/areas/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchAreas();
      }
    } catch (error) {
      console.error("Error deleting area:", error);
    }
  };

  const openEditDialog = (area: Area) => {
    setEditingArea(area);
    setFormData({
      name: area.name,
      icon: area.icon || "💰",
      color: area.color || "#ec4899",
    });
    setIsDialogOpen(true);
  };

  const openCreateDialog = () => {
    setEditingArea(null);
    setFormData({ name: "", icon: "💰", color: "#ec4899" });
    setIsDialogOpen(true);
  };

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
        title="Áreas de Vida"
        description="Organize seus objetivos por categorias"
        action={
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openCreateDialog}>
                <Plus className="w-4 h-4 mr-2" />
                Nova Área
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingArea ? "Editar Área" : "Nova Área"}
                </DialogTitle>
                <DialogDescription>
                  {editingArea ? "Atualize os dados da área" : "Crie uma nova área para organizar seus objetivos"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <DialogBody className="space-y-5">
                  <div>
                    <Label htmlFor="name">Nome da Área</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="Ex: Finanças"
                      className="mt-1.5"
                      required
                    />
                  </div>

                  <div>
                    <Label>Ícone</Label>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      {AREA_ICONS.map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => setFormData({ ...formData, icon })}
                          className={`w-10 h-10 rounded-lg text-lg flex items-center justify-center transition-all border-2 ${
                            formData.icon === icon
                              ? "border-primary bg-primary/10"
                              : "border-transparent bg-secondary hover:bg-secondary/80"
                          }`}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Cor</Label>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      {AREA_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setFormData({ ...formData, color })}
                          className={`w-10 h-10 rounded-lg transition-all ${
                            formData.color === color
                              ? "ring-2 ring-offset-2 ring-foreground"
                              : ""
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                </DialogBody>

                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="outline">
                      Cancelar
                    </Button>
                  </DialogClose>
                  <Button type="submit">
                    {editingArea ? "Salvar" : "Criar"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      {areas.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Folder className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <h3 className="text-base font-medium mb-1">Nenhuma área criada</h3>
            <p className="text-sm text-muted-foreground text-center mb-4">
              Crie áreas para organizar seus objetivos
            </p>
            <Button onClick={openCreateDialog} size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Criar Primeira Área
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {areas.map((area) => (
            <Card key={area.id} className="group">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
                      style={{ backgroundColor: `${area.color}15` }}
                    >
                      {area.icon || "📁"}
                    </div>
                    <div>
                      <h3 className="font-medium">{area.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {area._count?.objectives || 0} objetivos
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEditDialog(area)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir área?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta ação não pode ser desfeita. Todos os objetivos
                            desta área também serão excluídos.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(area.id)}
                            className="bg-destructive hover:bg-destructive/90"
                          >
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
