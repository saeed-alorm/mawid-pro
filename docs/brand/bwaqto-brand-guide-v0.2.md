# بِ وقتو · Brand and UI manual

**Pilot edition v0.2 · 7 December 2026 · Saeed and Rabeeh**

**Use the standalone owner icon at 32 × 32 px or larger.** At 32 px the letter, diamond dot and hourglass are legible together. Below that size, use the name in readable text or give the wordmark enough room of its own.

## Whose name does the user see?

**بِ وقتو gives appointment-based businesses a booking app carrying their own name and one place for the owner to manage appointments and the team.** Salons and barbers are the first pilot because their customers return regularly. The same identity should feel at home in a physiotherapy practice or any other business that runs on appointments.

| Surface | Identity in use |
| --- | --- |
| Owner welcome and management portal | Lead with **بِ وقتو** or **bwaqto**. Display the active business or branch separately so the team can recognize its workspace. |
| Customer booking and confirmation | Lead with the business’s name, logo and colors. For the pilot salon, a customer sees **Cedar & Steel** when choosing a service, requesting a time and receiving confirmation. |

## The name and wordmarks

Saeed and Rabeeh pronounce the **ق** as they do in the Shouf. The **q** in **bwaqto** carries that pronunciation. The **2** in **bwa2to** welcomes the glottal stop many Lebanese speakers use. The two domains, **bwaqto.com** and **bwa2to.com**, tell the story of one brand.

| Form | How to use it |
| --- | --- |
| **بِ وقتو** | Use the approved fluid Lebanese shop-sign lettering. Preserve the dot and kasra in **بِ** and the space that follows it. The gap between **بِ** and **و** is wider than the gap between **و** and **ق**. From **ق** through **ت** to the final **و**, the stroke flows in one sweep. [Arabic master](../../src/assets/bwaqto/arabic-flow-study.svg) |
| **bwaqto** | The primary Latin spelling. Use the lowercase soft geometric lettering on owner welcome screens, portal headers and other brand surfaces. [Primary Latin master](../../src/assets/bwaqto/bwaqto.svg) |
| **bwa2to** | The alternate spelling. Use it in the pronunciation story, in the approved motion and when referring to the alternate domain. [Alternate Latin master](../../src/assets/bwaqto/bwa2to.svg) |

Scale the master artwork proportionally. When the Arabic and Latin wordmarks appear together, match their apparent visual weight. The Arabic dot and kasra and the **q** descender need room. For pilot layouts, start with half the height of the Latin **o** around the bilingual pairing, then check it at the actual display size.

## Owner icon · 32 px minimum

On the cobalt tile, a broad white **ب** crosses the waist of the white hourglass. Keep both caps visible and the diamond dot on the vertical axis. The standalone icon uses the dot alone. The full Arabic wordmark keeps the kasra. [Pilot icon master](../../src/assets/bwaqto/icon.svg)

| 24 × 24 px | 32 × 32 px | 48 × 48 px |
| --- | --- | --- |
| <img src="../../src/assets/bwaqto/icon.svg" width="24" height="24" alt="24 px comparison"> | <img src="../../src/assets/bwaqto/icon.svg" width="32" height="32" alt="32 px minimum"> | <img src="../../src/assets/bwaqto/icon.svg" width="48" height="48" alt="48 px example"> |
| **Comparison only.** The details become hard to distinguish. | **Minimum.** Use when the complete tile fits at this size. | **Larger example.** Use where the layout has room, such as a welcome screen. |

Measure the tile at its final displayed width and height. A high-resolution export displayed in a 24 px slot still reads as 24 px. For a compact header, use the business-appropriate wordmark at a legible width or spell the name in live text. Use an explicit booking status label wherever the user needs to know whether a time is confirmed.

## Color, type and reading direction

| Pilot default | Where it belongs |
| --- | --- |
| Cobalt · **#244AC5** | Owner identity and the main owner action. |
| White · **#FFFFFF** | Owner surface and content on cobalt. This exact solid pair has a contrast ratio of 7.34 to 1. |
| Inter · Tajawal | Start with Inter for Latin interface text and Tajawal for Arabic, with a system sans-serif fallback. Use the vector masters for the wordmarks. |

The owner palette is available as [reusable color values](../../src/assets/bwaqto/owner-palette.json). Customer surfaces inherit the business’s theme. Pair status colors with words and check text and focus indicators against the background in use.

Set English layouts left to right and Arabic layouts right to left. Mirror Back and Next and align labels to the reading edge. Keep logos, the hourglass, domains and the mechanical letter shapes in their original orientation. Allow Arabic labels and diacritics to wrap without clipping when text is enlarged.

## Voice in the booking flow

Tell each person what happened and who acts next. The salon keeps its own identity throughout the exchange.

| Moment | English | العربية |
| --- | --- | --- |
| Customer requests a time | Request appointment | طلب موعد |
| The salon is reviewing the request | Pending approval | قيد الموافقة |
| The owner accepts the time | Confirm appointment | تأكيد الموعد |
| Customer sees the result | The shop has confirmed your appointment. | أكّد الصالون موعدك. |

Show the confirmation only once the business has accepted the request. Use the same status meaning across the owner’s schedule and the customer’s appointment detail.

## Motion · the continuous split flap

**bwaqto → bwa2to → bwaqto**. Only the fourth character folds around a horizontal hinge, like a mechanical clock. Keep **b**, **w**, **a**, **t** and **o** in fixed positions. On the owner welcome screen and in the guide, the approved sequence repeats while visible. Provide pause and resume controls. The guide also offers slow motion for close inspection.

With reduced motion enabled, show **bwaqto** as a static wordmark. In the guide, the reader can switch manually between the spellings. Keep the regular appointment workspace static so the day’s schedule holds attention.
