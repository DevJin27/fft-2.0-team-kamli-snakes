# Campus Mode prototype: architecture

Swiggy facts below were checked against https://mcp.swiggy.com/builders/docs on 2026-12-06.

## Shape

```
Phase 1 (static)                     Phase 2 (optional, live data)

 phone browser                        phone browser
 ┌───────────────┐                    ┌───────────────┐
 │ index.html    │                    │ index.html    │
 │  4 screens    │                    │  same screens │
 │  DATA mock    │                    └──────┬────────┘
 │  hash routing │                           │ /api/restaurants, /api/bill
 └───────────────┘                    ┌──────▼────────┐   Streamable HTTP + Bearer
                                      │ server.js     ├──────────────────────────► mcp.swiggy.com/food
                                      │ (Node, local) │   OAuth 2.1 PKCE
                                      └───────────────┘
```

## Files

| File | What |
| --- | --- |
| `index.html` | Built. The 4 screens as sections, CSS, the `DATA` mock object (mess menu, slots, bill, group) and the script that switches screens |
| `server.js` | Built. Phase 2 only: Swiggy sign-in and two endpoints that proxy Swiggy Food MCP |

No framework, no build step. Add one only when a fifth screen makes hand-wiring painful.

## State

No state object: the screen comes from `location.hash` (`#alert`, `#home`, `#bill`,
`#group`), the slot is a native radio group, and pre-ordered / sheet open / paid are
`hidden` toggles on the elements themselves. Reload resets everything.

## Screen map (design canvas → prototype)

| Artboard | Section | Leaves to |
| --- | --- | --- |
| A · Mess alert | `#alert` | home, group, bill |
| B · Home | `#home` | bill (restaurant row), group (Toing row) |
| C · Bill exit | `#bill` | group (Order Toing), home (second back tap; the first shows the exit sheet) |
| D · Hostel group | `#group` | home (back) |

Each artboard is one screen, so replacing the UI is a section-for-section swap.

## What Swiggy MCP can and cannot back

| Prototype part | Swiggy Food tool | Notes |
| --- | --- | --- |
| Address ("Hostel Block C") | `get_addresses` | Returns `id`, `addressLine`, `addressCategory`; one call per session |
| Normal menu list | `search_menu` | Returns dishes across restaurants with `menu_item_id`, `restaurant_id`, `inStock`, `hasVariants`; needs a signed-in token even with coordinates |
| Bill on screen C | `update_food_cart` then `get_food_cart` | `data.pricing`: `item_total`, `delivery_charge`, `taxes_and_charges`, `to_pay` |
| Mess-menu push | none | Not in the docs |
| Canteen pre-order, pickup slot | none | Food server is delivery only |
| Toing ₹150 all-in | none | Toing is not mentioned in the docs |
| Hostel group order, rider split | none | Not in the docs |

So Option 3 can be live; Options 1 and 2 stay mocked.

## Phase 2 as built (`server.js`)

Run `node server.js` (Node 18+, no dependencies) and open http://localhost:3000.
Opened as a plain file, or before sign-in, the page shows the mock data.

| Route | Does |
| --- | --- |
| `GET /` | Serves `index.html` (and the official Swiggy logo under `/assets/`) |
| `GET /login` | Registers a client once (`POST /auth/register`), then redirects to Swiggy sign-in with PKCE (S256), scope `mcp:tools` |
| `GET /callback` | Checks `state`, exchanges the code at `/auth/token`, stores tokens in that visitor's session |
| `GET /logout` | Clears that visitor's session |
| `GET /api/menu?q=thali` | `get_addresses` (once) then `search_menu`; returns up to 3 in-stock dishes without variants |
| `POST /api/bill` | `update_food_cart` with 1 × the dish, then `get_food_cart`; returns items and `pricing` |

- Calls are plain JSON-RPC `tools/call` posts to `https://mcp.swiggy.com/food` with a Bearer token. Swiggy runs stateless JSON mode, so no MCP SDK or session is needed.
- Data is read from `structuredContent`. The live bill has three lines (`item_total`, `delivery_charge`, `taxes_and_charges`) plus `to_pay`; Swiggy returns no separate platform fee.
- On 401 or JSON-RPC `-32001` the server refreshes the token once, then asks the page to sign in again.
- On any other error the page keeps the mock data and says so under the list.
- `node server.js --check` verifies the PKCE challenge and that `place_food_order` is refused.

Not verified against a live account: the registration body (the docs name the endpoint
but not the body, so the server sends the standard RFC 7591 shape) and everything after sign-in.

## Guardrails

- The server only calls four tools: `get_addresses`, `search_menu`, `update_food_cart`, `get_food_cart`. `place_food_order` is not on the list.
- Tapping a live dish puts it in the signed-in user's real Swiggy cart and replaces what is there. The page asks once before doing it. Use a test account for demos.
- `.swiggy-session.json` holds the tokens. Do not commit or share it; delete it to sign out.
- Each visitor has their own Swiggy sign-in, keyed by an `sid` cookie (HttpOnly, SameSite=Lax). Sessions are created only at `/login`.
- Run locally, the server listens on localhost only and saves sessions to `.swiggy-session.json`. With `PUBLIC_URL` set (hosted), it accepts outside connections and keeps sessions in memory only: one instance, and a restart signs everyone out.
- A hosted address needs Swiggy to allowlist `<PUBLIC_URL>/callback` first (Swiggy MCP access is invite-based).
- When live data shows, the page displays Swiggy's official logo with "Powered by Swiggy", as the brand guidelines require. Every screen set also carries a "student concept, not an official Swiggy app" line.
- Visual language follows swiggy.com as measured in `design-reference.md`. Swiggy's typeface (Gilroy) is licensed, so Plus Jakarta Sans stands in; no Swiggy fonts, icons or photos are copied.

## Deliberately skipped

- Real push: add a service worker when the alert-open rate needs measuring outside a guided test.
- Multi-user group sync: add a tiny room server when two phones must see each other join.
- Tap logging: add `localStorage` counters when phase 3 starts.
