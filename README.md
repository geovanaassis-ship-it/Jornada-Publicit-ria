# Uma Jornada Publicitária

Plataforma de gestão do TCC de Publicidade e Propaganda da equipe (cliente: Baly Brasil).

> Seis trajetórias individuais. Uma jornada coletiva. Um destino: a formação em Publicidade e Propaganda.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · componentes no padrão shadcn/ui (Radix) · Supabase (PostgreSQL, Auth, RLS) · Vercel.

## Estado atual

| Fase | Conteúdo | Situação |
|---|---|---|
| 0–1 | Fundação: login por nickname, contas, gestores de contas, perfis, avatares, barra lateral, histórico imutável, RLS | **Pronta** e no ar |
| 2 | Missões, Kanban, comentários, colaboradores, histórico, carga de trabalho, página de cada integrante, painel inicial | **Pronta** e no ar |
| 3 | Disciplinas, entregáveis com peso e nota, orientações → missões, calendário, biblioteca de links | **Pronta** (rodar `20261210000003_academic.sql`) |
| 4 | Notificações e e-mails pelo Gmail da USCS | — |
| 5 | Indicadores | — |
| 6 | Mapa da jornada, XP, moedas, conquistas, loja | — |
| 7 | Revisão final e publicação | — |

## Como colocar no ar

### 1. Criar o Supabase pela Vercel

1. No painel da Vercel, abra o projeto **jornada-publicitaria** → aba **Storage** → **Create Database** → **Supabase** (plano Free, região **South America (São Paulo)**, a mesma das funções da Vercel) → conecte ao projeto.
2. A integração cria as variáveis `NEXT_PUBLIC_SUPABASE_URL`, a chave pública e `SUPABASE_SERVICE_ROLE_KEY` automaticamente.
3. No painel do Supabase (botão **Open in Supabase**), vá em **Authentication → Sign In / Providers → Email** e **desligue "Allow new users to sign up"**. As contas são criadas só pelos gestores.

### 2. Criar as tabelas

No Supabase, abra **SQL Editor**, cole o conteúdo de cada arquivo de `supabase/migrations/` (em ordem) e clique em **Run**.

Cada fase nova traz um arquivo novo nessa pasta. Rode só os que ainda não rodou, sempre em ordem:

| Arquivo | Fase |
|---|---|
| `20261210000001_foundation.sql` | 0–1: contas e perfis |
| `20261210000002_missions.sql` | 2: missões e carga de trabalho |
| `20261210000003_academic.sql` | 3: disciplinas, entregáveis, orientações e biblioteca |

Para conferir se o banco está em dia, abra `/api/saude` no site: cada tabela aparece como `true` quando existe.

A biblioteca guarda **links** (Drive, Canva, Figma, artigos), não arquivos enviados ao site.

### 3. Definir o código de configuração

Na Vercel, em **Settings → Environment Variables**, crie `SETUP_CODE` com um valor longo e aleatório (Production e Preview). Publique de novo (**Deployments → Redeploy**).

### 4. Criar a primeira conta

Abra o site. Sem nenhuma conta cadastrada, ele leva para **Configuração inicial**: informe o `SETUP_CODE`, seus dados e sua senha. Essa conta é **gestora de contas**.

### 5. Cadastrar a equipe

Em **Configurações → Integrantes**, use **Adicionar integrante** para cada pessoa. O sistema mostra uma senha provisória uma única vez; passe para a pessoa, que troca no primeiro acesso. Para escolher o segundo gestor, use **Tornar gestor** (máximo de 2).

## Desenvolvimento

```bash
npm install
cp .env.example .env.local   # preencha com as chaves do Supabase
npm run dev
```

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | Tipos do TypeScript |
| `npm test` | Testes unitários (Vitest) |
| `npm run test:db` | Sobe um PostgreSQL temporário, aplica as migrations e testa as regras de segurança (RLS). Requer PostgreSQL instalado. |

## Estrutura

```
src/
  app/(auth)/          login, configuração inicial, troca de senha
  app/(app)/           área logada (barra lateral + páginas)
  app/painel-de-estilo painel visual público para aprovação do estilo
  features/<domínio>/  actions.ts (gravações), queries.ts (leituras), schemas.ts (validação), components/
  components/          ui/ (botões, campos, diálogos), layout/, avatar/, art/ (ilustrações SVG)
  lib/                 supabase/ (clientes), auth.ts, env.ts, dates.ts
  proxy.ts             renova a sessão e redireciona quem não está logado
supabase/
  migrations/          SQL versionado (tabelas, funções, RLS)
  tests/               testes SQL das regras de segurança
docs/DECISOES.md       decisões técnicas e o porquê
```

## Segurança

- Toda gravação passa por uma Server Action que valida os dados (Zod) e confere a permissão, e o banco confere de novo com RLS.
- A chave secreta do Supabase só é usada no servidor (`src/lib/supabase/admin.ts`, marcado `server-only`).
- O histórico (`activity_log`) é gravado por triggers e não pode ser alterado nem apagado pelos usuários.
