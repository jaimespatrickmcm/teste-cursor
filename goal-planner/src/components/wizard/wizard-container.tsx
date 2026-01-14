"use client";

import { useState, ReactNode } from "react";
import { ChevronLeft, ChevronRight, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface WizardStep {
  id: string;
  title: string;
  description: string;
  content: ReactNode;
  validate?: () => boolean;
}

interface WizardContainerProps {
  steps: WizardStep[];
  onComplete: () => Promise<void>;
  isLoading?: boolean;
}

export function WizardContainer({ steps, onComplete, isLoading }: WizardContainerProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const progress = ((currentStep + 1) / steps.length) * 100;
  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;

  const handleNext = async () => {
    const step = steps[currentStep];
    if (step.validate && !step.validate()) {
      return;
    }

    if (isLastStep) {
      await onComplete();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (!isFirstStep) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">
            Passo {currentStep + 1} de {steps.length}
          </span>
          <span className="text-sm font-medium text-primary">
            {Math.round(progress)}%
          </span>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      {/* Step indicators */}
      <div className="flex items-center justify-center gap-1.5 mb-6">
        {steps.map((step, index) => (
          <button
            key={step.id}
            onClick={() => {
              if (index < currentStep) {
                setCurrentStep(index);
              }
            }}
            disabled={index > currentStep}
            className={cn(
              "w-2 h-2 rounded-full transition-all",
              index === currentStep
                ? "bg-primary w-6"
                : index < currentStep
                ? "bg-primary/40 cursor-pointer hover:bg-primary/60"
                : "bg-secondary"
            )}
          />
        ))}
      </div>

      {/* Step content */}
      <div className="bg-white rounded-xl border border-border p-6 shadow-card">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-foreground mb-1">
            {steps[currentStep].title}
          </h2>
          <p className="text-sm text-muted-foreground">
            {steps[currentStep].description}
          </p>
        </div>

        {steps[currentStep].content}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-5">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={isFirstStep || isLoading}
          className={cn(isFirstStep && "invisible")}
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Voltar
        </Button>

        <Button onClick={handleNext} disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Gerando...
            </>
          ) : isLastStep ? (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Gerar Plano
            </>
          ) : (
            <>
              Próximo
              <ChevronRight className="w-4 h-4 ml-1" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
