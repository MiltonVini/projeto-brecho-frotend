# Multi-tenant signup verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at ba58336
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `src/Auth.test.tsx` `opens the sign up screen from the create account link` | no - `/signup` is a stub route outside `Routes.tsx`; wrapping `/signup` in `ProtectedRoute` keeps it green, so "sem exigir token" is not proven (Matrix puts this in `Routes.test.tsx`) |
| C2 | `src/SignUp.test.tsx` `opens the login screen from the existing account link` | yes |
| C3 | `src/SignUp.test.tsx` `shows name, email, password, password confirmation and the create account button` | yes |
| C4 | `src/SignUp.test.tsx` `requires the name without calling the api` | yes |
| C5 | `src/SignUp.test.tsx` `requires the email without calling the api` | yes |
| C6 | `src/SignUp.test.tsx` `rejects a malformed email without calling the api` | yes |
| C7 | `src/SignUp.test.tsx` `rejects a password shorter than 6 characters without calling the api` | yes |
| C8 | `src/SignUp.test.tsx` `rejects a password confirmation that does not match without calling the api` | yes |
| C9 | `src/providers/authProvider.test.tsx` `signs up with exactly name, trimmed email and password` | yes |
| C10 | `src/SignUp.test.tsx` `goes back to the login screen after the account is created without authenticating` | yes |
| C11 | `src/Auth.test.tsx` `shows the account created notice with the email filled in after sign up` | yes |
| C12 | `src/SignUp.test.tsx` `shows the email already registered message and keeps the fields on 409` | yes |
| C13 | `src/SignUp.test.tsx` `shows the invalid data message on 400` | yes |
| C14 | `src/SignUp.test.tsx` `shows the generic sign up failure message on a network error` | no - covers only "sem resposta"; SIGN-14 also names "com outro status", never exercised |
| C15 | `src/SignUp.test.tsx` `disables the create account button while submitting` | yes |
| C16 | `src/components/sidebar.test.tsx` `opens the new bag screen from the register bag item` | yes |
| C17 | `src/Routes.test.tsx` `shows the login screen at the new bag route without a token` | yes |
| C18 | `src/NewBag.test.tsx` `lists the clients by instagram name` | yes |
| C19 | `src/NewBag.test.tsx` `shows the no clients notice with a link to the clients screen` | yes |
| C20 | `src/NewBag.test.tsx` `requires a client without calling the api` | yes |
| C21 | `src/NewBag.test.tsx` `creates the bag with exactly the selected client id` | yes |
| C22 | `src/NewBag.test.tsx` `shows the success modal and clears the client after creating the bag` | no - asserts the modal opens, never that it closes at 3000 ms (BAG-07 fixes the duration) |
| C23 | `src/NewBag.test.tsx` `shows the active bag message without the success modal on 409` | yes |
| C24 | `src/NewBag.test.tsx` `shows the client not found message without the success modal on 404` | yes |
| C25 | `src/NewBag.test.tsx` `disables the register button while submitting` | yes |
| C26 | `src/components/sidebar.test.tsx` `removes the token and opens the login screen on sign out` | yes |
| C27 | `src/providers/bagProvider.test.tsx` `clears every piece of store data on reset` | no - calls `resetBagState()` directly; TEN-02 is "WHEN a pessoa usa Sair" and no test clicks "Sair" and checks the state, so dropping `resetBagState()` from `sidebar.tsx` keeps every test green |
| C28 | `src/components/sidebar.test.tsx` `shows only the next account bags after signing out` | yes |
| C29 | `src/providers/bagProvider.test.tsx` `never sends user_id in a request body` | no - only POST bodies of `BagProvider`; TEN-04 names "corpo, query ou parâmetro" in any request (GET `/bags` params, `PATCH /bags/:id`, `POST /users`) |
| C30 | `src/components/bags.test.tsx` `shows the empty list message when the store has no bags` | yes |
| C31 | `src/BagDetails.test.tsx` `shows bag not found on 404` | yes |
| C32 | `src/Clients.test.tsx` `shows the duplicated client message without the success modal` | yes |
| C33 | `src/Sales.test.tsx` `shows the active bag message when creating a bag fails with 409` | yes |
| C34 | `src/Sales.test.tsx` `shows client not found without the success modal` | yes |
| C35 | `src/Sales.test.tsx` `shows product or bag not found without the success modal` | yes |
| C36 | `src/Products.test.tsx` `shows the translated error without the success modal when creating fails` | yes |
| C37 | `src/lib/apiErrors.test.ts` `falls back to the generic message for an unknown message` | yes |
| C38 | `src/lib/apiErrors.test.ts` `translates every contract message` | yes |
| C39 | `src/components/bags.test.tsx` `does not show the empty list message when loading the bags fails` | yes - adicionado na rodada 2 pelo autor, não pelo verificador; falha com a correção revertida |
| C40 | `src/Sales.test.tsx` `clears the previous error when another client is selected` | yes - adicionado na rodada 2 pelo autor, não pelo verificador; falha com a correção revertida |
| C41 | `src/components/sidebar.test.tsx` `ignores a bag list that arrives after signing out` | yes - adicionado na rodada 2 pelo autor, não pelo verificador; falha com a correção revertida |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| A failed `GET /bags` (500, network) shows "Nenhuma sacolinha cadastrada ainda.", claiming the store is empty when the load failed | `src/components/bags.tsx:24` `!bags?.length` + `fetchAllBags` catch in `src/providers/bagProvider.tsx` leaves `bags` at `[]`; throwaway test with `GET /bags` -> 500 rendered the empty-store text | only show the text after a successful `GET /bags` returned `[]` (track a load error / keep `bags` null on failure) and add a test for the failure case || `f27f124` - C39 |
| SIGN-13 is keyed on the `message`, not on the status: a `400` whose message is not `Validation error.` shows "Não foi possível criar a conta. Tente novamente." | `src/SignUp.tsx:37` + `src/lib/apiErrors.ts`; backend `src/http/error-handler.ts:26-27` returns Fastify 4xx with its own message; throwaway test with 400 `{ message: 'body must be object' }` failed | map status `400` on `POST /users` to "Dados inválidos. Confira os campos e tente novamente." regardless of message; add the case to C13's test || `b528fd1` - C13 |
| C1 does not prove `/signup` is public | `src/Auth.test.tsx:278-292` renders a stub `/signup` route; `src/Routes.test.tsx` has no `/signup` case | add to `Routes.test.tsx`: `AppRoutesTable` at `/signup` with no token shows the "Criar conta" button || `3dd319c` - C1 |
| C22 does not hold the 3000 ms of the success modal | `src/NewBag.test.tsx:111-124` | with fake timers, assert the modal is shown at 2999 ms and gone at 3000 ms || `3dd319c` - C22 |
| C27 does not exercise "Sair"; the sidebar -> `resetBagState` wiring is untested | `src/providers/bagProvider.test.tsx:33-76` calls `resetBagState()`; `src/components/sidebar.test.tsx:235-243` checks only token and route | in the Sidebar test, load clients/products/bag details/search, click "Sair", assert every TEN-02 field is empty (a throwaway version of this passes at HEAD) || `6bcc81e` - C27 |
| C29 is looser than TEN-04 | `src/providers/bagProvider.test.tsx:78-109` covers only POST bodies | also assert no `user_id` in GET `/bags` params, `PATCH /bags/:id`, and `POST /users` (AuthProvider) || `6bcc81e` - C29 (o teste ampliado achou `user_id` repassado nos filtros de `GET /bags`; corrigido no mesmo commit) |
| C14 covers only one of the two cases SIGN-14 names | `src/SignUp.test.tsx:169-178` | add a case with another status (e.g. 500 `{ message: 'Internal server error.' }`) expecting "Não foi possível criar a conta. Tente novamente." || `b528fd1` - C14 |
| ERR-09 "usado por todas as telas" is not held by the login screen: it shows the raw backend message in English | `src/Auth.tsx:44-49` (`setAuthError(message ?? ...)`), pinned by `src/Auth.test.tsx` `shows the message returned when the credentials are rejected` expecting `Invalid Credentials Error` | route login errors through `getApiErrorMessage` with a pt-BR entry for `Invalid Credentials Error`, or record the login screen as an approved exception in the spec || `5e6ea37` - C38 e o teste de credenciais do login |
| Uma resposta de `GET /bags` da loja A que chega depois do "Sair" repreenche a lista com dados de A (risco citado no relatório, fora da tabela original) | `fetchAllBags` em `src/providers/bagProvider.tsx` não descarta resposta de sessão encerrada | descartar a resposta quando o token mudou desde o pedido; novo critério TEN-05 | `8f3b2f2` - C41 |
| Na tela de vendas o erro continua visível depois de escolher outro cliente (risco citado no relatório, fora da tabela original) | `src/Sales.tsx`: o erro só era limpo na ação seguinte | limpar o erro ao trocar de cliente; novo critério ERR-11 | `7f595fc` - C40 |
