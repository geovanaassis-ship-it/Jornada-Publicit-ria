# Decisões técnicas

Registro das decisões tomadas onde a especificação não definia o caminho, ou onde ela foi ajustada a pedido da equipe.

## Definidas com a equipe

| Decisão | Motivo |
|---|---|
| **Só os 6 integrantes acessam.** Não há contas de professores nem convidados. Professores aparecem apenas como nomes nas orientações. | Pedido da equipe. Remove o perfil de professor, convites e as regras de visibilidade por professor. |
| **Login por nickname e senha.** O e-mail institucional fica no perfil só para notificações. | Pedido da equipe. Internamente, o Supabase Auth usa o e-mail como identificador da conta; o servidor busca o e-mail pelo nickname e ele nunca vai para o navegador. |
| **Gestores de contas: no máximo 2.** Só eles criam contas, redefinem senhas, desativam integrantes e escolhem o outro gestor. Sobre o conteúdo do projeto, todos os integrantes têm as mesmas permissões. | Pedido da equipe (Geovana + um integrante a definir). Garantido no banco por trigger. |
| **E-mails pelo Gmail da USCS (SMTP com senha de app)**, sem Resend. | A Resend exige um domínio próprio verificado; a USCS usa Google Workspace. Mesmo método já usado pela equipe no projeto API-Call-me. |
| **Arte feita no próprio código (SVG).** | Pedido da equipe. Vetor fica nítido em qualquer tela e pesa pouco no celular. |

## Técnicas

| Decisão | Motivo |
|---|---|
| Supabase pela integração da Vercel | Variáveis de ambiente criadas automaticamente; um painel a menos para administrar. |
| `cacheComponents` do Next.js desligado | Todas as páginas dependem do usuário logado; o cache por componente não traria ganho e exigiria `<Suspense>` em toda leitura de sessão. |
| Componentes no padrão shadcn/ui escritos à mão | O registro do shadcn não estava acessível no ambiente de desenvolvimento. O resultado é o mesmo (código no repositório, sobre Radix + Tailwind). |
| Histórico por trigger genérico (`log_activity`) | Uma implementação para todas as tabelas, impossível de contornar pela aplicação. Grava só os campos que mudaram. |
| Ações de gestor via funções SQL `security definer` chamadas com a sessão do gestor | O histórico registra quem fez. A Admin API (criar conta, trocar senha) roda só no servidor. |
| Contas desativadas também são banidas no Supabase Auth | Impede o login, não só o acesso aos dados. Nada é apagado. |
| Senha provisória legível (ex.: `farol-4821-brisa`) gerada pelo servidor e mostrada uma vez | Fácil de ditar; obrigatória a troca no primeiro acesso. |
| Capacidade semanal no próprio perfil (padrão: 13 pontos) | Sem professores, não há informação privada a separar em outra tabela. 13 pontos ≈ uma tarefa complexa + algumas simples por semana. |
| Fuso horário fixo `America/Sao_Paulo` | Saudações, prazos e lembretes no horário de Brasília. |
| Menu mostra só áreas que já existem | Nenhum link para página que ainda não foi construída. |
| Painel de estilo público em `/painel-de-estilo` | Para a equipe aprovar a direção visual. Não contém dados. Pode ser removido depois da Fase 6. |
