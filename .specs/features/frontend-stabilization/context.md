# Frontend Stabilization Context

**Gathered:** 2026-11-29
**Spec:** `.specs/features/frontend-stabilization/spec.md`
**Status:** Ready for design

---

## Feature Boundary

Fechar as pendências de segurança e de navegação do frontend e consumir as rotas que o backend ganhou na feature `backend-stabilization`. Restrito ao repositório `projeto-brecho-frontend`.

---

## Implementation Decisions

### Sessão expirada

- Interceptor de resposta no axios: qualquer 401 limpa o `localStorage` e redireciona para a tela de login — user: "Logout automático e volta ao login".
- O conteúdo não salvo da tela se perde, o que é aceito.
- Renovação silenciosa de token foi descartada: o backend não tem rota de refresh e implementá-la ampliaria o escopo para os dois repositórios.

### Edição e exclusão

- Telas separadas de listagem, em rotas próprias — user: "Telas separadas de listagem".
- O formulário de cadastro continua nas telas atuais; a listagem ganha rota e item próprios na barra lateral.
- Exclusão abre modal de confirmação nomeando o registro — user: "Modal de confirmação".
- Desfazer foi descartado: a exclusão é lógica no banco, mas não há rota de restauração.

### Busca

- A busca de produtos passa a usar `GET /products?search=` — user: "Sim, usar o parâmetro search".
- Debounce de 400 ms, para não disparar requisição a cada tecla.
- Motivo adicional: filtragem é regra que muda o que a pessoa vê, e no navegador ela não tem teste algum por trás.

### Cadastro de produto com estoque

- Decisão técnica forçada, não escolhida: `onCreateProductFormSubmit` nunca enviou `stock`, e a feature `backend-stabilization` passou a dar baixa de estoque em produtos `multiple`. Um produto de confecção própria cadastrado pela tela nasce com estoque 0 e a primeira venda é recusada com `Insufficient stock.`
- O formulário passa a coletar quantidade quando o tipo de estoque é `multiple`.

### Agent's Discretion

- Biblioteca de teste: Vitest com Testing Library e jsdom, alinhado ao Vitest já usado no backend.
- Texto das mensagens de lista vazia e de erro.

### Declined / Undiscussed Gray Areas → Assumptions

Nenhuma área declinada.

---

## Specific References

Auditoria de 2026-11-28 e os achados da verificação independente da feature `backend-stabilization`, em `/home/milton/projeto-brecho/.specs/features/backend-stabilization/verification.md`.

---

## Deferred Ideas

- Responsividade das telas internas: larguras fixas em `w-5/6`, `w-[15rem]`, `w-98`, grid do `ProductCatalog` e `left: 40%` do `Toast`.
- `console.log(response)` espalhado pelo provider, que vaza dados da API no console.
- Tipos de entidade duplicados entre `contexts/`, `providers/` e páginas.
- `BagProvider` inchado: concentra sacolas, clientes, produtos, vendas, filtros, toast e carregamento.
- Typos consolidados: `fecth`, `UseBag`, `loadindModal.module.css`, "Unusal Shop".
- `isLoading` só volta a falso após `setTimeout` de 3 s em `fetchAllBags`.
