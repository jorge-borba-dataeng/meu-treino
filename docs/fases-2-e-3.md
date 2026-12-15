# Meu Treino: desenho das fases 2 e 3 (rascunho)

## Fase 2: login e banco

- Login sem senha: a pessoa digita o e-mail e recebe um código (Supabase Auth, OTP por e-mail). O app pede o código com `shouldCreateUser: true`: o primeiro código cria a conta. O cadastro aberto precisa estar ligado em Authentication > Sign In / Providers.
- Cadastro aberto desligado. Novas pessoas entram por convite (Authentication > Users > Invite ou Add user).
- E-mail: enquanto não houver SMTP próprio, o envio padrão do Supabase só entrega para os e-mails da equipe do projeto e tem limite baixo por hora. Para convidar outras pessoas, configure SMTP (Resend ou Brevo). A senha SMTP fica só no painel do Supabase.
- O modelo de e-mail de "Magic Link" precisa mostrar `{{ .Token }}` para o código aparecer.
- O login é opcional: sem conta, o app segue salvando só no aparelho, como na fase 1.
- Ao entrar pela primeira vez, se a conta está vazia, o app envia os dados do aparelho (perfis, planos, pesos, cargas, dieta e histórico). Se a conta e o aparelho têm dados, o app pergunta qual lado manter.
- Mudanças feitas em outro aparelho chegam na hora (Supabase Realtime), e o app confere de novo ao voltar para a tela.
- `js/cloud.js` imita a pequena API de documentos que o app já usava e grava em `docs` e `sessions`.
- CSP do `index.html` libera só `https://` e `wss://` do projeto Supabase em `connect-src`.
- `supabase-js` (MIT) vai copiado em `vendor/`, sem CDN.

### Tabelas (`supabase/migrations/20261215000000_inicial.sql`)

| Tabela | O que guarda | Quem acessa |
|---|---|---|
| docs | um documento por caminho: `meta` (lista de perfis) e `prof_`, `plan_`, `wt_`, `last_`, `nut_` + id do perfil | só o dono |
| sessions | treinos feitos, com cargas e repetições, por perfil | só o dono |
| workout_plans | histórico dos treinos montados, com origem manual, app ou claude | só o dono; o banco mantém os 3 últimos por perfil |
| user_api_keys | chave própria da Anthropic, cifrada | ninguém pelo navegador; só a Edge Function |
| claude_usage | uso do chat dentro do app | dono lê; Edge Function grava |

Funções:
- `registrar_treino(perfil, origem, plano)`: usada pelo app. Edições manuais seguidas (até 2 horas) contam como um treino só.
- `salvar_treino(plano, origem, observacao, perfil)`: usada pelo Claude (MCP). Grava no histórico e coloca como treino atual, numa transação.
- `perfil_principal()`: o primeiro perfil da conta, usado quando o Claude não diz qual.
- `apagar_perfil(perfil)`: apaga documentos, sessões e histórico de um perfil.

A lista de academias continua no arquivo estático `data/gyms.json`.

Testado num Postgres local (PGlite): ficam os 3 últimos treinos por perfil; duas edições manuais seguidas viram uma entrada; uma pessoa não vê nem grava dados da outra; caminhos fora do padrão são recusados; sem login nada é acessível; a tabela de chaves não abre nem para o dono; o histórico não pode ser editado.

## Fase 3: cada pessoa conecta o próprio Claude (MCP)

1. Publicar a Edge Function `mcp` (`supabase/functions/mcp/index.ts`, com `_shared/exercicios.json`), com verificação de JWT desligada (a função confere o token OAuth ela mesma).
2. Publicar o site com `oauth/consent.html` e `js/consent.js` (o script fica em arquivo separado por causa da CSP).
3. No Supabase, Authentication > URL Configuration: Site URL `https://jorge-borba-dataeng.github.io/meu-treino` (sem barra no fim). O endereço da página de permissão é o Site URL somado ao caminho do passo 4.
4. Authentication > OAuth Server: ligar, Authorization Path `/oauth/consent.html`, permitir registro dinâmico de clientes.
5. Cada pessoa, no Claude dela: Configurações > Conectores > Adicionar conector personalizado, com o endereço `https://<projeto>.supabase.co/functions/v1/mcp` (o app mostra e copia o endereço na aba Claude).
6. O Claude abre a página de permissão. Sem login, ela manda para o app, que pede o e-mail e o código e volta sozinho para a permissão. A pessoa toca Permitir.

Ferramentas que o Claude da pessoa recebe:

| Ferramenta | O que faz |
|---|---|
| ver_perfil | lê o perfil de treino |
| ver_treino_atual | lê o treino em uso |
| ultimos_treinos | lê os 3 últimos treinos montados |
| sessoes_recentes | lê as últimas sessões, para ajustar cargas |
| listar_exercicios | catálogo do app (58 exercícios), filtrável por grupo e equipamento |
| salvar_treino | salva um treino novo com origem claude; vira o treino atual |
| ver_dieta | lê a dieta atual e as metas do dia |
| salvar_dieta | salva uma dieta nova (mesmo formato da aba Dieta); mantém o registro do dia |

Tudo roda com o token da pessoa, então o RLS vale também para o Claude.

## Chat dentro do app com chave própria (opcional)

- A pessoa cola a chave da Anthropic uma vez; a Edge Function `claude` cifra com AES-GCM (chave mestra em segredo do Supabase) e guarda em `user_api_keys`. O app só mostra os 4 últimos dígitos.
- Os pedidos de chat vão do app para a Edge Function, que decifra a chave, chama a API e registra o uso em `claude_usage`. A chave nunca volta ao navegador.
- Quem não tiver chave usa o Claude dela pelo MCP, sem custo extra.

## Pontos a verificar antes de publicar

- Versões exatas de `@supabase/server` e `@modelcontextprotocol/server` no momento do deploy.
- Projeto Free do Supabase pausa depois de uma semana sem uso; o app avisa e os dados voltam ao reativar.
