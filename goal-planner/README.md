# Goal Planner 🎯

Um aplicativo web minimalista e elegante (estilo Apple) para planejamento de metas anuais pessoais. Defina objetivos, responda perguntas guiadas e receba um plano de ação detalhado com marcos, tarefas e rotinas semanais.

![Goal Planner](https://via.placeholder.com/1200x630/2F6FED/FFFFFF?text=Goal+Planner)

## ✨ Funcionalidades

- **Áreas de Vida**: Organize objetivos por categorias (Finanças, Saúde, Carreira, etc.)
- **Wizard de Objetivos**: Crie metas respondendo perguntas guiadas
- **Geração de Planos**: Receba planos SMART com marcos e tarefas automaticamente
- **Acompanhamento**: Visualize progresso e marque tarefas como concluídas
- **Revisão Semanal**: Reflita sobre seu progresso semanalmente
- **Modo IA ou Mock**: Use Claude AI ou geração local determinística

## 🛠️ Stack Tecnológica

- **Frontend**: Next.js 15 (App Router) + TypeScript
- **Estilização**: TailwindCSS + shadcn/ui
- **Ícones**: Lucide React
- **Animações**: Framer Motion
- **Banco de Dados**: SQLite (Prisma ORM)
- **Validação**: Zod
- **IA**: Claude API (opcional)

## 🚀 Setup Rápido

### Pré-requisitos

- Node.js 18+
- pnpm (recomendado) ou npm

### Instalação

```bash
# Clone o repositório
cd goal-planner

# Instale as dependências
pnpm install

# Configure as variáveis de ambiente
cp .env.example .env

# Gere o cliente Prisma
pnpm db:generate

# Execute as migrações do banco
pnpm db:migrate

# (Opcional) Execute o seed para dados iniciais
pnpm db:seed

# Inicie o servidor de desenvolvimento
pnpm dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## 📝 Variáveis de Ambiente

```env
# Banco de dados (SQLite local)
DATABASE_URL="file:./dev.db"

# Modo de IA: "claude" ou "mock"
# - claude: usa a API do Claude para gerar planos personalizados
# - mock: usa geração determinística local (funciona sem API key)
AI_MODE="mock"

# Chave da API do Claude (necessária apenas se AI_MODE="claude")
# Obtenha em: https://console.anthropic.com/
CLAUDE_API_KEY=""
```

## 🔄 Alternando Modos de IA

### Modo Mock (Padrão)

O modo mock gera planos determinísticos sem necessidade de API externa. Ideal para desenvolvimento e demonstração.

```env
AI_MODE="mock"
```

### Modo Claude

Para usar a IA do Claude para planos personalizados:

1. Obtenha uma API key em [console.anthropic.com](https://console.anthropic.com)
2. Configure no `.env`:

```env
AI_MODE="claude"
CLAUDE_API_KEY="sk-ant-..."
```

O sistema automaticamente faz fallback para modo mock se a API falhar.

## 📦 Comandos Disponíveis

```bash
pnpm dev          # Servidor de desenvolvimento
pnpm build        # Build de produção
pnpm start        # Inicia build de produção
pnpm lint         # Executa linter

pnpm db:generate  # Gera cliente Prisma
pnpm db:migrate   # Executa migrações
pnpm db:push      # Push do schema (sem migration)
pnpm db:seed      # Popula banco com dados iniciais
pnpm db:studio    # Abre Prisma Studio (UI do banco)
```

## 🗂️ Estrutura do Projeto

```
goal-planner/
├── prisma/
│   ├── schema.prisma    # Schema do banco de dados
│   └── seed.ts          # Script de seed
├── src/
│   ├── app/
│   │   ├── api/         # Route handlers (API)
│   │   ├── app/         # Páginas autenticadas
│   │   └── page.tsx     # Landing page
│   ├── components/
│   │   ├── layout/      # Sidebar, headers
│   │   ├── ui/          # shadcn components
│   │   └── wizard/      # Wizard de objetivos
│   ├── lib/
│   │   ├── prisma.ts    # Cliente Prisma
│   │   ├── utils.ts     # Utilitários
│   │   ├── mock-planner.ts    # Gerador mock
│   │   ├── claude-planner.ts  # Integração Claude
│   │   └── plan-generator.ts  # Orquestrador
│   └── types/
│       └── index.ts     # Tipos TypeScript
├── .env.example
└── package.json
```

## 🔄 Migrando para PostgreSQL

O projeto usa SQLite para simplicidade, mas pode ser facilmente migrado para PostgreSQL:

1. Instale o driver do PostgreSQL:
```bash
pnpm add pg
```

2. Atualize `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

3. Atualize `DATABASE_URL` no `.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/goalplanner"
```

4. Regenere e migre:
```bash
pnpm db:generate
pnpm db:migrate
```

## 📱 Screenshots

### Dashboard
Visão geral do progresso com cards de estatísticas e tarefas próximas.

### Wizard de Objetivos
Processo guiado em 9 passos para definir metas SMART.

### Detalhes do Objetivo
Visualize plano completo com marcos, tarefas e rotina semanal.

### Revisão Semanal
Checklist de tarefas e perguntas para reflexão.

## 🎨 Design System

- **Cores**:
  - Primary: `#2F6FED` (azul)
  - Accent: `#E94B35` (vermelho)
  - Background: `#F7F7F8`
  - Foreground: `#111827`

- **Tipografia**: System fonts (SF Pro, -apple-system)

- **Bordas**: 20px radius nos cards

- **Sombras**: Sutis e suaves

## 📄 Licença

MIT

---

Feito com ❤️ usando Next.js, TailwindCSS e shadcn/ui
