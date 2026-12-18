# Uma Jornada Publicitária

Plataforma de gestão do TCC de Publicidade e Propaganda da equipe (cliente: Baly Brasil).

> Seis trajetórias individuais. Uma jornada coletiva. Um destino: a formação em Publicidade e Propaganda.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · componentes no padrão shadcn/ui (Radix) · Supabase (PostgreSQL, Auth, RLS) · Vercel.

## Estado atual

| Fase | Conteúdo | Situação |
|---|---|---|
| 0–1 | Fundação: login por nickname, contas, gestores de contas, perfis, avatares, barra lateral, histórico imutável, RLS | **Pronta** e no ar |
| 2 | Missões, Kanban, comentários, colaboradores, histórico, carga de trabalho, página de cada integrante, painel inicial | **Pronta** e no ar |
| 3 | Disciplinas, entregáveis com peso e nota, orientações → missões, calendário, biblioteca de links | **Pronta** e no ar |
| 4 | Avisos no site, e-mails pelo Gmail da USCS e lembretes diários de prazo | **Pronta** (configurar o passo 6) |
| 5 | Indicadores: ritmo semanal, prazos, carga, disciplinas e participação | **Pronta** e no ar (sem SQL novo) |
| 6 | Mapa da jornada que anda pelas entregas, XP, moedas, níveis, conquistas, loja de itens do avatar | **Pronta** (rodar o SQL 006) |
| Extras | Financeiro (depósitos, gastos, meta do grupo) e Brainstorm (nuvem de ideias com nota de 1 a 5) | **Prontos** (rodar os SQL 008 e 009) |
| 7 | Revisão final: segurança, acessibilidade, celular, correção do voto no Brainstorm | **Pronta** e no ar (sem SQL novo) |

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
| `20261210000004_notifications.sql` | 4: avisos e lembretes |
| `20261210000005_rename_nickname.sql` | Gestores podem alterar o nickname de um integrante |
| `20261210000006_gamification.sql` | 6: XP, moedas, loja e compras (já calcula os pontos do que a equipe fez antes) |
| `20261211000007_more_shop_items.sql` | Mais 6 itens na loja (gorro, tiara, fones, óculos de coração, prancha, asas) |
| `20261214000008_finance.sql` | Financeiro: depósitos, gastos e meta do grupo |
| `20261218000009_brainstorm.sql` | Brainstorm: nuvem de ideias com nota de viabilidade |
| `20261218000010_deposit_reminder.sql` | Lembrete do depósito do mês (dias 1 e 10, só para quem não registrou) |
| `20261218000011_deposit_reminder_dec30.sql` | Lembrete extra do depósito em 30/12/2026 |
| `20261218000012_idea_reward.sql` | Ideia aprovada rende 3 moedas e 10 XP para quem teve a ideia |
| `20261218000013_closet.sql` | Guarda-roupa na loja: penteados, roupas, calçados e acessórios |
| `20261218000014_deposit_rewards.sql` | Depósito rende moedas (1 a cada R$ 10) e um vale-roupa a cada R$ 100, com aviso de parabéns |
| `20261218000015_circus_cosmos.sql` | Coleção circo, cosmos e heroínas (21 itens novos na loja) |
| `20261218000016_christmas.sql` | Coleção de Natal grátis até 05/01/2027 |
| `20261218000017_christmas_notice.sql` | Aviso da coleção de Natal para a equipe (site e e-mail) |
| `20261218000018_badge_awards.sql` | Aviso de insígnia nova (para quem ganhou; ouro e lendária também para a equipe) |

Para conferir se o banco está em dia, abra `/api/saude` no site: cada tabela aparece como `true` quando existe.

As **insígnias** (25 medalhas de bronze, prata, ouro e lendária, em Jornada e no perfil) são calculadas a partir do que já está no banco e aparecem ao lado do avatar de cada integrante. O SQL 018 liga o aviso de insígnia nova; as que cada um já tinha antes dele entram sem aviso.

A biblioteca guarda **links** (Drive, Canva, Figma, artigos), não arquivos enviados ao site.

### 3. Definir o código de configuração

Na Vercel, em **Settings → Environment Variables**, crie `SETUP_CODE` com um valor longo e aleatório (Production e Preview). Publique de novo (**Deployments → Redeploy**).

### 4. Criar a primeira conta

Abra o site. Sem nenhuma conta cadastrada, ele leva para **Configuração inicial**: informe o `SETUP_CODE`, seus dados e sua senha. Essa conta é **gestora de contas**.

### 5. Cadastrar a equipe

Em **Configurações → Integrantes**, use **Adicionar integrante** para cada pessoa. O sistema mostra uma senha provisória uma única vez; passe para a pessoa, que troca no primeiro acesso. Para escolher o segundo gestor, use **Tornar gestor** (máximo de 2).

### 6. Ligar os e-mails e os lembretes

Sem este passo, os avisos aparecem só no site. Nenhum e-mail é dado como enviado sem ter saído de verdade.

1. **Senha de app do Gmail.** Entre na conta Google que vai enviar os avisos e abra **Gerenciar sua Conta do Google → Segurança**. A verificação em duas etapas precisa estar ligada. Busque **Senhas de app**, crie uma com o nome "Jornada" e copie a senha de 16 letras. Se a opção não aparecer, a conta da faculdade pode ter bloqueado senhas de app; nesse caso, fale com a TI da USCS ou use outra conta Gmail.
2. Na Vercel, em **Settings → Environment Variables**, crie (marque **Sensitive**, ambiente **Production**):
   - `GMAIL_USER`: o endereço que envia.
   - `GMAIL_APP_PASSWORD`: a senha de app (com ou sem espaços).
   - `CRON_SECRET`: um texto longo e aleatório, com pelo menos 16 caracteres (use um gerador de senhas). É a chave que só o agendamento da Vercel conhece.
3. **Deployments → Redeploy** para valerem.
4. No site, em **Configurações → Avisos por e-mail**, clique em **Enviar e-mail de teste para mim**.

Os lembretes rodam todo dia às 8h (horário de Brasília), pelo agendamento em `vercel.json` (`lembretes-diarios`): missões que vencem amanhã, missões que venceram ontem, entregas em 3 dias ou amanhã e orientações do dia seguinte. Para rodar na hora, use **Schedules → Run Schedule** no painel da Vercel.

Cada integrante pode desligar os e-mails em Configurações; os avisos no site continuam.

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
  app/painel-de-estilo painel visual do estilo (só com login)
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
- Cabeçalhos de segurança em todas as páginas (`next.config.ts`): o site não abre dentro de outro site, não envia formulários para fora e não pede câmera, microfone nem localização.
- Todas as tabelas têm RLS; nada é apagado de verdade, só arquivado (`archived_at`).
