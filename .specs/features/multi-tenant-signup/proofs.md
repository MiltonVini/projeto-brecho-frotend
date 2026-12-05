# multi-tenant-signup proofs

**HEAD**: 68d1850
**Tree**: clean
**Shell**: /bin/sh
**Result**: 43 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ Auth > opens the sign up screen from the create account link` | pass |
| C2 | `run unit / ✓ SignUp > opens the login screen from the existing account link` | pass |
| C3 | `run unit / ✓ SignUp > shows name, email, password, password confirmation and the create account button` | pass |
| C4 | `run unit / ✓ SignUp > requires the name without calling the api` | pass |
| C5 | `run unit / ✓ SignUp > requires the email without calling the api` | pass |
| C6 | `run unit / ✓ SignUp > rejects a malformed email without calling the api` | pass |
| C7 | `run unit / ✓ SignUp > rejects a password shorter than 6 characters without calling the api` | pass |
| C8 | `run unit / ✓ SignUp > rejects a password confirmation that does not match without calling the api` | pass |
| C9 | `run unit / ✓ authProvider > signs up with exactly name, trimmed email and password` | pass |
| C10 | `run unit / ✓ SignUp > goes back to the login screen after the account is created without authenticating` | pass |
| C11 | `run unit / ✓ Auth > shows the account created notice with the email filled in after sign up` | pass |
| C12 | `run unit / ✓ SignUp > shows the email already registered message and keeps the fields on 409` | pass |
| C13 | `run unit / ✓ SignUp > shows the invalid data message on 400` | pass |
| C14 | `run unit / ✓ SignUp > shows the generic sign up failure message on a network error` | pass |
| C15 | `run unit / ✓ SignUp > disables the create account button while submitting` | pass |
| C16 | `run unit / ✓ Sidebar > opens the new bag screen from the register bag item` | pass |
| C17 | `run unit / ✓ AppRoutes > shows the login screen at the new bag route without a token` | pass |
| C18 | `run unit / ✓ NewBag > lists the clients by instagram name` | pass |
| C19 | `run unit / ✓ NewBag > shows the no clients notice with a link to the clients screen` | pass |
| C20 | `run unit / ✓ NewBag > requires a client without calling the api` | pass |
| C21 | `run unit / ✓ NewBag > creates the bag with exactly the selected client id` | pass |
| C22 | `run unit / ✓ NewBag > shows the success modal and clears the client after creating the bag` | pass |
| C23 | `run unit / ✓ NewBag > shows the active bag message without the success modal on 409` | pass |
| C24 | `run unit / ✓ NewBag > shows the client not found message without the success modal on 404` | pass |
| C25 | `run unit / ✓ NewBag > disables the register button while submitting` | pass |
| C26 | `run unit / ✓ Sidebar > removes the token and opens the login screen on sign out` | pass |
| C27 | `run unit / ✓ Sidebar > clears every piece of store data when signing out` | pass |
| C28 | `run unit / ✓ Sidebar > shows only the next account bags after signing out` | pass |
| C29 | `run unit / ✓ bagProvider > never sends user_id in a request body` | pass |
| C30 | `run unit / ✓ Bags > shows the empty list message when the store has no bags` | pass |
| C31 | `run unit / ✓ BagDetails > shows bag not found on 404` | pass |
| C32 | `run unit / ✓ Clients > shows the duplicated client message without the success modal` | pass |
| C33 | `run unit / ✓ Sales > shows the active bag message when creating a bag fails with 409` | pass |
| C34 | `run unit / ✓ Sales > shows client not found without the success modal` | pass |
| C35 | `run unit / ✓ Sales > shows product or bag not found without the success modal` | pass |
| C36 | `run unit / ✓ Products > shows the translated error without the success modal when creating fails` | pass |
| C37 | `run unit / ✓ getApiErrorMessage > falls back to the generic message for an unknown message` | pass |
| C38 | `run unit / ✓ getApiErrorMessage > translates every contract message` | pass |
| C39 | `run unit / ✓ Bags > does not show the empty list message when loading the bags fails` | pass |
| C40 | `run unit / ✓ Sales > clears the previous error when another client is selected` | pass |
| C41 | `run unit / ✓ Sidebar > ignores a bag list that arrives after signing out` | pass |
| Build | `npm run build` | pass |
| Build | `npm run lint` | pass |

## Output

`Run unit` - exit 0

```
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/providers/bagProvider.test.tsx > bagProvider > clears every piece of store data on reset
An update to BagProvider inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
```
