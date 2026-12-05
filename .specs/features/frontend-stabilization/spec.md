# Frontend Stabilization Specification

**Approved**: 2026-11-29 - user: "aprovado, pode seguir"

## Problem Statement

A interface tem três problemas abertos. Credenciais de login são escritas no console do navegador, qualquer rota é acessível sem autenticação e a sessão nunca expira, porque o 401 do servidor não é tratado. Além disso, o cadastro de produto não coleta quantidade em estoque: isso era inofensivo enquanto o backend não dava baixa, mas a feature `backend-stabilization` passou a dar, e hoje um produto de confecção própria cadastrado pela tela nasce com estoque 0 e não pode ser vendido. Por fim, o backend ganhou rotas de edição, exclusão e busca que a interface ainda não usa, e dois controles da tela não fazem nada.

## Goals

- [ ] Nenhuma credencial é escrita no console e nenhuma rota é acessível sem token válido
- [ ] Produto de estoque múltiplo cadastrado pela interface nasce vendável
- [ ] Produtos e clientes podem ser corrigidos e removidos pela interface
- [ ] Todo controle visível na tela faz o que promete

## Out of Scope

| Feature | Reason |
| ------- | ------ |
| Responsividade das telas internas | Larguras fixas remanescentes; o `Layout` já é responsivo e o problema não bloqueia uso |
| Remoção dos `console.log(response)` do provider | Débito registrado; só o log de credenciais entra, por ser risco de segurança |
| Unificação dos tipos duplicados e divisão do `BagProvider` | Refatoração estrutural, escopo próprio |
| Correção dos typos `fecth`, `UseBag`, `loadindModal` | Renomeação ampla sem ganho funcional |
| Renovação silenciosa de token | O backend não tem rota de refresh |
| Upload de imagem e módulo financeiro | Dependem de trabalho no backend ainda não feito |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --------------------- | -------------- | --------- | ---------- |
| Tratamento de 401 | Limpa o token e redireciona para o login | Backend já sinaliza 401; não há rota de refresh | y |
| Local da edição e exclusão | Telas de listagem em rotas próprias | Mantém o cadastro separado da manutenção | y |
| Exclusão | Modal de confirmação nomeando o registro | Ação destrutiva, uso em celular | y |
| Busca de produtos | `GET /products?search=` com debounce de 400 ms | Filtragem é regra e no navegador não tem teste por trás | y |
| Cadastro de produto | Coleta quantidade quando o tipo é `multiple` | Sem isso o produto nasce com estoque 0 e não vende | y |
| Ferramenta de teste | Vitest com Testing Library e jsdom | Alinha com o Vitest já usado no backend | n |
| Destino de "Cadastrar Sacolinha" | Tela dedicada `/bags/new` (AD-002, feature `multi-tenant-signup`) | Substitui o destino anterior, a tela de vendas — user: "As duas" | y |
| Mensagem de erro exibida | A mensagem do campo `message` da resposta | Contrato do backend após `backend-stabilization` | n |

**Open questions:** none - all resolved or logged above.

---

## User Stories

### P1: Sessão segura ⭐ MVP

**User Story**: Como dona do brechó, quero que minha senha não fique registrada no navegador e que a aplicação exija login, para que meus dados e os das minhas clientes não fiquem expostos.

**Why P1**: É risco de segurança em aplicação com dados reais de clientes, e nenhum outro item depende de regra tão simples.

**Acceptance Criteria**:

1. **FSTAB-01** — WHEN o formulário de login é enviado THEN o sistema SHALL não escrever o conteúdo do formulário no console.
2. **FSTAB-02** — WHILE não há token armazenado, o sistema SHALL exibir a tela de login no lugar de qualquer rota protegida.
3. **FSTAB-03** — WHEN uma resposta da API retorna 401 THEN o sistema SHALL remover o token do armazenamento local.
4. **FSTAB-04** — WHEN uma resposta da API retorna 401 THEN o sistema SHALL redirecionar para a tela de login.
5. **FSTAB-05** — WHEN a autenticação é bem-sucedida THEN o sistema SHALL navegar para a lista de sacolinhas sem atraso artificial.

**Independent Test**: Abrir `/bags` sem token e cair no login; logar e ser levado direto à lista; forçar um 401 e voltar ao login sem token armazenado.

---

### P1: Cadastro de produto com estoque ⭐ MVP

**User Story**: Como dona do brechó, quero informar quantas unidades tenho de uma peça de confecção própria, para que ela possa ser vendida.

**Why P1**: Sem isso, todo produto de estoque múltiplo cadastrado pela interface é recusado na primeira venda.

**Acceptance Criteria**:

1. **FSTAB-06** — WHILE o tipo de estoque selecionado é "multiple", o sistema SHALL exibir o campo de quantidade e enviá-lo no cadastro.
2. **FSTAB-07** — WHILE o tipo de estoque selecionado é "single", o sistema SHALL ocultar o campo de quantidade.
3. **FSTAB-08** — IF a quantidade informada é negativa THEN o sistema SHALL impedir o envio e exibir mensagem de validação.

**Independent Test**: Cadastrar peça múltipla com 3 unidades e vendê-la; alternar o tipo de estoque e ver o campo aparecer e sumir.

---

### P2: Manutenção de produtos

**User Story**: Como dona do brechó, quero procurar, corrigir e remover peças do catálogo, sem precisar pedir para alguém mexer no banco.

**Why P2**: Importante para a rotina, mas não impede o uso diário como os itens P1.

**Acceptance Criteria**:

1. **FSTAB-09** — WHEN a tela de listagem de produtos é aberta THEN o sistema SHALL exibir os produtos retornados por `GET /products`.
2. **FSTAB-10** — WHEN a pessoa digita no campo de busca THEN o sistema SHALL consultar `GET /products` com o parâmetro `search` após 400 ms sem nova digitação.
3. **FSTAB-11** — WHEN a pessoa confirma a edição de um produto THEN o sistema SHALL enviar `PUT /products/:id` com os campos alterados.
4. **FSTAB-12** — IF a API responde 409 ao editar um produto THEN o sistema SHALL exibir a mensagem do campo `message` da resposta.
5. **FSTAB-13** — WHEN a pessoa aciona excluir um produto THEN o sistema SHALL exibir um modal de confirmação com a descrição do produto.
6. **FSTAB-14** — WHEN a exclusão é confirmada THEN o sistema SHALL enviar `DELETE /products/:id`.
7. **FSTAB-15** — WHEN a exclusão é cancelada THEN o sistema SHALL fechar o modal sem enviar requisição.

**Independent Test**: Buscar uma peça pelo nome, editar a descrição, tentar editar o preço de uma peça vendida e ver o aviso, excluir cancelando e depois confirmando.

---

### P2: Manutenção de clientes

**User Story**: Como dona do brechó, quero corrigir o cadastro de uma cliente e remover duplicados, sem perder o histórico dela.

**Why P2**: Cadastros duplicados por erro de digitação do @ do Instagram são frequentes.

**Acceptance Criteria**:

1. **FSTAB-16** — WHEN a tela de listagem de clientes é aberta THEN o sistema SHALL exibir os clientes retornados por `GET /clients`.
2. **FSTAB-17** — WHEN a pessoa confirma a edição de um cliente THEN o sistema SHALL enviar `PUT /clients/:id` com os campos alterados.
3. **FSTAB-18** — WHEN a pessoa aciona excluir um cliente THEN o sistema SHALL exibir um modal de confirmação com o nome do cliente.
4. **FSTAB-19** — WHEN a exclusão é confirmada THEN o sistema SHALL enviar `DELETE /clients/:id`.
5. **FSTAB-20** — IF a API responde 409 ao excluir um cliente THEN o sistema SHALL exibir a mensagem do campo `message` da resposta.

**Independent Test**: Editar o @ de uma cliente, tentar excluir uma cliente com sacola ativa e ver o aviso, excluir uma sem sacola.

---

### P2: Controles que não fazem nada

**User Story**: Como dona do brechó, quero que os botões da tela façam o que dizem, para não achar que registrei algo que não aconteceu.

**Why P2**: Dois controles visíveis hoje não têm ação, o que ensina a pessoa a desconfiar da interface.

**Acceptance Criteria**:

1. **FSTAB-21** — WHEN a pessoa aciona "Adicionar Venda" no detalhe da sacola THEN o sistema SHALL exibir o catálogo de produtos para seleção.
2. **FSTAB-22** — WHEN a venda é confirmada no detalhe da sacola THEN o sistema SHALL enviar `POST /sales` com a sacola e o cliente correntes.
3. **FSTAB-23** — WHEN a pessoa aciona "Cadastrar Sacolinha" na barra lateral THEN o sistema SHALL navegar para a tela de cadastro de sacolinha em `/bags/new` (AD-002; entregue por BAG-01 de `multi-tenant-signup`).

**Independent Test**: Abrir uma sacola, acionar "Adicionar Venda", escolher uma peça e confirmar; conferir que o item aparece na sacola.

---

## Edge Cases

- WHEN a listagem de produtos ou de clientes vem vazia THEN o sistema SHALL exibir mensagem de lista vazia no lugar de área em branco.
- WHEN a busca não encontra nenhuma peça THEN o sistema SHALL exibir mensagem informando que nada foi encontrado.
- IF a requisição de listagem falha THEN o sistema SHALL exibir mensagem de erro, nunca lista vazia silenciosa.
- IF o campo de busca é limpo THEN o sistema SHALL consultar a listagem sem o parâmetro `search`.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| -------------- | ----- | ----- | ------ |
| FSTAB-01 | P1: Sessão segura | Implementing | Implemented (T4) |
| FSTAB-02 | P1: Sessão segura | Implementing | Implemented (T3) |
| FSTAB-03 | P1: Sessão segura | Implementing | Implemented (T2) |
| FSTAB-04 | P1: Sessão segura | Implementing | Implemented (T2) |
| FSTAB-05 | P1: Sessão segura | Implementing | Implemented (T4) |
| FSTAB-06 | P1: Cadastro de produto com estoque | Tasks | Pending |
| FSTAB-07 | P1: Cadastro de produto com estoque | Tasks | Pending |
| FSTAB-08 | P1: Cadastro de produto com estoque | Tasks | Pending |
| FSTAB-09 | P2: Manutenção de produtos | Tasks | Pending |
| FSTAB-10 | P2: Manutenção de produtos | Tasks | Pending |
| FSTAB-11 | P2: Manutenção de produtos | Tasks | Pending |
| FSTAB-12 | P2: Manutenção de produtos | Tasks | Pending |
| FSTAB-13 | P2: Manutenção de produtos | Tasks | Pending |
| FSTAB-14 | P2: Manutenção de produtos | Tasks | Pending |
| FSTAB-15 | P2: Manutenção de produtos | Tasks | Pending |
| FSTAB-16 | P2: Manutenção de clientes | Tasks | Pending |
| FSTAB-17 | P2: Manutenção de clientes | Tasks | Pending |
| FSTAB-18 | P2: Manutenção de clientes | Tasks | Pending |
| FSTAB-19 | P2: Manutenção de clientes | Tasks | Pending |
| FSTAB-20 | P2: Manutenção de clientes | Tasks | Pending |
| FSTAB-21 | P2: Controles que não fazem nada | Tasks | Pending |
| FSTAB-22 | P2: Controles que não fazem nada | Tasks | Pending |
| FSTAB-23 | P2: Controles que não fazem nada | Tasks | Pending |

**ID format:** `FSTAB-[NUMBER]`

**Coverage:** 23 total, 0 mapeados para tasks, 23 não mapeados (a fase Tasks resolve).

---

## Sources

- `/home/milton/projeto-brecho/.specs/features/backend-stabilization/spec.md` - contrato das rotas novas e das mensagens de erro.
- `.claude/rules/debitos-tecnicos.md` - inventário dos problemas conhecidos desta base.
- `src/providers/bagProvider.tsx` - `onCreateProductFormSubmit` não envia `stock`.
- `src/Auth.tsx:21` - `console.log` com os dados de login.

---

## Success Criteria

- [ ] Nenhum teste encontra credencial escrita no console
- [ ] Rota protegida sem token leva ao login, comprovado por teste
- [ ] Peça de estoque múltiplo cadastrada pela interface é vendida sem erro de estoque
- [ ] Produto e cliente podem ser editados e excluídos pela interface, com confirmação
- [ ] Nenhum controle visível fica sem ação
