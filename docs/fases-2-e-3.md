# Meu Treino: desenho das fases 2 e 3 (rascunho)

## Fase 2: login e banco

- Login sem senha: a pessoa digita o e-mail e recebe um código de 6 dígitos (Supabase Auth, OTP por e-mail).
- Cadastro aberto desligado. Novas pessoas entram por convite (Authentication > Users > Invite).
- E-mail enviado por SMTP próprio (Resend ou Brevo). A senha SMTP fica só no painel do Supabase.
- O app troca `localStorage` por Supabase com cache local: continua abrindo sem internet e sincroniza quando volta.
- Na primeira entrada, o app oferece subir os dados do aparelho (perfil, plano, pesos, sessões) para a conta.
- CSP do `index.html` passa a liberar `connect-src https://<projeto>.supabase.co`.
- `supabase-js` vai copiado para `vendor/` (sem CDN), mantendo a regra de só carregar arquivos do próprio app.

### Tabelas (`supabase/migrations/20261215000000_inicial.sql`)

| Tabela | O que guarda | Quem acessa |
|---|---|---|
| profiles | perfil de treino (um por conta) | só o dono |
| docs | treino atual, pesos, últimas cargas, dieta (mesmo formato do app) | só o dono |
| sessions | treinos feitos, com cargas e repetições | só o dono |
| workout_plans | histórico dos treinos montados, com origem manual, app ou claude | só o dono; o banco mantém os 3 últimos |
| gyms | lista de academias | qualquer pessoa logada lê; ninguém grava pelo app |
| user_api_keys | chave própria da Anthropic, cifrada | ninguém pelo navegador; só a Edge Function |
| claude_usage | uso do chat dentro do app | dono lê; Edge Function grava |

A função `salvar_treino(plano, origem)` grava o treino no histórico e já o coloca como treino atual, numa transação. Um gatilho apaga os mais antigos e deixa 3 por pessoa.

Testado num Postgres local (PGlite): com 5 treinos salvos ficam os 3 últimos; uma pessoa não vê nem grava dados da outra; sem login nada é acessível; a tabela de chaves não abre nem para o dono; o histórico não pode ser editado.

## Fase 3: cada pessoa conecta o próprio Claude (MCP)

1. No Supabase, ligar Authentication > OAuth Server, com registro dinâmico de clientes.
2. Publicar a Edge Function `mcp` (`supabase/functions/mcp/index.ts`).
3. Publicar `oauth/consent.html` no site (rascunho em `fase2/oauth/consent.html`; o script vai para arquivo separado para respeitar a CSP).
4. Cada pessoa, no Claude dela: Personalizar > Conectores > Adicionar conector personalizado, com a URL `https://<projeto>.supabase.co/functions/v1/mcp`. Funciona no plano Free do Claude.
5. O Claude abre a página de login do app, a pessoa entra com o código do e-mail e toca Permitir.

Ferramentas que o Claude da pessoa recebe:

| Ferramenta | O que faz |
|---|---|
| ver_perfil | lê o perfil de treino |
| ver_treino_atual | lê o treino em uso |
| ultimos_treinos | lê os 3 últimos treinos montados |
| sessoes_recentes | lê as últimas sessões, para ajustar cargas |
| listar_exercicios | catálogo do app (58 exercícios), filtrável por grupo e equipamento |
| salvar_treino | salva um treino novo com origem claude; vira o treino atual |

Tudo roda com o token da pessoa, então o RLS vale também para o Claude.

## Chat dentro do app com chave própria (opcional)

- A pessoa cola a chave da Anthropic uma vez; a Edge Function `claude` cifra com AES-GCM (chave mestra em segredo do Supabase) e guarda em `user_api_keys`. O app só mostra os 4 últimos dígitos.
- Os pedidos de chat vão do app para a Edge Function, que decifra a chave, chama a API e registra o uso em `claude_usage`. A chave nunca volta ao navegador.
- Quem não tiver chave usa o Claude dela pelo MCP, sem custo extra.

## Pontos a verificar antes de publicar

- Caminho da página de consentimento quando o site fica em subpasta (`/meu-treino/oauth/consent.html`).
- Versões exatas de `@supabase/server` e `@modelcontextprotocol/server` no momento do deploy.
- Projeto Free do Supabase pausa depois de uma semana sem uso; o app avisa e os dados voltam ao reativar.
