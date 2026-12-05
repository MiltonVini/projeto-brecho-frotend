# Integração com o backend

Este frontend consome a API do **projeto-brecho** (backend) e, separadamente, o **email-service**.

| Projeto | Caminho local | Repositório | Stack |
|---|---|---|---|
| API do brechó | `/home/milton/projeto-brecho` | `MiltonVini/projeto-brecho-v2` | Fastify 5 + Prisma + PostgreSQL |
| Serviço de e-mail | `/home/milton/email-service` | — | Express + Resend/Nodemailer |

Instruções do backend: `/home/milton/projeto-brecho/CLAUDE.md`
**Fonte da verdade do contrato**: `/home/milton/projeto-brecho/.claude/rules/api-contract.md`

## Endpoints disponíveis

Rotas públicas (sem token):

| Método | Rota | Observação |
|---|---|---|
| `POST` | `/authenticate` | `{ email, password }` → `{ authToken }` |
| `POST` | `/users` | cadastro do usuário da aplicação |
| `GET` | `/verify-token` | valida o token atual |

Rotas protegidas (`Authorization: Bearer <token>`, injetado pelo interceptor do `api`):

| Método | Rota |
|---|---|
| `GET` | `/clients` · `/clients/:id` · `/clients/:client_id/active-bag` |
| `POST` | `/clients` — `{ name, instagram_name, email }` |
| `GET` | `/products` · `/products/:id` |
| `POST` | `/products` — `{ description, price, cost, stock?, stock_type: 'single' \| 'multiple' }` |
| `GET` | `/bags` · `/bags/:bag_id` |
| `POST` | `/bags` — `{ client_id }` · `/bags/products` |
| `PATCH` | `/bags/:bag_id` — marca a sacola como entregue |
| `GET` | `/sales/:bag_id` · `POST /sales` |

Criação bem-sucedida responde **`201` sem corpo** — não espere o objeto criado de volta.

**Multi-tenant:** cada usuário logado é uma loja. O backend filtra todos os clientes, produtos, sacolas e vendas pelo `sub` do token; o frontend **não** envia `user_id` (se enviar, é ignorado). As respostas trazem um campo `user_id` a mais, que pode ser ignorado. Conta nova começa com listas vazias.

## Regras de negócio que vêm do backend

A UI precisa respeitar (e exibir o erro de) estas regras, validadas lá:

- Um cliente só pode ter **uma bag ativa** (`is_delivered = false`). Criar outra → `409 { message: 'Client already have a active bag, can not create a new one.' }`.
- Um produto só entra numa bag **depois de vendido** → `409 { message: 'Can not associate a product that hasnt been sold with a bag.' }`.
- `stock_type: 'single'` força estoque 1 (peça única); `multiple` usa o `stock` informado.
- Cliente com e-mail já cadastrado **na mesma loja** → `409 { message: 'Client already exists' }`. O mesmo e-mail em outra loja é aceito.
- Cliente excluído não recebe sacola nem venda nova → `404 { message: 'Client not found' }`.

## Status codes

| Status | Corpo | Tratamento esperado |
|---|---|---|
| `400` | `{ message: 'Validation error.', issues }` (Zod) | erro de formulário |
| `401` | `{ message: 'Invalid token' }` | token ausente/expirado → login (ver `debitos-tecnicos.md`: ainda não tratado) |
| `404` | `{ message: 'Client not found' \| 'Product not found' \| 'Bag not found' }` | recurso inexistente, excluído ou de outra loja: exibir o `message` |
| `409` | `{ message }` | exibir o `message` da resposta ao usuário |

## CORS

A API só libera as origens da variável `CORS_ORIGINS` do backend (lista separada por vírgula; default `http://127.0.0.1:5173` e `https://www.unusualshop.com.br`). No deploy, a URL da Vercel precisa estar nessa variável no Render.
Em desenvolvimento, acesse o app por **`http://127.0.0.1:5173`** — por `localhost` a requisição é bloqueada.

## Ao mexer na integração

- [ ] Conferir se a rota existe: `/home/milton/projeto-brecho/src/http/controllers/*/routes.ts`
- [ ] Conferir os nomes dos campos (`snake_case`) no use case / repositório correspondente
- [ ] Tratar `400`, `401`, `404` e `409`
- [ ] Chamada no provider, nunca no componente (ver `formularios-e-api.md`)
- [ ] Mudou o contrato? Atualizar este arquivo **e** `api-contract.md` no backend
