# Swiggy design reference (for restyling a 4-screen prototype)

Evidence labels: **[M]** measured (getComputedStyle on swiggy.com, desktop width ~971px), **[S]** seen in screenshot, **[R]** reported by a third party, **[U]** unverified background knowledge of the native mobile app (not observed in this audit; treat as a hypothesis to check). Nothing was downloaded or copied. No sign-in, cart or form action was taken.

## 1. Sources

| # | URL | What | Basis |
|---|---|---|---|
| 1 | https://www.swiggy.com/ | Only returns "OK. Redirecting to /restaurants" | seen |
| 2 | https://www.swiggy.com/city/delhi (redirected to /dineout/delhi) | Swiggy Dineout listing, Delhi; restaurant cards, filter chips, search bar | measured + seen |
| 3 | https://www.swiggy.com/restaurants | Food-delivery home (desktop layout; location resolved to Sonipat). Loading state, "What's on your mind?", chain carousel, restaurant grid | measured + seen |
| 4 | https://www.swiggy.com/city/sonipat/pizza-hut-sector-14-sonipat-rest136235 | Restaurant menu page: dish rows, ADD buttons, veg mark, filter chips | measured + seen |
| 5 | https://blog.swiggy.com/swiggy-catalyst/sign-up-for-the-swiggy-student-rewards-program-with-your-college-id-card-now/ | Swiggy's own blog on Student Rewards (read in browser; a plain fetch got 403) | read, text only (no visuals on page text) |
| 6 | WebSearch results on Student Rewards (Gizbot, NewsBytes, Inc42, Tribune, PR Newswire snippets) | Benefits, eligibility, how to join | reported (snippets only, not opened) |
| 7 | https://mobbin.com/explore/screens/820a1ad4-e25c-4dc3-8394-88367584ade1 | Mobbin "Swiggy iOS Home Screen" | **Skipped**: page shell loads but the screen image area is blank and Save/Copy need an account. Nothing usable. |
| 8 | https://junoschool.pages.dev/article/swiggy-ui-ux-teardown-mobile-vs-desktop/ | Third-party teardown, mobile vs desktop | reported; generic, no values |
| 9 | WebSearch snippets: UX Design/Medium/Pratt case studies | Cart and bill-details commentary | reported (snippets only) |

Not reached: Swiggy mobile web layout (the site served the desktop layout; I did not resize), the real cart/bill sheet (needs sign-in plus an item in the cart), any Student Rewards page inside the app, push notifications.

## 2. Colour

| Token | Hex | Where | Basis |
|---|---|---|---|
| Brand orange (logo mark, SVG fill) | #FF5200 (rgb 255,82,0) | logo tile, links like cuisine tag "Pizzas" on menu header, carousel active dash | measured |
| Brand orange variant | #FE5005 (rgb 254,80,5) | second logo path fill | measured |
| Primary text | rgba(2,6,12,0.92) on white (base #02060C) | headings, restaurant name, price | measured |
| Body text | rgb(2,6,12) | default | measured |
| Secondary text | rgba(2,6,12,0.60) | cuisine line, locality, dish description, "Swiggy Corporate" | measured |
| Tertiary text | rgba(2,6,12,0.45) | "Customisable" under ADD | measured |
| Mid text | rgba(2,6,12,0.75) | dish name, "Sort By", "Bestseller" chip text | measured |
| Page / header background | #FFFFFF | header height 80px | measured |
| Light grey wells | about #F0F0F5 | search field on Dineout, skeleton blocks | seen |
| Border on ADD button / chips | rgba(2,6,12,0.15) | 1px | measured |
| Shadow | rgba(40,44,63,0.08) 0 3px 8px 0 | ADD button | measured |
| ADD label green | #1BA672 (rgb 27,166,114) | "ADD" text | measured |
| Rating green (text) | #116649 (rgb 17,102,73) | rating number in dish rows | measured |
| Rating star badge | mid-green circle with white star | restaurant card rating icon | seen |
| Offer strip (Dineout) | pale mint background, green text, ~8px radius | "Up to 10% off with bank offers" | seen |
| Veg mark | green ring with green dot, rounded square | dish row, filter toggle | seen (exact hex not read) |
| Non-veg mark | red/crimson ring with triangle (chip shown with red triangle) | filter toggle | seen |
| Bestseller tag | orange-red text with small star-line icon | above dish name | seen |
| Dark hero (loading) | very dark navy, about #171A29 | "Looking for great food near you ..." loader | seen |
| Student Rewards colours/gradients | not found | Swiggy's own sources give no visuals | gap |

## 3. Typography

- **Family: Gilroy** (declared in CSS `font-family: Gilroy, Arial, sans-serif`) **[M]**. Gilroy is a commercial (paid) geometric sans by Radomir Tinkov; Swiggy hosts its own copy. The site also loads "Super Sans VF" and Inter for other widgets (Dineout/footer) **[M]**. Fallbacks: Arial / Helvetica Neue.
- Letter-spacing is a signature habit: roughly **-0.025em** on almost everything (18px text -0.45px, 20px -0.5px, 24px -0.6px, 16px -0.4px, 14px -0.35px, 13px -0.33px) **[M]**.
- Casing: sentence case for headings and labels; ADD is all caps; no all-caps eyebrow style seen on the web (only tiny "MENU" on a floating button).

| Role | Size / weight / colour | Basis |
|---|---|---|
| Section heading (home, "What's on your mind?") | 21px / 700 / #02060C | measured |
| Section heading (SEO blocks, Dineout) | 20-24px / 800 / 0.92 black, -0.5 to -0.6px | measured |
| Restaurant page title | large (~30px) bold, name repeated above hero | seen |
| Menu category ("Recommended (20)") | 18px / 800 | measured |
| Restaurant card name | 18px / 600 | measured |
| Dineout card name over image | 20px / 800 white | measured |
| Dish name | 18px / 600 / 0.75 black | measured |
| Price (dish) | 16px / 400 / 0.92 black, rupee sign precedes digits, no decimals | measured |
| Cost for two | 16px / 600 | measured |
| Meta (rating, ETA, "4.3 • 25-30 mins") | 16px / 600 (rating line looks bold), separated by a bullet | seen/measured |
| Cuisine and locality lines | 16px / 200 (renders light) / 0.6 black | measured |
| Dish rating number | 13px / 600 green | measured |
| Description | 16px / light / 0.6 black, truncated with bold "more" | measured + seen |
| ADD label | 18px / 600 / #1BA672 | measured |
| "Customisable" caption | 13px / light / 0.45 | measured |
| Nav links (Sign In, etc.) | 16px / 400-500 | measured |
| Filter chip text | ~14px / 500 | seen |

## 4. Core components

Desktop values are measured; mobile-app values marked [U].

- **Location header**: 80px tall white bar, orange rounded-square logo tile at left, then location label ("Other" underlined, orange chevron on desktop; "Setup your precise location" with an orange paper-plane icon and chevron on Dineout), right-side links Swiggy Corporate, Search, Offers (with an orange NEW tag), Help, Sign In. Soft shadow on scroll. [U] Mobile app: location name bold with house/office label and address line below, profile and offers icons at right.
- **Search bar**: Dineout shows a rounded (about 12px) light-grey field, placeholder "Search for restaurant and food", magnifier at right, about 38-44px tall. Food home uses a plain "Search" link instead of a field.
- **Offer/coupon banner**: Dineout card footer strip, pale mint fill, green bold text, ~8px radius, full card width. Delivery side shows a "Free Delivery" label printed on the image top. [U] mobile has "Deals for you" horizontal cards with a dark-orange gradient.
- **Restaurant card (food home)**: 273px wide, image 273x182 with ~16px radius **[M]**, below it name (18/600), a green circle star plus "4.3 • 25-30 mins", cuisines (grey, truncated with an ellipsis), locality (grey). No card border or shadow; the image carries the card. Dineout card: 16px radius, image on top with name and rating overlaid on a dark gradient, tags row with small outlined chips, mint offer strip.
- **Dish row**: left column: veg mark (rounded square, green ring) then optional orange "Bestseller", name, price, green star rating with count in brackets, description clamped to 2 lines with "more". Right column: ~118-120px wide photo with ~16px radius, with the ADD button overlapping its bottom edge, and "Customisable" caption below. A hairline divider separates rows. **ADD button**: 120x40, white fill, 1px rgba(2,6,12,.15) border, **8px radius**, soft shadow, green 600-weight label **[M]**.
- **Bill details block**: not observable here. [U] Order in the app: "Item Total", delivery fee line (with distance note, often struck through when free), "Platform fee", "GST and Restaurant Charges", total labelled "TO PAY" in bold; each fee often has an info icon. Reviews [R] complain that delivery, handling and GST lines inflate the bill.
- **Sticky bottom CTA bar**: not observed. [U] Menu page shows a full-width green "View Cart" strip with "2 items | Rs 349"; the cart page shows an orange or green full-width "Proceed to pay" bar. Hypothesis, confirm before relying.
- **Bottom sheet**: not observed (login wall). [U] white sheet, ~16-20px top radius, small grey handle, dark translucent scrim.
- **Chips / pills**: fully round (about 20px radius), 1px light-grey outline, white fill, ~14px/500 text, height about 38px: "Filter" (with sliders icon), "Sort By" (chevron), "Book a table", "Within 5km", "Rating 4+", "Pure Veg", "Serves Alcohol" **[S]**. Menu page has veg and non-veg toggle pills (switch graphic) plus a "Bestseller" pill. Active chips [U] get an orange-tint fill.
- **Bottom tab bar**: not seen (desktop). [U] Native app: Food, Instamart, Dineout, Genie/Reorder, with an active orange label and icon.
- **Push notification on lock screen**: not observed; no source. Typical iOS banner: Swiggy app icon (orange tile), bold title, one-line body with emoji [U].
- **Floating "MENU" button** on menu page: small dark rounded square, fork-and-knife icon, "MENU" in tiny spaced caps, bottom-right **[S]**.
- **Category circles** ("What's on your mind?"): round dish photos about 100px, label below in grey 16px, horizontal scroller with arrow buttons **[S]**.
- **Section divider**: 1px light grey line between sections **[S]**.

## 5. Student Rewards

Sources: Swiggy's own blog (item 5, text only) and press snippets (item 6, reported).

- What: launched May 2025; benefits for college students once their college email or student ID is verified. Blog says 3 lakh students across 3,500 campuses within three months; later press snippets say 7 lakh across 3,600+ campuses [R].
- Verification: originally college email only; now students can search "Identity card" in the app and upload a photo of a valid student ID, per the blog. Press says to open Profile, then Student Rewards [R].
- Benefits (blog, paraphrased): Swiggy One Lite for Rs 1 for 3 months; 67% off on food orders; flat Rs 225 off select orders; Rs 50 off Instamart; extra 20% off dining out; Rs 40 off with BHIM payments; claimed savings over Rs 2,000 a month for frequent orderers.
- Entry point: Profile and in-app search ("Identity card") **[R]**. Card or banner placement on Home: **not observed**.
- Visuals (badge, colour, gradient): **none found**. Swiggy's blog page has no styling cues I could read. For the prototype, derive from brand orange plus a verified-badge treatment, and flag it as invented.
- Copy tone (blog): upbeat, punny. Quotes: "Stay hungry, stay smart, and keep Swiggying!" and "make student life more rewarding and fun".
- Related: Swiggy "Food for Thought" challenge requires joining Student Rewards [R].

## 6. Motion and interaction

- Observed: food home first shows a dark navy hero with a pulsing icon and "Looking for great food near you ..." over light-grey skeleton blocks (a sidebar list and card placeholders); content replaced after about 3-5 seconds on my connection. Clicking a restaurant card navigated to the menu page with a client-side route and loaded in roughly 2-4 seconds.
- Observed: carousels have arrow buttons plus a short orange progress dash under "Top restaurant chains".
- Observed: ADD button shows "Customisable" caption for items with options.
- Not observed (I did not click ADD): ADD to counter (-, 1, +) transition, cart bar slide-up, bottom-sheet animation timings, button press feedback. [U] ADD morphs into a green stepper and a cart strip slides up from the bottom, around 200-300 ms; the real timings are not measured.
- Reported: teardown says mobile relies on swipes and thumb-reach actions; the menu a11y text mentions "Swipe right to add item to cart" **[M text]**.

## 7. Tone of voice

Observed on swiggy.com: "Looking for great food near you ...", "What's on your mind?", "Top restaurant chains in Sonipat", "Free Delivery", "Customisable", "Up to 10% off with bank offers", "Get extra Rs 130 off using PAYTMNEW", "Book a table", "Setup your precise location".
From Swiggy's blog: "Stay hungry, stay smart, and keep Swiggying!"
Habits: short sentences, rupee amounts without decimals, plain verbs (ADD, Book, Sort), friendly questions as headings, light puns on the brand verb.

## 8. Gaps

- Mobile layout and native iOS/Android app were not seen; the web served the desktop layout. All mobile sizes are [U].
- Cart page, bill details, bottom sheets, coupon list, group order, order tracking and push notifications need a signed-in session; none observed.
- Student Rewards visuals (badge, colours, in-app card, verification screen) were not found; only copy and benefits.
- Mobbin gave no usable images without an account.
- Veg and non-veg hex values, exact skeleton colours, chip radii and motion timings were not measured.
- Press snippets for Student Rewards were not opened; figures may be out of date.
