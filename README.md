# OneFootball streaming demo

Unofficial interactive product demonstration. Original fictional editorial copy, illustrative fixtures, simulated account, purchase and player. No real payment or licensed live match broadcast.

## Run

Serve this directory over HTTP. For example, `python3 -m http.server 4319 --bind 127.0.0.1`. Open `http://127.0.0.1:4319/?qa=1` for local checks without external analytics.

## Experience

News → match preview → offer → demo sign-in → simulated checkout → confirmation → simulated playback. Purchase a different match to demonstrate repeat viewing. Demo controls sit outside the business journey.

- `?variant=control`: force the presentation control, without native randomized experiment exposure.
- `?variant=treatment`: force the presentation treatment, without native randomized experiment exposure.
- No forced variant: use the native Web Experiment when enabled; otherwise show a clearly identified control fallback in Demo controls.
- `?qa=1`: keep events local. No Amplitude scripts load.
- `?mode=bot`: mark live demo traffic as `bot_preview`.

Reset creates a fresh synthetic identity and clears purchases. Switching presentation experience also resets the fan. Do not equate forced previews with randomized experiment outcomes.

## Amplitude

US project 934362 in `onefootballdemo`. The browser ingestion key in `config.js` was checked in project settings on 15 December 2026; it is a public SDK key, not an administrative credential. No secret keys are included. Historical simulation, live demo and preview traffic are separately filterable.

Analytics, Session Replay and Engagement use official browser scripts. Native experiment, guide and survey publication/verification status is maintained in the private handoff; an SDK initialization message alone does not establish native arrival. Site FAQ is a product feature, not a substitute for a native guide.

Web Experiment custom variant code sets `document.documentElement.dataset.nativeVariant = 'treatment'` (or `'control'`). The site observes the attribute and renders the selected experience. Configure the native experiment to target the match-offer route and first-time purchasers, before sign-in. Enable `nativeWebExperimentEnabled` only after native setup. Use actual native guide and survey keys in `config.js` after publication.

## Sources

- https://onefootball.com/de/home
- https://tv.onefootball.com/en/live-matches/2717302
- https://promo.onefootball.com/legal/streaming-terms-and-conditions/en
- https://onefootballsupport.zendesk.com/hc/en-us/articles/28040995220753-League-and-Team-Pass-FAQ

The observed offer displayed EUR 2.99 and German commentary. This does not establish universal rights, prices, audio or availability. No real-world conversion problem is claimed.

## Image provenance

`stadium.png` was generated using the built-in image generation tool for this demonstration. It is not a photograph of the advertised fixture.

Prompt: “Use case: photorealistic-natural. Asset type: wide editorial hero background for a OneFootball-inspired football streaming demo website. Create a cinematic ultra-wide 16:9 photograph of a packed football stadium at night seen from pitch level, green grass foreground, white floodlights cutting through slight haze, luminous lime green accents, dramatic dark roof and crowd. No identifiable players, no real team logos or crests, no sponsors, no text, no watermark. A football resting on the grass in the lower right, plenty of dark negative space on the left for an HTML headline. Realistic sports editorial photography, refined and atmospheric, natural grass texture.”
