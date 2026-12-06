# Campus Mode prototype: plan

Source: "Swiggy FFT 2.0" deck, slide 3 (User Journey & Experience).

## Goal

A phone-sized clickable prototype of the 4 screens and 8 new parts, good enough to
(a) demo in the pitch and (b) put in front of 5–10 students to sanity-check the
deck's four model inputs.

## What gets built

| Screen | New parts (deck numbering) | Real or mocked |
| --- | --- | --- |
| A · Mess alert | 1 push at 12 pm / 7:30 pm, 2 price chips | Mocked: opening screen of the prototype, no real push |
| B · Home (Option 1) | 3 campus strip, 4 pickup slot | Mocked: canteen pre-order and slots are not in Swiggy MCP |
| C · Bill exit (Option 2) | 5 exit sheet on the ₹240 bill, 6 Toing thali ₹150 | Sheet mocked; the ₹240 bill can be live in phase 2 |
| D · Hostel group (Option 2) | 7 block group order, 8 rider cost ₹50 → ₹28 | Mocked: no group-order tool in Swiggy MCP |

Two flows must complete end to end:

1. Alert → Home → pick slot → canteen pre-order confirmed.
2. Alert or Home → Burger Point bill → back → exit sheet → Toing group → paid.

## Phases

| Phase | Work | Done when |
| --- | --- | --- |
| 0 · Design | 4 screens redesigned on the design canvas | Built |
| 1 · Static prototype | One `index.html`, mock data, the 4 screens from phase 0, hash routing | Built; both flows pass in a desktop browser. Still to try on a real phone |
| 2 · Live Swiggy data | Live dish list and live bill for "Normal menu" via `server.js` and Swiggy Food MCP | Built; untested past sign-in. Done when screen C shows a live `to_pay` and nothing is ordered |
| 3 · Student test | 5–10 students tap through; count taps per step | Numbers to hold against the gates below |

Phase 1 is the pitch demo. Phase 2 only earns its keep if judges will ask "is this on real Swiggy data?".

## Gates to compare against (from the deck)

- ≥ 50% of skips open the alert
- ≥ 35% pre-order rate
- 25% of bill exits rescued
- 40% of Toing orders grouped

## Out of scope

Real push notifications, canteen tablet, payments, multi-user group sync, any Toing
integration (Swiggy MCP docs do not cover Toing, pickup or group orders), and
`place_food_order` (it places a real order).

## Open decisions

1. Web prototype (default) or native? Web is assumed.
2. Is phase 2 needed for the pitch, or is mock data enough?
3. Which campus canteen menu and mess menu to seed (deck uses rajma chawal, ₹100 meal).
