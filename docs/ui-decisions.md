# VocaLink student app: UI design decisions

This document records the design decisions behind the "improve the user interface and icon visibility" changes to the AAC board (branch `mobile-ui-visibility`). The measurements behind each decision are in `docs/ui-audit.md`.

## 1. Every picture keeps its word

**Decision.** Every AAC button shows a picture with its word underneath. The word is never removed, shortened or cut off.

**Justification.**

1. **It is standard practice in AAC.** Symbol-based AAC boards label each symbol with its written word, and the word is printed above or below the picture. VocaLink follows the same convention, so learners who move between VocaLink and a classroom communication board see the same layout.
2. **The listener needs the word.** The message is read by the teacher, an aide or a classmate, who may not know the learner's symbols. The word makes the message clear to that reader without a translation step. It also makes the board usable for a substitute teacher.
3. **It removes ambiguity between similar pictures.** Several icons on the board share a picture or have near-identical pictures, for example 🙏 *Please* and *Thank you*, 😴 *Rest* and *Tired*, 🪑 *Sit down* and *Fix my seat*, and 🚶 *Line up* and *Go*. Ten such pairs are listed in the audit. Without the word, the learner and the listener could not tell these apart.
4. **It supports literacy.** Every time the learner selects a symbol, the written word appears next to the picture, and it appears again in the message bar and when the message is spoken. This repeated pairing of picture, printed word and speech gives learners who do not yet read regular exposure to print. *[Add a citation here on literacy and symbol labelling for learners who use AAC.]*
5. **It does not cost picture size.** The word is placed under the picture and the cell grows to fit it, so the picture stays the same size (62 % of the cell width).

**How the word is kept readable:**

- At least 16 sp (18 sp on tablets), bold, and dark on light (light on dark in dark mode), with contrast of at least 13:1.
- Up to two lines. The cell grows to fit, so a word is never cut off with "…".
- A word wider than its cell is split with a hyphen on Android (for example "Under-stand") instead of being cut off. This happens for 10 long words on a 390 dp phone with 4 columns, and for 1 word ("Embarrassed") with Large board on. Tablets have room for every word on one line.
- The system font-size setting is respected up to 1.3× on the board (`MAX_FONT_SCALE`), so the grid layout never breaks. Live captions allow up to 1.5×.

## 2. Bundled pictures instead of system emoji

**Decision.** All pictures are bundled image files from Google Noto Emoji (Apache License 2.0). The flags come from the public-domain region-flags set.

**Justification.**

- System emoji depend on the phone's Android version and manufacturer. On Android 8, 11 of the board's pictures (for example 🫵 *Come here*, 🛝 *Playground* and 🩸 *Bleeding*) appear as empty boxes. On Samsung and other phones, the same emoji looks different from the teacher's phone.
- Bundled pictures look the same on every phone, every Android version and every manufacturer.
- The 24 flags were loaded from flagcdn.com, so the Countries tab was empty without an internet connection. Bundled flags work offline.
- If a picture is ever missing, the cell shows the word in a large high-contrast tile, never an empty box.
- Icon ids are unchanged, because they are stored in `aac_logs` and used by the on-device LSTM.

## 3. Bigger pictures and touch targets

- The picture fills **62 % of the cell width**, up from 37 to 44 %. On a 360 dp phone with Large board, pictures are 66 dp, up from 32.
- Every button is **at least 48 × 48 dp**, the Android accessibility guideline. Cells measure 78 to 235 dp.
- Cells are separated by 8 dp (phones) or 14 dp (tablets), and each cell has a 2 dp border, so neighbouring buttons are clearly separate.
- A row is never wider than the screen. Before the change, a gap mismatch made every row 4 to 10 dp too wide and clipped the last column.

## 4. Large board setting

- In **Profile → Large board**, phones in portrait switch from 4 to 3 columns, with bigger pictures (62 % of a wider cell) and 18 sp words. On tablets the setting switches from 5 to 4 columns, with 20 sp words.
- **Default:** on for phones narrower than 380 dp (common budget Android phones in the Philippines are 360 dp wide); off on wider phones and on tablets. The choice is saved on the device.
- At 360 dp, 3 columns is the only layout in which almost every word fits whole at 16 sp or more.

## 5. One colour per category (modified Fitzgerald key)

**Decision.** The colour now shows the type of word, not a random pastel per icon.

| Colour | Category | Fitzgerald-key meaning |
|---|---|---|
| Yellow | People | people (pronouns, names) |
| Green | Actions | verbs |
| Blue | Feelings | describing words |
| Pink | Talk (social words) | social words |
| Purple | Class (questions, classroom) | questions |
| Orange | Places, Need Something | nouns (places, things) |
| Brown | Math | miscellaneous |
| Grey | Countries | miscellaneous |
| Red | Emergency | negation and urgent |

- Each cell has a **light fill** and a **2 dp darker border** in its category colour. The border marks the cell edge and the category even for learners with low colour vision, and the tab name and word repeat the category, so colour is never the only cue.
- All colours are defined in `constants/tokens.ts`. `npm run check:contrast` checks 192 colour pairs in light and dark mode and fails if any word has less than 4.5:1 contrast or any border less than 3:1 (WCAG 2.1 AA). After the change, no pair fails. Before it, 12 of the 21 checked UI pairs failed, including the Send button, the active tabs and the Live CC names.

## 6. Emergency is visually separate

- The Emergency button is solid red, with a white warning icon and word, and is separated from "Need Something?" by a red divider.
- Emergency pictures have a 3 dp red border and a warning badge, in a sheet with a red header that states "Tap a picture to alert your teacher right away".
- TalkBack announces emergency buttons with the hint "Sends an emergency alert to your teacher".

## 7. Other usability changes

- **Category tabs:** picture plus word, 52 dp tall (60 dp on tablets), and the active tab is **filled** with its category colour, not just tinted.
- **Message builder:** chosen words appear as picture-and-word chips, 44 dp pictures on phones and 56 dp on tablets, in their category colours. Each chip has a visible ×, and tapping anywhere on a chip removes it.
- **Speak** is the most prominent control: twice the width of Send, 64 dp tall and solid. Send is an outlined secondary button.
- **Suggested Next (LSTM)** uses the same pictures and colours as the board, slightly smaller, and keeps the "LSTM" badge and the probability.
- **Feedback:** a light haptic on every tap and a filled pressed state. The press animation and the swipe-to-change-tab animation are switched off when the system "Remove animations" setting is on.
- **TalkBack:** every cell, tab and action button has `accessibilityRole="button"` and an `accessibilityLabel` (the icon's word, or "Remove Water" on a builder chip).
- **Live CC:** captions stay at 24 sp (28 sp on tablets), as before, and the newest line is bold at 28 sp (34 sp on tablets). Teacher lines are plain text with a blue name. The student's AAC messages are in a green, right-aligned bubble marked "(AAC)". TalkBack reads each new caption automatically, and the view still scrolls to the newest line.
- **Performance:** only the visible tab's grid is rendered, in a virtualized list, instead of all nine tabs at once. Cells are memoized, and pictures are decoded once and cached in memory.

## Sources

- W3C (2018). *Web Content Accessibility Guidelines (WCAG) 2.1*: Success Criteria 1.4.3 (Contrast, minimum) and 1.4.11 (Non-text contrast).
- Android Developers. *Make apps more accessible*: minimum touch target of 48 × 48 dp.
- Fitzgerald, E. (1949). *Straight Language for the Deaf*: the original colour key for parts of speech. Goossens', C., Crain, S., & Elder, P. (1992). *Engineering the Preschool Environment for Interactive Symbolic Communication*: the modified Fitzgerald key used on AAC boards.
- *[Add citations for symbol labelling and literacy in AAC.]*
