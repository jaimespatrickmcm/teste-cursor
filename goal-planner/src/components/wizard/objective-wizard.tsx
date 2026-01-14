"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { WizardContainer } from "./wizard-container";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WizardFormData } from "@/types";

interface Area {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
}

interface ObjectiveWizardProps {
  areas: Area[];
}

export function ObjectiveWizard({ areas }: ObjectiveWizardProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const currentYear = new Date().getFullYear();
  const defaultDueDate = `${currentYear}-12-31`;

  const [formData, setFormData] = useState<WizardFormData>({
    areaId: "",
    title: "",
    motivation: "",
    successMetric: "",
    constraints: "",
    resources: "",
    dueDate: defaultDueDate,
    difficulty: 3,
    stylePreference: "balanced",
  });

  const updateField = <K extends keyof WizardFormData>(
    field: K,
    value: WizardFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      const objectiveRes = await fetch("/api/objectives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          year: currentYear,
        }),
      });

      if (!objectiveRes.ok) {
        throw new Error("Failed to create objective");
      }

      const objective = await objectiveRes.json();

      const planRes = await fetch("/api/plans/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objectiveId: objective.id }),
      });

      if (!planRes.ok) {
        throw new Error("Failed to generate plan");
      }

      router.push(`/app/objectives/${objective.id}`);
    } catch (error) {
      console.error("Error:", error);
      setIsLoading(false);
    }
  };

  const steps = [
    {
      id: "area",
      title: "Área do Objetivo",
      description: "Selecione a área de vida relacionada a este objetivo",
      content: (
        <div className="space-y-2">
          <Label>Área *</Label>
          <Select
            value={formData.areaId}
            onValueChange={(value) => updateField("areaId", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione uma área" />
            </SelectTrigger>
            <SelectContent>
              {areas.map((area) => (
                <SelectItem key={area.id} value={area.id}>
                  {area.icon && <span className="mr-2">{area.icon}</span>}
                  {area.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ),
      validate: () => formData.areaId !== "",
    },
    {
      id: "title",
      title: "Qual é o seu objetivo?",
      description: "Descreva seu objetivo de forma clara e específica",
      content: (
        <div className="space-y-2">
          <Label htmlFor="title">Título do Objetivo *</Label>
          <Input
            id="title"
            placeholder="Ex: Economizar R$ 30.000 para emergências"
            value={formData.title}
            onChange={(e) => updateField("title", e.target.value)}
          />
        </div>
      ),
      validate: () => formData.title.trim() !== "",
    },
    {
      id: "motivation",
      title: "Por que isso é importante?",
      description: "Sua motivação vai te ajudar nos momentos difíceis",
      content: (
        <div className="space-y-2">
          <Label htmlFor="motivation">Motivação *</Label>
          <Textarea
            id="motivation"
            placeholder="Ex: Quero ter tranquilidade financeira..."
            value={formData.motivation}
            onChange={(e) => updateField("motivation", e.target.value)}
          />
        </div>
      ),
      validate: () => formData.motivation.trim() !== "",
    },
    {
      id: "metric",
      title: "Como medir o sucesso?",
      description: "Defina uma métrica clara para saber quando atingiu o objetivo",
      content: (
        <div className="space-y-2">
          <Label htmlFor="metric">Métrica de Sucesso *</Label>
          <Input
            id="metric"
            placeholder="Ex: R$ 30.000 na conta poupança"
            value={formData.successMetric}
            onChange={(e) => updateField("successMetric", e.target.value)}
          />
        </div>
      ),
      validate: () => formData.successMetric.trim() !== "",
    },
    {
      id: "constraints",
      title: "Quais são suas limitações?",
      description: "Restrições de tempo, dinheiro ou outras",
      content: (
        <div className="space-y-2">
          <Label htmlFor="constraints">Restrições (opcional)</Label>
          <Textarea
            id="constraints"
            placeholder="Ex: Só posso investir 2 horas por semana..."
            value={formData.constraints}
            onChange={(e) => updateField("constraints", e.target.value)}
          />
        </div>
      ),
    },
    {
      id: "resources",
      title: "Que recursos você tem?",
      description: "Tempo semanal, orçamento, suporte de outras pessoas",
      content: (
        <div className="space-y-2">
          <Label htmlFor="resources">Recursos Disponíveis</Label>
          <Textarea
            id="resources"
            placeholder="Ex: 5 horas por semana, R$ 500/mês..."
            value={formData.resources}
            onChange={(e) => updateField("resources", e.target.value)}
          />
        </div>
      ),
    },
    {
      id: "deadline",
      title: "Quando quer alcançar?",
      description: "Defina um prazo realista para seu objetivo",
      content: (
        <div className="space-y-2">
          <Label htmlFor="dueDate">Data Limite *</Label>
          <Input
            id="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={(e) => updateField("dueDate", e.target.value)}
            min={new Date().toISOString().split("T")[0]}
          />
        </div>
      ),
      validate: () => formData.dueDate !== "",
    },
    {
      id: "difficulty",
      title: "Qual a dificuldade?",
      description: "Isso nos ajuda a calibrar o plano de ação",
      content: (
        <div className="space-y-4">
          <Label>Dificuldade: {formData.difficulty}</Label>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">Fácil</span>
            <Slider
              value={[formData.difficulty]}
              onValueChange={([value]) => updateField("difficulty", value)}
              min={1}
              max={5}
              step={1}
              className="flex-1"
            />
            <span className="text-xs text-muted-foreground">Difícil</span>
          </div>
        </div>
      ),
    },
    {
      id: "style",
      title: "Estilo de trabalho preferido?",
      description: "Como você prefere distribuir o esforço",
      content: (
        <RadioGroup
          value={formData.stylePreference}
          onValueChange={(value) =>
            updateField("stylePreference", value as WizardFormData["stylePreference"])
          }
          className="space-y-2"
        >
          <label
            htmlFor="intensive"
            className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-secondary/50 cursor-pointer transition-colors"
          >
            <RadioGroupItem value="intensive" id="intensive" className="mt-0.5" />
            <div>
              <div className="font-medium text-sm">Intensivo</div>
              <div className="text-xs text-muted-foreground">
                Mais esforço no início
              </div>
            </div>
          </label>
          <label
            htmlFor="balanced"
            className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-secondary/50 cursor-pointer transition-colors"
          >
            <RadioGroupItem value="balanced" id="balanced" className="mt-0.5" />
            <div>
              <div className="font-medium text-sm">Equilibrado</div>
              <div className="text-xs text-muted-foreground">
                Esforço constante ao longo do tempo
              </div>
            </div>
          </label>
          <label
            htmlFor="sustainable"
            className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-secondary/50 cursor-pointer transition-colors"
          >
            <RadioGroupItem value="sustainable" id="sustainable" className="mt-0.5" />
            <div>
              <div className="font-medium text-sm">Sustentável</div>
              <div className="text-xs text-muted-foreground">
                Ritmo suave, prioriza bem-estar
              </div>
            </div>
          </label>
        </RadioGroup>
      ),
    },
  ];

  return (
    <WizardContainer steps={steps} onComplete={handleComplete} isLoading={isLoading} />
  );
}
