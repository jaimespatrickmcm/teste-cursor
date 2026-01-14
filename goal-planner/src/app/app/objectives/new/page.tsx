import { prisma } from "@/lib/prisma";
import { ObjectiveWizard } from "@/components/wizard/objective-wizard";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Folder } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NewObjectivePage() {
  const areas = await prisma.area.findMany({
    orderBy: { name: "asc" },
  });

  if (areas.length === 0) {
    return (
      <div>
        <PageHeader
          title="Novo Objetivo"
          description="Crie um objetivo e receba um plano de ação personalizado"
        />
        
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Folder className="w-16 h-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">Nenhuma área criada</h3>
            <p className="text-muted-foreground text-center mb-6">
              Você precisa criar pelo menos uma área antes de criar um objetivo
            </p>
            <Link href="/app/areas">
              <Button>
                Ir para Áreas
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Novo Objetivo"
        description="Responda algumas perguntas e receba um plano de ação personalizado"
      />
      
      <ObjectiveWizard areas={areas} />
    </div>
  );
}
