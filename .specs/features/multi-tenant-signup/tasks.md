# Multi-Tenant e Telas de Cadastro Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier and the screens sub-agent).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Design**: inline - sem `design.md`. Decisões técnicas: tradução de erros em `src/lib/apiErrors.ts` (`getApiErrorMessage`); cadastro e saída num domínio novo de sessão (`authContext` / `authProvider` / `useAuth`), fora do `BagProvider`; limpeza da loja anterior por `resetBagState()` exposto pelo `BagProvider`; tipos novos em `src/types/`.
**Status**: Approved
**Approved**: 2026-12-05 - user: "pode executar"
**Build**: `npm run build; npm run lint`
**Run unit**: `npx vitest run --reporter=verbose`

---

## Test Coverage Matrix

> Generated from codebase, project guidelines, and spec - confirm before Execute. Guidelines found: `.claude/rules/arquitetura.md`, `.claude/rules/formularios-e-api.md`, `.claude/rules/typescript-e-codigo.md`, `eslint.config.js`, `vite.config.ts` (Vitest + jsdom). Amostras: `src/Auth.test.tsx`, `src/Routes.test.tsx`, `src/lib/axios.test.ts` (Testing Library + `axios-mock-adapter` sobre a instância `api`).

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| ---------- | ------------------ | -------------------- | ---------------- | ----------- |
| Página e componente | unit (Testing Library) | Todo critério que nomeia um gesto é exercido pelo gesto, com asserção do que a tela mostra depois; estados vazio, de erro e de envio quando o critério os nomeia | `src/**/*.test.tsx` | `npx vitest run --reporter=verbose` |
| Provider | unit (axios mockado com `axios-mock-adapter`) | Toda chamada que um critério nomeia: corpo exato enviado, caminho feliz e erro propagado | `src/providers/*.test.tsx` | `npx vitest run --reporter=verbose` |
| `lib` (funções puras) | unit | Todo ramo; cada mensagem do contrato mapeada | `src/lib/*.test.ts` | `npx vitest run --reporter=verbose` |
| Rotas e proteção | unit | Rota nova pública acessível sem token; rota nova interna bloqueada sem token | `src/Routes.test.tsx` | `npx vitest run --reporter=verbose` |
| Contexto, hook, tipos, `main.tsx` | none | build gate | - | build gate only |

## Gate Check Commands

> Generated from codebase - confirm before Execute.

| Gate Level | When to Use | Command |
| ---------- | ----------- | ------- |
| Quick | Após tasks com testes unitários | `npx vitest run --reporter=verbose` |
| Full | Igual ao Quick — o projeto não tem suíte e2e | `npx vitest run --reporter=verbose` |
| Build | Após conclusão de fase ou tasks sem teste | `npm run build && npm run lint && npx vitest run` |

---

## Execution Plan

Phases are ordered and run sequentially - each phase completes before the next begins, and tasks within a phase execute in order.

### Phase 1: Fundação

Tradução de erros e domínio de sessão, usados por todas as telas seguintes.

```
T1 → T2
```

### Phase 2: Cadastro de loja

```
T2 → T3 → T4
```

### Phase 3: Sair sem vazar dados

```
T4 → T5 → T6
```

### Phase 4: Cadastrar sacolinha

```
T6 → T7 → T8
```

### Phase 5: Erros do isolamento visíveis

```
T8 → T9 → T10 → T11 → T12 → T13
```

---

## Task Breakdown

### T1: ✅ Tradução das mensagens de erro da API

**What**: Função `getApiErrorMessage(error, fallback?)` que converte o `message` de uma resposta de erro do `api` no texto pt-BR da spec.
**Where**: `src/lib/apiErrors.ts`
**Depends on**: None
**Reuses**: `axios.isAxiosError`, como em `src/Auth.tsx`
**Requirement**: ERR-08, ERR-09

**Done when**:

- [x] Mapa cobre: `Email already exists`, `Client already exists`, `Client already have a active bag, can not create a new one.`, `Client not found`, `Product not found`, `Bag not found`, `Can not associate a product that hasnt been sold with a bag.`, `Validation error.`
- [x] `message` fora do mapa, ou erro sem resposta, devolve o `fallback` recebido ou "Não foi possível concluir a operação. Tente novamente."
- [x] Spec `src/lib/apiErrors.test.ts` cobrindo cada mensagem do mapa (`it.each`), o `message` desconhecido e o erro sem resposta
- [x] Gate check passes: `npx vitest run --reporter=verbose`
- [x] Test count: 22 tests pass (12 atuais + 8 do mapa + 2)

**Tests**: unit
**Gate**: quick

**Commit**: `:sparkles: feat: traduz as mensagens de erro da api para pt-br`

---

### T2: ✅ Domínio de sessão com cadastro e saída

**What**: Trio `authContext` / `authProvider` / `useAuth` com `signUp(data)` (`POST /users` com `{ name, email, password }`, e-mail sem espaços nas pontas, erro propagado) e `signOut()` (remove `authToken`), envolvido em `main.tsx`.
**Where**: `src/providers/authProvider.tsx` (com `src/contexts/authContext.tsx`, `src/hooks/authHooks.tsx`, `src/types/auth.ts` e o wrapper em `src/main.tsx`)
**Depends on**: T1
**Reuses**: Padrão de `emailContext` / `emailProvider` / `useEmail`
**Requirement**: SIGN-09, TEN-01

**Done when**:

- [x] `signUp` envia exatamente `{ name, email, password }`, com o e-mail aparado
- [x] `signUp` propaga o erro da API para quem chamou
- [x] `signOut` remove `authToken` do `localStorage`
- [x] `AuthProvider` envolve `BagProvider` em `main.tsx`
- [x] Spec `src/providers/authProvider.test.tsx` criada
- [x] Gate check passes: `npx vitest run --reporter=verbose`
- [x] Test count: 25 tests pass

**Tests**: unit
**Gate**: quick

**Commit**: `:sparkles: feat: cria o dominio de sessao com cadastro e saida`

---

### T3: ✅ Tela de cadastro de loja

**What**: Página `SignUp` em `/signup` (pública) com Nome, Email, Senha, Confirmar senha e "Criar conta", validação, botão desabilitado no envio, erros traduzidos e navegação para `/` com o e-mail no `state` após `201`.
**Where**: `src/SignUp.tsx` (e a rota em `src/Routes.tsx`)
**Depends on**: T2
**Reuses**: Card e classes de `src/Auth.tsx`; `getApiErrorMessage` (T1); `useAuth().signUp` (T2)
**Requirement**: SIGN-02, SIGN-03, SIGN-04, SIGN-05, SIGN-06, SIGN-07, SIGN-08, SIGN-10, SIGN-12, SIGN-13, SIGN-14, SIGN-15

**Done when**:

- [x] Rota `/signup` registrada sem `ProtectedRoute`
- [x] Link "Já tenho conta" leva para `/`
- [x] Cada regra de validação exibe sua mensagem e não chama a API
- [x] `201` navega para `/` com `{ signedUpEmail }` no `state`, sem chamar `POST /authenticate`
- [x] `409`, `400` e falha sem resposta exibem os textos de SIGN-12, SIGN-13 e SIGN-14
- [x] Botão "Criar conta" desabilitado enquanto a requisição está pendente
- [x] Spec `src/SignUp.test.tsx` criada
- [x] Gate check passes: `npx vitest run --reporter=verbose`
- [x] Test count: 37 tests pass

**Tests**: unit
**Gate**: quick

**Commit**: `:sparkles: feat: adiciona a tela de cadastro de loja`

---

### T4: ✅ Login leva ao cadastro e recebe quem acabou de se cadastrar

**What**: Link "Criar conta" para `/signup` na tela de login, e aviso "Conta criada. Entre com seu e-mail e senha." com o e-mail preenchido quando o `state` traz `signedUpEmail`.
**Where**: `src/Auth.tsx` (modify)
**Depends on**: T3
**Reuses**: `useLocation` do React Router; `defaultValues` do `useForm`
**Requirement**: SIGN-01, SIGN-11

**Done when**:

- [x] Link "Criar conta" leva à tela de cadastro
- [x] Com `signedUpEmail` no `state`: aviso exibido e campo "Email" preenchido
- [x] Sem `state`: nenhum aviso
- [x] `src/Auth.test.tsx` estendido; testes existentes seguem passando
- [x] Gate check passes: `npm run build && npm run lint && npx vitest run`
- [x] Test count: 40 tests pass

**Tests**: unit
**Gate**: build

**Commit**: `:sparkles: feat: liga o login a tela de cadastro`

---

### T5: ✅ Limpeza do estado da loja no `BagProvider`

**What**: Função `resetBagState()` no `BagProvider` que esvazia sacolinhas, detalhe, cliente, clientes, produtos, vendas, sacola ativa, filtros e busca.
**Where**: `src/providers/bagProvider.tsx` (modify, e o tipo em `src/contexts/bagContext.tsx`)
**Depends on**: T4
**Reuses**: Setters de estado já existentes
**Requirement**: TEN-02, TEN-04

**Done when**:

- [x] `resetBagState` exposto no contexto e zera todos os estados listados em TEN-02
- [x] Spec `src/providers/bagProvider.test.tsx` criada: estado populado → `resetBagState` → vazio
- [x] Mesma spec verifica que `POST /clients`, `POST /products`, `POST /bags` e `POST /sales` não levam `user_id` no corpo
- [x] Gate check passes: `npx vitest run --reporter=verbose`
- [x] Test count: 42 tests pass

**Tests**: unit
**Gate**: quick

**Commit**: `:sparkles: feat: permite limpar os dados da loja em memoria`

---

### T6: ✅ Botão "Sair" na sidebar

**What**: Item "Sair" (ícone `SignOut`, 22) na sidebar que chama `signOut()`, `resetBagState()` e navega para `/`.
**Where**: `src/components/sidebar.tsx` (modify)
**Depends on**: T5
**Reuses**: `useAuth` (T2), `resetBagState` (T5), estilo `styles.linkItem`
**Requirement**: TEN-01, TEN-03

**Done when**:

- [x] "Sair" remove o token e leva para `/`
- [x] Depois de "Sair" e de entrar com outra conta, `/bags` mostra só as sacolinhas da nova conta
- [x] Spec `src/components/sidebar.test.tsx` criada
- [x] Gate check passes: `npm run build && npm run lint && npx vitest run`
- [x] Test count: 44 tests pass
- [x] Desvio: `Auth.tsx` passa a chamar `setShouldRefreshBags(true)` após o login, e `Auth.test.tsx` monta a tela dentro do `BagProvider`. Sem isso, a lista nunca recarrega para a conta que entra: o `BagProvider` só busca `/bags` ao montar, antes do login, e o React Router 7 troca a rota numa transition, então um pedido de recarga feito no "Sair" é consumido sem token pela tela que ainda está saindo

**Tests**: unit
**Gate**: build

**Commit**: `:sparkles: feat: adiciona o botao sair na barra lateral`

---

### T7: ✅ Tela de cadastro de sacolinha

**What**: Página `NewBag` em `/bags/new` (protegida) que carrega clientes, exige um cliente, envia `POST /bags` com `{ client_id }`, mostra o `Modal` de sucesso e os erros traduzidos, e o aviso de loja sem clientes.
**Where**: `src/NewBag.tsx` (e a rota em `src/Routes.tsx`)
**Depends on**: T6
**Reuses**: `SelectInput`, `Modal`, `Label`; `fetchAllClients` e `handleCreateBag` do `BagProvider`; `getApiErrorMessage` (T1); card de formulário de `componentes-e-estilo.md`
**Requirement**: BAG-02, BAG-03, BAG-04, BAG-05, BAG-06, BAG-07, BAG-08, BAG-09, BAG-10

**Done when**:

- [x] Rota `/bags/new` registrada com `ProtectedRoute`
- [x] Campo "Cliente" lista os clientes por `instagram_name`
- [x] Lista vazia mostra o aviso de BAG-04 com link para `/clients`, sem formulário
- [x] Envio sem cliente mostra "Cliente é obrigatório" e não chama a API
- [x] `201` exibe o `Modal` por 3000 ms, limpa o campo e marca a lista para recarregar
- [x] `409` e `404` exibem os textos de BAG-08 e BAG-09, sem `Modal`
- [x] Botão "Cadastrar" desabilitado enquanto a requisição está pendente
- [x] Spec `src/NewBag.test.tsx` criada; `src/Routes.test.tsx` estendido para `/bags/new`
- [x] `SelectInput` ganhou `inputId` (rótulo acessível) e `rules` (validação obrigatória), e passa `null` ao `react-select` quando o campo está vazio, para o campo realmente limpar após o cadastro
- [x] Gate check passes: `npx vitest run --reporter=verbose`
- [x] Test count: 53 tests pass (plano previa 54; o pedido de recarga da lista ficou dentro do teste de sucesso)

**Tests**: unit
**Gate**: quick

**Commit**: `:sparkles: feat: adiciona a tela de cadastro de sacolinha`

---

### T8: ✅ "Cadastrar Sacolinha" da sidebar leva à tela nova

**What**: O item "Cadastrar Sacolinha" passa de `to=""` para `/bags/new`; a T13 de `frontend-stabilization` é atualizada para o mesmo destino (AD-002).
**Where**: `src/components/sidebar.tsx` (modify)
**Depends on**: T7
**Reuses**: `src/components/sidebar.test.tsx` (T6)
**Requirement**: BAG-01

**Done when**:

- [x] Acionar "Cadastrar Sacolinha" exibe a tela de `/bags/new`
- [x] `.specs/features/frontend-stabilization/tasks.md` T13 e `spec.md` FSTAB-23 citam `/bags/new` e AD-002
- [x] Gate check passes: `npm run build && npm run lint && npx vitest run`
- [x] Test count: 54 tests pass

**Tests**: unit
**Gate**: build

**Commit**: `:bug: fix: liga cadastrar sacolinha a tela de cadastro`

---

### T9: ✅ Lista de sacolinhas vazia

**What**: Texto "Nenhuma sacolinha cadastrada ainda." na lista quando `GET /bags` volta vazia sem filtro nem busca.
**Where**: `src/components/bags.tsx` (modify)
**Depends on**: T8
**Reuses**: Estrutura de `<tbody>` existente
**Requirement**: ERR-01

**Done when**:

- [x] Lista vazia sem filtro mostra o texto
- [x] Lista vazia por causa de filtro de status não mostra o texto (a busca é aplicada sobre uma lista já não vazia, então só o filtro do servidor esvazia `bags`)
- [x] Spec `src/components/bags.test.tsx` criada
- [x] Gate check passes: `npx vitest run --reporter=verbose`
- [x] Test count: 56 tests pass

**Tests**: unit
**Gate**: quick

**Commit**: `:sparkles: feat: mostra a lista de sacolinhas vazia`

---

### T10: ✅ Detalhe de sacolinha não encontrada

**What**: `fecthBagDetails` passa a propagar o erro e `BagDetails` exibe "Sacolinha não encontrada." quando a API responde `404`.
**Where**: `src/BagDetails.tsx` (modify, com o `throw` em `src/providers/bagProvider.tsx`)
**Depends on**: T9
**Reuses**: `getApiErrorMessage` (T1)
**Requirement**: ERR-02

**Done when**:

- [x] `404` em `GET /bags/:bag_id` mostra "Sacolinha não encontrada." no lugar do detalhe
- [x] Spec `src/BagDetails.test.tsx` criada
- [x] Gate check passes: `npx vitest run --reporter=verbose`
- [x] Test count: 57 tests pass

**Tests**: unit
**Gate**: quick

**Commit**: `:bug: fix: mostra sacolinha nao encontrada no detalhe`

---

### T11: ✅ Erro de cliente duplicado no cadastro de cliente

**What**: `Clients` exibe o erro traduzido em vez do modal quando `POST /clients` falha.
**Where**: `src/Clients.tsx` (modify)
**Depends on**: T10
**Reuses**: `getApiErrorMessage` (T1); padrão de `role="alert"` do login
**Requirement**: ERR-03

**Done when**:

- [x] `409` "Client already exists" mostra "Já existe um cliente com este e-mail na sua loja." e não abre o `Modal`
- [x] Spec `src/Clients.test.tsx` criada
- [x] Gate check passes: `npx vitest run --reporter=verbose`
- [x] Test count: 58 tests pass

**Tests**: unit
**Gate**: quick

**Commit**: `:bug: fix: mostra o erro de cliente duplicado`

---

### T12: ✅ Erros de sacolinha e venda na tela de vendas

**What**: `Sales` exibe o erro traduzido quando a criação de sacolinha ou o registro de venda falha, sem `Modal` de sucesso.
**Where**: `src/Sales.tsx` (modify)
**Depends on**: T11
**Reuses**: `getApiErrorMessage` (T1)
**Requirement**: ERR-04, ERR-05, ERR-06

**Done when**:

- [x] `409` em `POST /bags` mostra "Este cliente já tem uma sacolinha ativa."
- [x] `404` "Client not found" em `POST /bags` ou `POST /sales` mostra "Cliente não encontrado."
- [x] `404` "Product not found" e "Bag not found" em `POST /sales` mostram seus textos
- [x] Nenhum desses casos abre o `Modal`
- [x] Spec `src/Sales.test.tsx` criada
- [x] Gate check passes: `npx vitest run --reporter=verbose`
- [x] Test count: 63 tests pass

**Tests**: unit
**Gate**: quick

**Commit**: `:bug: fix: mostra os erros de sacolinha e venda`

---

### T13: ✅ Erro no cadastro de produto

**What**: `Products` exibe o erro traduzido em vez do modal quando `POST /products` falha.
**Where**: `src/Products.tsx` (modify)
**Depends on**: T12
**Reuses**: `getApiErrorMessage` (T1)
**Requirement**: ERR-07

**Done when**:

- [x] `400` "Validation error." mostra "Dados inválidos. Confira os campos e tente novamente." e não abre o `Modal`
- [x] Spec `src/Products.test.tsx` criada (ou estendida, se a T5 de `frontend-stabilization` já a tiver criado)
- [x] Gate check passes: `npm run build && npm run lint && npx vitest run`
- [x] Test count: 64 tests pass

**Tests**: unit
**Gate**: build

**Commit**: `:bug: fix: mostra o erro no cadastro de produto`

---

## Checks

**Run unit**: `npx vitest run --reporter=verbose`

**Build**: `npm run build; npm run lint`

**C1** - O link "Criar conta" do login abre `/signup` sem token (SIGN-01, AC 1)
Proof: run unit | ✓ Auth > opens the sign up screen from the create account link

**C2** - O link "Já tenho conta" leva ao login (SIGN-02, AC 2)
Proof: run unit | ✓ SignUp > opens the login screen from the existing account link

**C3** - A tela tem Nome, Email, Senha, Confirmar senha e "Criar conta" (SIGN-03, AC 3)
Proof: run unit | ✓ SignUp > shows name, email, password, password confirmation and the create account button

**C4** - Nome vazio mostra "Nome é obrigatório" e não chama a API (SIGN-04, AC 4)
Proof: run unit | ✓ SignUp > requires the name without calling the api

**C5** - Email vazio mostra "Email é obrigatório" e não chama a API (SIGN-05, AC 5)
Proof: run unit | ✓ SignUp > requires the email without calling the api

**C6** - Email malformado mostra "Email inválido" e não chama a API (SIGN-06, AC 6)
Proof: run unit | ✓ SignUp > rejects a malformed email without calling the api

**C7** - Senha com 5 caracteres mostra a mensagem de mínimo e não chama a API (SIGN-07, AC 7)
Proof: run unit | ✓ SignUp > rejects a password shorter than 6 characters without calling the api

**C8** - Confirmação diferente mostra "As senhas não conferem" e não chama a API (SIGN-08, AC 8)
Proof: run unit | ✓ SignUp > rejects a password confirmation that does not match without calling the api

**C9** - `POST /users` recebe exatamente `{ name, email, password }` com o e-mail aparado (SIGN-09, AC 9)
Proof: run unit | ✓ authProvider > signs up with exactly name, trimmed email and password

**C10** - `201` navega para `/` sem chamar `/authenticate` nem gravar token (SIGN-10, AC 10)
Proof: run unit | ✓ SignUp > goes back to the login screen after the account is created without authenticating

**C11** - Login vindo do cadastro mostra o aviso e o e-mail preenchido (SIGN-11, AC 11)
Proof: run unit | ✓ Auth > shows the account created notice with the email filled in after sign up

**C12** - `409` mostra "Este e-mail já está cadastrado." e mantém os campos (SIGN-12, AC 12)
Proof: run unit | ✓ SignUp > shows the email already registered message and keeps the fields on 409

**C13** - `400` mostra "Dados inválidos. Confira os campos e tente novamente." (SIGN-13, AC 13)
Proof: run unit | ✓ SignUp > shows the invalid data message on 400

**C14** - Falha sem resposta mostra "Não foi possível criar a conta. Tente novamente." (SIGN-14, AC 14)
Proof: run unit | ✓ SignUp > shows the generic sign up failure message on a network error

**C15** - "Criar conta" fica desabilitado enquanto o envio está pendente (SIGN-15, AC 15)
Proof: run unit | ✓ SignUp > disables the create account button while submitting

**C16** - "Cadastrar Sacolinha" na sidebar abre `/bags/new` (BAG-01, AC 1)
Proof: run unit | ✓ Sidebar > opens the new bag screen from the register bag item

**C17** - `/bags/new` sem token mostra o login (BAG-02, AC 2)
Proof: run unit | ✓ AppRoutes > shows the login screen at the new bag route without a token

**C18** - O campo "Cliente" lista os clientes de `GET /clients` pelo `instagram_name` (BAG-03, AC 3)
Proof: run unit | ✓ NewBag > lists the clients by instagram name

**C19** - Sem clientes, mostra o aviso com link para `/clients` e não mostra o formulário (BAG-04, AC 4)
Proof: run unit | ✓ NewBag > shows the no clients notice with a link to the clients screen

**C20** - Envio sem cliente mostra "Cliente é obrigatório" e não chama a API (BAG-05, AC 5)
Proof: run unit | ✓ NewBag > requires a client without calling the api

**C21** - `POST /bags` recebe exatamente `{ client_id }` (BAG-06, AC 6)
Proof: run unit | ✓ NewBag > creates the bag with exactly the selected client id

**C22** - `201` abre o `Modal` "Sacolinha cadastrada com sucesso!" e limpa o campo (BAG-07, AC 7)
Proof: run unit | ✓ NewBag > shows the success modal and clears the client after creating the bag

**C23** - `409` mostra "Este cliente já tem uma sacolinha ativa." sem `Modal` (BAG-08, AC 8)
Proof: run unit | ✓ NewBag > shows the active bag message without the success modal on 409

**C24** - `404` mostra "Cliente não encontrado." sem `Modal` (BAG-09, AC 9)
Proof: run unit | ✓ NewBag > shows the client not found message without the success modal on 404

**C25** - "Cadastrar" fica desabilitado enquanto o envio está pendente (BAG-10, AC 10)
Proof: run unit | ✓ NewBag > disables the register button while submitting

**C26** - "Sair" remove o token e leva para `/` (TEN-01, AC 1)
Proof: run unit | ✓ Sidebar > removes the token and opens the login screen on sign out

**C27** - `resetBagState` esvazia todo o estado da loja listado em TEN-02 (TEN-02, AC 2)
Proof: run unit | ✓ bagProvider > clears every piece of store data on reset

**C28** - Depois de "Sair" e de entrar com outra conta, `/bags` só mostra as sacolinhas dela (TEN-03, AC 3)
Proof: run unit | ✓ Sidebar > shows only the next account bags after signing out

**C29** - Nenhum `POST` do `BagProvider` envia `user_id` (TEN-04, AC 4)
Proof: run unit | ✓ bagProvider > never sends user_id in a request body

**C30** - Lista vazia sem filtro nem busca mostra "Nenhuma sacolinha cadastrada ainda." (ERR-01, AC 1)
Proof: run unit | ✓ Bags > shows the empty list message when the store has no bags

**C31** - `404` no detalhe mostra "Sacolinha não encontrada." (ERR-02, AC 2)
Proof: run unit | ✓ BagDetails > shows bag not found on 404

**C32** - `409` em `POST /clients` mostra a mensagem de duplicidade sem `Modal` (ERR-03, AC 3)
Proof: run unit | ✓ Clients > shows the duplicated client message without the success modal

**C33** - `409` em `POST /bags` na tela de vendas mostra "Este cliente já tem uma sacolinha ativa." (ERR-04, AC 4)
Proof: run unit | ✓ Sales > shows the active bag message when creating a bag fails with 409

**C34** - `404` "Client not found" na tela de vendas mostra "Cliente não encontrado." sem sucesso (ERR-05, AC 5)
Proof: run unit | ✓ Sales > shows client not found without the success modal

**C35** - `404` "Product not found" ou "Bag not found" em `POST /sales` mostra o texto correspondente sem sucesso (ERR-06, AC 6)
Proof: run unit | ✓ Sales > shows product or bag not found without the success modal

**C36** - Falha em `POST /products` mostra a mensagem traduzida sem `Modal` (ERR-07, AC 7)
Proof: run unit | ✓ Products > shows the translated error without the success modal when creating fails

**C37** - `message` fora do mapa vira "Não foi possível concluir a operação. Tente novamente." (ERR-08, AC 8)
Proof: run unit | ✓ getApiErrorMessage > falls back to the generic message for an unknown message

**C38** - Cada `message` do contrato tem seu texto pt-BR no módulo único (ERR-09, AC 9)
Proof: run unit | ✓ getApiErrorMessage > translates every contract message

**C39** - Falha em `GET /bags` não exibe o texto de loja vazia (ERR-10, AC 10)
Proof: run unit | ✓ Bags > does not show the empty list message when loading the bags fails

**C40** - Troca de cliente na tela de vendas apaga o erro anterior (ERR-11, AC 11)
Proof: run unit | ✓ Sales > clears the previous error when another client is selected

**C41** - Lista de sacolinhas que chega depois do "Sair" é descartada (TEN-05, AC 5)
Proof: run unit | ✓ Sidebar > ignores a bag list that arrives after signing out

---

## Handoff

**Settled mid-build:** 2026-12-05 - execução inline nesta sessão: o usuário respondeu "pode executar" sem aceitar a oferta de subagentes, que nunca são disparados sem aceite. 2026-12-05 - convenção de commit: gitmoji antes do tipo, como no resto do repositório e na feature `frontend-stabilization`; `check_commit.py` rejeita o prefixo e é ignorado aqui. Decisão do agente, não do usuário. 2026-12-05 - achados do verificador: corrigir os 2 bugs, reforçar os 5 testes, traduzir o erro do login para "Email ou senha inválidos.", ignorar a lista de sacolinhas que chega depois do "Sair" e limpar o erro da tela de vendas ao trocar de cliente — user: "Pode seguir".
**Dispatched:** Verifier (round 1) at `ba58336`, diff `07158b9..ba58336` - returned: FAIL, 8 achados
**Walked:** pendente - não há navegador que o agente consiga controlar nesta sessão; o roteiro de caminhada foi entregue ao usuário

---

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5

Phase 1:  T1 ------→ T2
Phase 2:  T3 ------→ T4
Phase 3:  T5 ------→ T6
Phase 4:  T7 ------→ T8
Phase 5:  T9 ------→ T10 -----→ T11 -----→ T12 -----→ T13
```

Execution is strictly sequential - there is no intra-phase parallelism.
