# Multi-Tenant e Telas de Cadastro Specification

**Approved**: 2026-12-05 - user: "Pode seguir então para tasks,md"

## Problem Statement

O backend passou a ser multi-tenant (`main` de `projeto-brecho`, AD-004 de lá): cada usuário é uma loja, o `sub` do token isola clientes, produtos, sacolas e vendas, e o cadastro `POST /users` é aberto. O frontend ainda não tem como criar uma conta, não tem como sair de uma conta para entrar em outra, mostra a lista vazia de uma loja nova como se estivesse quebrada e descarta no console os erros `404`/`409` que o isolamento introduziu — a pessoa vê sucesso ou tela em branco quando a operação falhou. Além disso, o item "Cadastrar Sacolinha" da sidebar não leva a lugar nenhum.

## Goals

- [ ] Uma pessoa nova cria a própria loja pela interface e entra nela sem ajuda
- [ ] Uma sacolinha é cadastrada por uma tela própria, a partir da sidebar
- [ ] Duas lojas no mesmo navegador nunca veem os dados uma da outra
- [ ] Todo `404`/`409` definido no contrato chega à pessoa como mensagem em pt-BR

## Out of Scope

| Feature | Reason |
| ------- | ------ |
| Edição/exclusão de cliente e produto, listagens, campo de estoque, "Adicionar Venda" | Já especificados na feature `frontend-stabilization` (T5–T12) |
| Nome da loja na sidebar ou título por loja | O backend não expõe `GET /me`; o token só carrega `email` e `sub` |
| Recuperação de senha, confirmação de e-mail, troca de senha | Não existem no backend; recuperação de senha vem em feature futura (user: "Recuperação de senha implementamos depois") |
| Convite de vários usuários para a mesma loja | Backend define 1 login = 1 loja |
| Validar o token no servidor ao abrir o app (`GET /verify-token`) | O interceptor de 401 já leva ao login na primeira chamada |
| Redirecionar quem já está logado e abre `/` ou `/signup` | Comportamento atual do login mantido |
| Abrir o detalhe da sacolinha recém-criada | `POST /bags` responde `201` sem corpo; não há `id` para navegar |
| Remover a criação de sacolinha da tela de vendas | Continua existindo; a tela nova é um segundo caminho (AD-002) |
| Componente novo de erro (variante de `Toast`) | Decisão: erro exibido como texto vermelho, como no login |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --------------------- | -------------- | --------- | ---------- |
| Quais telas de cadastro entram | Cadastro de loja/usuário e cadastro de sacolinha | user: "As duas" | y |
| URL das rotas novas | Em inglês: `/signup` e `/bags/new` (AD-001) | user: "url das rotas sempre em inglês, por favor" | y |
| O que acontece após criar a conta | Volta para a tela de login (`/`) com aviso de sucesso; não autentica sozinho | user: "depois que cria a conta, volta para a tela de login" | y |
| E-mail no login após o cadastro | Campo "Email" já preenchido com o e-mail cadastrado | user: "OK!" | y |
| Campo "Confirmar senha" | Incluído, validado só no frontend | Recuperação de senha fica para depois — user: "Recuperação de senha implementamos depois" | y |
| Botão "Sair" | Na sidebar; remove o token, limpa o estado do `BagProvider` e abre `/` | user: "pode incluir" | y |
| Idioma das mensagens de erro do backend | Mapa central de `message` conhecido → pt-BR; desconhecido → texto genérico pt-BR | user: "pode traduzir" | y |
| Exibição de erro nas telas | Texto vermelho com `role="alert"` acima do botão de envio, como no login | user: "pode deixar como esta" | y |
| Destino de "Cadastrar Sacolinha" na sidebar | `/bags/new`, substituindo o `/sales` de FSTAB-23 (AD-002) | Consequência de ter a tela dedicada | y |
| Sucesso no cadastro de sacolinha | `Modal` "Sacolinha cadastrada com sucesso!" por 3000 ms e formulário limpo | Regra do projeto: sucesso em cadastro → `Modal` | y |
| Mudança de contrato | Nenhuma; `.claude/rules/integracao-backend.md` já reflete o backend (commit `95029f0`) | Conferido em `api-contract.md` e nos controllers | y |

**Open questions:** none - all resolved or logged above.

---

## User Stories

### P1: Criar a própria loja ⭐ MVP

**User Story**: Como dona de um brechó sem conta, quero me cadastrar a partir da tela de login para ter minha loja isolada no sistema.

**Why P1**: Com o backend multi-tenant, uma conta é uma loja; sem a tela, só quem tem acesso à API cria lojas.

**Acceptance Criteria**:

1. **SIGN-01** — WHEN a pessoa usa o link "Criar conta" na tela de login THEN o sistema SHALL exibir a tela de cadastro na rota `/signup`, sem exigir token.
2. **SIGN-02** — WHEN a pessoa usa o link "Já tenho conta" na tela de cadastro THEN o sistema SHALL exibir a tela de login em `/`.
3. **SIGN-03** — The tela de cadastro SHALL ter os campos "Nome", "Email", "Senha" e "Confirmar senha" e o botão "Criar conta".
4. **SIGN-04** — IF "Nome" está vazio no envio THEN o sistema SHALL exibir "Nome é obrigatório" e não chamar a API.
5. **SIGN-05** — IF "Email" está vazio no envio THEN o sistema SHALL exibir "Email é obrigatório" e não chamar a API.
6. **SIGN-06** — IF "Email" não tem formato de e-mail THEN o sistema SHALL exibir "Email inválido" e não chamar a API.
7. **SIGN-07** — IF "Senha" tem menos de 6 caracteres THEN o sistema SHALL exibir "A senha deve ter pelo menos 6 caracteres" e não chamar a API.
8. **SIGN-08** — IF "Confirmar senha" difere de "Senha" THEN o sistema SHALL exibir "As senhas não conferem" e não chamar a API.
9. **SIGN-09** — WHEN o formulário válido é enviado THEN o sistema SHALL enviar `POST /users` com exatamente `{ name, email, password }`, com o e-mail sem espaços nas pontas.
10. **SIGN-10** — WHEN `POST /users` responde `201` THEN o sistema SHALL navegar para `/` sem chamar `POST /authenticate` e sem gravar `authToken`.
11. **SIGN-11** — WHEN a tela de login é aberta logo após um cadastro bem-sucedido THEN o sistema SHALL exibir "Conta criada. Entre com seu e-mail e senha." e o campo "Email" preenchido com o e-mail cadastrado.
12. **SIGN-12** — IF `POST /users` responde `409` THEN o sistema SHALL exibir "Este e-mail já está cadastrado." e permanecer em `/signup` com os campos preenchidos.
13. **SIGN-13** — IF `POST /users` responde `400` THEN o sistema SHALL exibir "Dados inválidos. Confira os campos e tente novamente."
14. **SIGN-14** — IF `POST /users` falha sem resposta ou com outro status THEN o sistema SHALL exibir "Não foi possível criar a conta. Tente novamente."
15. **SIGN-15** — WHILE o envio do cadastro está em andamento o sistema SHALL manter o botão "Criar conta" desabilitado.

**Independent Test**: Abrir `/`, usar "Criar conta", preencher dados válidos, voltar ao login com o aviso e o e-mail preenchido, e entrar; repetir o cadastro com o mesmo e-mail e ver "Este e-mail já está cadastrado.".

---

### P1: Cadastrar sacolinha ⭐ MVP

**User Story**: Como dona de um brechó, quero abrir uma sacolinha para um cliente direto pela sidebar, sem passar pela tela de vendas.

**Why P1**: O item "Cadastrar Sacolinha" da sidebar existe e hoje não faz nada.

**Acceptance Criteria**:

1. **BAG-01** — WHEN a pessoa usa "Cadastrar Sacolinha" na sidebar THEN o sistema SHALL exibir a tela de cadastro de sacolinha na rota `/bags/new`.
2. **BAG-02** — The rota `/bags/new` SHALL exigir token, como as demais rotas internas.
3. **BAG-03** — WHEN a tela abre THEN o sistema SHALL carregar `GET /clients` e oferecer um campo "Cliente" que lista os clientes pelo `instagram_name`.
4. **BAG-04** — IF `GET /clients` devolve lista vazia THEN o sistema SHALL exibir "Nenhum cliente cadastrado. Cadastre um cliente antes de criar uma sacolinha." com um link para `/clients`, no lugar do formulário.
5. **BAG-05** — IF o formulário é enviado sem cliente selecionado THEN o sistema SHALL exibir "Cliente é obrigatório" e não chamar a API.
6. **BAG-06** — WHEN o formulário é enviado com um cliente THEN o sistema SHALL enviar `POST /bags` com exatamente `{ client_id }`.
7. **BAG-07** — WHEN `POST /bags` responde `201` THEN o sistema SHALL exibir o `Modal` "Sacolinha cadastrada com sucesso!" por 3000 ms, limpar o campo "Cliente" e marcar a lista de sacolinhas para recarregar.
8. **BAG-08** — IF `POST /bags` responde `409` THEN o sistema SHALL exibir "Este cliente já tem uma sacolinha ativa." e não exibir o `Modal`.
9. **BAG-09** — IF `POST /bags` responde `404` THEN o sistema SHALL exibir "Cliente não encontrado." e não exibir o `Modal`.
10. **BAG-10** — WHILE o envio está em andamento o sistema SHALL manter o botão "Cadastrar" desabilitado.

**Independent Test**: Com um cliente sem sacolinha ativa, usar "Cadastrar Sacolinha", escolher o cliente, cadastrar e ver o modal; repetir para o mesmo cliente e ver "Este cliente já tem uma sacolinha ativa.".

---

### P1: Sair e trocar de loja sem vazar dados ⭐ MVP

**User Story**: Como usuária de um navegador compartilhado, quero sair da minha loja para que a próxima pessoa não veja meus dados.

**Why P1**: Com várias lojas, o estado em memória do `BagProvider` é a única via de vazamento que resta no frontend.

**Acceptance Criteria**:

1. **TEN-01** — WHEN a pessoa usa "Sair" na sidebar THEN o sistema SHALL remover `authToken` do `localStorage` e navegar para `/`.
2. **TEN-02** — WHEN a pessoa usa "Sair" THEN o sistema SHALL esvaziar sacolinhas, detalhe de sacolinha, cliente, clientes, produtos, vendas, sacola ativa, filtros e busca mantidos pelo `BagProvider`.
3. **TEN-03** — WHEN outra conta entra depois de "Sair" THEN o sistema SHALL exibir em `/bags` apenas as sacolinhas devolvidas pelo `GET /bags` dessa conta.
4. **TEN-04** — The sistema SHALL não enviar o campo `user_id` em nenhum corpo, query ou parâmetro de requisição.
5. **TEN-05** — IF a resposta de `GET /bags` pedida antes do "Sair" chega depois dele THEN o sistema SHALL descartá-la e manter a lista vazia. (Achado do verificador, 2026-12-05.)

**Independent Test**: Entrar com a conta A, ver a lista, usar "Sair", entrar com a conta B (vazia) e ver a lista vazia, sem nenhuma sacolinha de A.

---

### P1: Loja nova e erros do isolamento visíveis ⭐ MVP

**User Story**: Como dona de uma loja nova, ou que tenta uma operação recusada, quero entender o que aconteceu em vez de ver tela vazia ou sucesso falso.

**Why P1**: Toda conta nova começa vazia, e as regras por loja geram `404`/`409` que hoje só vão para o console.

**Acceptance Criteria**:

1. **ERR-01** — WHEN `GET /bags` devolve lista vazia sem filtro nem busca ativos THEN o sistema SHALL exibir "Nenhuma sacolinha cadastrada ainda." na lista de sacolinhas.
2. **ERR-02** — IF `GET /bags/:bag_id` responde `404` THEN o sistema SHALL exibir "Sacolinha não encontrada." no lugar do detalhe.
3. **ERR-03** — IF `POST /clients` responde `409` com "Client already exists" THEN o sistema SHALL exibir "Já existe um cliente com este e-mail na sua loja." e não exibir o modal de sucesso.
4. **ERR-04** — IF `POST /bags` na tela de vendas responde `409` THEN o sistema SHALL exibir "Este cliente já tem uma sacolinha ativa." na tela de vendas.
5. **ERR-05** — IF `POST /bags` ou `POST /sales` na tela de vendas responde `404` com "Client not found" THEN o sistema SHALL exibir "Cliente não encontrado." e não exibir mensagem de sucesso.
6. **ERR-06** — IF `POST /sales` responde `404` com "Product not found" ou "Bag not found" THEN o sistema SHALL exibir "Produto não encontrado." ou "Sacolinha não encontrada.", respectivamente, e não exibir mensagem de sucesso.
7. **ERR-07** — IF `POST /products` falha THEN o sistema SHALL exibir a mensagem pt-BR correspondente ao `message` e não exibir o modal de sucesso.
8. **ERR-08** — IF a resposta de erro traz um `message` fora do mapa THEN o sistema SHALL exibir "Não foi possível concluir a operação. Tente novamente."
9. **ERR-09** — The tradução de `message` do backend para pt-BR SHALL ficar num único módulo, usado por todas as telas, inclusive o login ("Invalid Credentials Error" → "Email ou senha inválidos.").
10. **ERR-10** — IF `GET /bags` falha THEN o sistema SHALL não exibir "Nenhuma sacolinha cadastrada ainda.". (Achado do verificador, 2026-12-05.)
11. **ERR-11** — WHEN a pessoa escolhe outro cliente na tela de vendas THEN o sistema SHALL apagar a mensagem de erro anterior. (Achado do verificador, 2026-12-05.)

**Independent Test**: Com conta nova, abrir `/bags` e ver o texto de lista vazia; cadastrar o mesmo e-mail de cliente duas vezes e ver a mensagem de duplicidade sem modal de sucesso.

---

## Edge Cases

- IF a pessoa clica "Criar conta" ou "Cadastrar" duas vezes seguidas THEN o sistema SHALL enviar uma única requisição (coberto por SIGN-15 e BAG-10).
- IF o `401` chega durante o uso THEN o sistema SHALL manter o comportamento atual do interceptor (remove o token e recarrega em `/`), o que também zera o estado em memória.
- IF a tela de login é aberta diretamente (sem vir do cadastro) THEN o sistema SHALL não exibir o aviso de conta criada.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| -------------- | ----- | ----- | ------ |
| SIGN-01 | P1: Criar a própria loja | Tasks | Implementing |
| SIGN-02 | P1: Criar a própria loja | Tasks | Implementing |
| SIGN-03 | P1: Criar a própria loja | Tasks | Implementing |
| SIGN-04 | P1: Criar a própria loja | Tasks | Implementing |
| SIGN-05 | P1: Criar a própria loja | Tasks | Implementing |
| SIGN-06 | P1: Criar a própria loja | Tasks | Implementing |
| SIGN-07 | P1: Criar a própria loja | Tasks | Implementing |
| SIGN-08 | P1: Criar a própria loja | Tasks | Implementing |
| SIGN-09 | P1: Criar a própria loja | Tasks | Implementing |
| SIGN-10 | P1: Criar a própria loja | Tasks | Implementing |
| SIGN-11 | P1: Criar a própria loja | Tasks | Implementing |
| SIGN-12 | P1: Criar a própria loja | Tasks | Implementing |
| SIGN-13 | P1: Criar a própria loja | Tasks | Implementing |
| SIGN-14 | P1: Criar a própria loja | Tasks | Implementing |
| SIGN-15 | P1: Criar a própria loja | Tasks | Implementing |
| BAG-01 | P1: Cadastrar sacolinha | Tasks | Implementing |
| BAG-02 | P1: Cadastrar sacolinha | Tasks | Implementing |
| BAG-03 | P1: Cadastrar sacolinha | Tasks | Implementing |
| BAG-04 | P1: Cadastrar sacolinha | Tasks | Implementing |
| BAG-05 | P1: Cadastrar sacolinha | Tasks | Implementing |
| BAG-06 | P1: Cadastrar sacolinha | Tasks | Implementing |
| BAG-07 | P1: Cadastrar sacolinha | Tasks | Implementing |
| BAG-08 | P1: Cadastrar sacolinha | Tasks | Implementing |
| BAG-09 | P1: Cadastrar sacolinha | Tasks | Implementing |
| BAG-10 | P1: Cadastrar sacolinha | Tasks | Implementing |
| TEN-01 | P1: Sair e trocar de loja | Tasks | Implementing |
| TEN-02 | P1: Sair e trocar de loja | Tasks | Implementing |
| TEN-03 | P1: Sair e trocar de loja | Tasks | Implementing |
| TEN-04 | P1: Sair e trocar de loja | Tasks | Implementing |
| TEN-05 | P1: Sair e trocar de loja | Verify | Implementing |
| ERR-01 | P1: Loja nova e erros visíveis | Tasks | Implementing |
| ERR-02 | P1: Loja nova e erros visíveis | Tasks | Implementing |
| ERR-03 | P1: Loja nova e erros visíveis | Tasks | Implementing |
| ERR-04 | P1: Loja nova e erros visíveis | Tasks | Implementing |
| ERR-05 | P1: Loja nova e erros visíveis | Tasks | Implementing |
| ERR-06 | P1: Loja nova e erros visíveis | Tasks | Implementing |
| ERR-07 | P1: Loja nova e erros visíveis | Tasks | Implementing |
| ERR-08 | P1: Loja nova e erros visíveis | Tasks | Implementing |
| ERR-09 | P1: Loja nova e erros visíveis | Tasks | Implementing |
| ERR-10 | P1: Loja nova e erros visíveis | Verify | Implementing |
| ERR-11 | P1: Loja nova e erros visíveis | Verify | Implementing |

**Coverage:** 41 total, 41 mapped to checks, 0 unmapped

---

## Sources

- `/home/milton/projeto-brecho/.claude/rules/api-contract.md` (`main`) - rotas públicas, convenções de erro e regra multi-tenant AD-004 do backend
- `/home/milton/projeto-brecho/src/http/controllers/register-user-controller.ts` - corpo `{ name, email: email(), password: min(6) }`, `201` sem corpo, `409 { message: 'Email already exists' }`
- `/home/milton/projeto-brecho/.specs/features/multi-tenant/spec.md` - mensagens `404`/`409` por recurso e listas vazias em conta nova
- `.claude/rules/integracao-backend.md` (commit `95029f0`) - cópia do contrato neste repositório
- `.specs/STATE.md` AD-001 (rotas em inglês) e AD-002 (destino de "Cadastrar Sacolinha")
- Sem captura de tela: layout fica a cargo do builder, seguindo `.claude/rules/componentes-e-estilo.md` (card de formulário do login para `/signup`, card de formulário padrão para `/bags/new`)

---

## Success Criteria

- [ ] Conta nova criada pela interface e primeiro login concluídos sem ajuda
- [ ] Sacolinha criada a partir da sidebar em uma única tela
- [ ] Nenhum dado de uma loja aparece depois de "Sair" e entrar com outra
- [ ] Nenhum `404`/`409` do contrato resulta em modal/toast de sucesso
