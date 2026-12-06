# Campus Mode prototype

A student concept for the Swiggy Food for Thought Challenge 2.0: when the mess menu
drops, show 3 ways to eat, cheapest first.

1. **Canteen pickup**: ₹100 meal, ₹0 fee, pick a slot, pay by UPI, collect with a 4-digit code.
2. **Toing delivered**: ₹150 all-in, offered when the canteen is shut or when a student backs out of a bill; friends in one hostel block share a rider.
3. **Normal Swiggy menu**: unchanged, never hidden.

**Live demo:** https://campus-mode-4m0v.onrender.com (free hosting: the first visit after a pause can take up to a minute)

This is not an official Swiggy product. Live restaurant data is powered by Swiggy through
the [Swiggy Builders Club](https://mcp.swiggy.com/builders/) Food MCP server.

## Run it

Needs Node 18 or newer. No dependencies to install.

```bash
node server.js
```

Open http://localhost:3000. Everything works with sample data straight away.

For live data, go to Home and tap **Sign in for live Swiggy data**, then sign in with a
Swiggy account. Home then lists real dishes near your default Swiggy address, and tapping
one shows that restaurant's real bill.

Tapping a live dish puts it in your real Swiggy cart and replaces what was there. Nothing is
ever ordered: the server can call only `get_addresses`, `search_menu`, `update_food_cart`
and `get_food_cart`.

Add `?shut` to the address (http://localhost:3000/?shut#home) to see the canteen-shut fallback.

## What is real and what is mocked

| Part | Status |
| --- | --- |
| Normal menu list and bill | Live from Swiggy Food MCP after sign-in; sample data otherwise |
| Mess alert, canteen pre-order, pickup slots, pickup code | Mocked; Swiggy MCP has no tools for these |
| Toing ₹150 meal, hostel group order, rider split | Mocked |
| UPI payment | Mocked; no money moves |

## Files

| File | What |
| --- | --- |
| `index.html` | The whole front end: 4 screens, styles, sample data, screen switching |
| `server.js` | Swiggy sign-in (OAuth 2.1 with PKCE) and two endpoints that proxy Swiggy Food MCP |
| `assets/swiggy-food.png` | Swiggy's official logo, from the Builders Club brand page, shown with "Powered by Swiggy" |
| `arch.md`, `plan.md` | Architecture and plan |
| `design-reference.md` | What was measured on swiggy.com and used for the visual language |

`node server.js --check` runs the server's self-check.

## Hosting it

### On Render

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/DevJin27/fft-2.0-team-kamli-snakes)

1. Click the button (or in Render: New > Blueprint, pick this repo). `render.yaml` sets everything up as one free web service.
2. Render gives the service an address like `https://campus-mode.onrender.com`. The server picks it up by itself.
3. Open the address. The prototype works with sample data straight away.

For live Swiggy sign-in on that address, Swiggy has to allowlist
`https://<your-render-address>/callback` as a redirect address. Swiggy MCP is invite-based:
apply at https://mcp.swiggy.com/builders/access/ with that address and a short screen
recording of the flow working locally. Until then the hosted site shows sample data.

On Render's free plan the service sleeps when idle: the first visit after a pause takes
up to a minute, and waking up signs everyone out.

### On another host

Any host that runs one Node process works. Set `PUBLIC_URL` to the site's https address
(and `PORT` if the host does not set it). The same Swiggy allowlisting applies.

Hosted limits to know about:

- Sign-ins are kept in the server's memory, so run one instance; a restart signs everyone out.
- There is no rate limiting yet.

`.swiggy-session.json` holds Swiggy tokens for local runs. It is git-ignored; never commit or share it.
