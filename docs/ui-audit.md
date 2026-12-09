# VocaLink student app: UI and icon visibility audit

This audit measures the AAC board of the VocaLink student app before and after the UI changes on branch `mobile-ui-visibility`. The "before" numbers come from `main` at commit `90cad95`.

## How the numbers were obtained

- **Sizes** are in density-independent pixels (dp) for layout and scaled pixels (sp) for text. They are computed from the layout code, not measured on a device: `hooks/useLayout.ts` (columns and padding), `components/screens/board.tsx` (cell formula) and `components/board/AACCell.tsx` (cell, picture and label styles).
- **Devices:** a 360 dp-wide phone (common budget Android phones), a 390 dp-wide phone, and a 10-inch tablet at 800 × 1280 dp. Phones are in portrait. The tablet is listed in portrait and landscape, but `app.json` sets `"orientation": "portrait"`, so the app never shows the landscape layout. That row is theoretical.
- **Label widths** were measured with Roboto Bold (the Android system font) at the label's font size, in headless Chrome. A label counts as cut off when its width is greater than the text area of its cell.
- **Contrast** uses the WCAG 2.x relative-luminance formula. The target is 4.5:1 for normal text and 3:1 for large text (at least 24 sp, or at least 18.66 sp bold) and for borders and UI controls.
- **Emoji support** comes from the Unicode emoji version of each picture (`emoji-test.txt`, Unicode 18.0) and the emoji version shipped in Android's system font, Noto Color Emoji: Android 7.0 has Emoji 3.0, 7.1 has 4.0, 8.0 and 8.1 have 5.0, 9 has 11.0, 10 has 12.0, 11 has 13.0, 12 has 13.1 and 13 has 14.0. An emoji newer than the phone's font appears as an empty box ("tofu"), or as separate pictures for a joined sequence.

## Before (main @ 90cad95)

### Sizes

| Device | Columns | Cell (w × h) | Picture | Picture ÷ cell width | Label | Label text area | Words cut off |
|---|---|---|---|---|---|---|---|
| Phone 360 dp (portrait) | 4 | 73 × 103 dp | 32 sp emoji | 44 % | 14 sp bold, 1 line | 53 dp | 44 of 134 on the board, 16 of 28 in the sheets |
| Phone 390 dp (portrait) | 4 | 80 × 110 dp | 35 sp emoji | 44 % | 14 sp bold, 1 line | 60 dp | 26 of 134 on the board, 11 of 28 in the sheets |
| 10" tablet (portrait) | 5 | 139 × 169 dp | 52 sp emoji | 37 % | 14 sp bold, 1 line | 119 dp | 0 of 134 on the board, 0 of 28 in the sheets |
| 10" tablet (landscape) | 6 | 194 × 224 dp | 73 sp emoji | 38 % | 14 sp bold, 1 line | 174 dp | 0 of 134 on the board, 0 of 28 in the sheets |

The board shows 134 icons in its tabs. The remaining 28 (everyday requests and emergencies) are in the **Need Something?** and **Emergency** sheets, which always use 4 columns with the picture at 40 % of the cell.

Other findings about size:

- **Labels are cut off, not wrapped.** The label is limited to one line (`numberOfLines={1}`) and the cell height is fixed at width + 30 dp. On a 360 dp phone, 44 of the 134 board words end in "…", for example "Embarrassed", "Don't get it" and "Good morning".
- **The grid is wider than the screen.** The cell width is computed with a 12 dp gap, but the row style uses a 14 dp gap, so every row is 4 to 10 dp wider than the screen and the last column is clipped at the right edge.
- **The picture is small:** 37 to 44 % of the cell width.
- **Some touch targets are under 48 × 48 dp:** the "✕ Clear" button (about 35 dp tall) and the Suggested Next chips (44 dp).

### Contrast

**Cell labels.** Every label is `#0F172A` on a pastel fill. The 162 pairs range from 14.49:1 to 17.22:1 (average 15.61:1), so all pass 4.5:1 with a wide margin. The board does not change in dark mode, so the dark-mode values are identical. Cells have no border, only a faint shadow, so the cell edge has almost no contrast with the page (a fill such as `#E0E7FF` on the page colour `#F0F5F9` is about 1.1:1).

**The UI around the board fails in several places:**

| Element | Text | Background | Mode | Ratio | Target | Result |
|---|---|---|---|---|---|---|
| Cell label (all cells, both modes) | `#0F172A` | `#E0E7FF` | both | 14.49 | 4.5 | pass |
| Category tab, inactive | `#475569` | `#FFFFFF` | light | 7.58 | 4.5 | pass |
| Category tab, inactive | `#94A3B8` | `#1E293B` | dark | 5.71 | 4.5 | pass |
| Category tab, active (Places) | `#FFFFFF` | `#0D9488` | both | 3.74 | 4.5 | **fail** |
| Category tab, active (Actions) | `#FFFFFF` | `#22C55E` | both | 2.28 | 4.5 | **fail** |
| Category tab, active (People) | `#FFFFFF` | `#F97316` | both | 2.80 | 4.5 | **fail** |
| Message builder hint | `#94A3B8` | `#FFFFFF` | light | 2.56 | 4.5 | **fail** |
| Message builder hint | `#64748B` | `#1E293B` | dark | 3.07 | 4.5 | **fail** |
| Builder chip label | `#534AB7` | `#EEEDFE` | both | 6.00 | 4.5 | pass |
| Suggested Next title | `#1AADDC` | `#E0F6FD` | light | 2.33 | 4.5 | **fail** |
| LSTM badge | `#FFFFFF` | `#1AADDC` | both | 2.61 | 4.5 | **fail** |
| Send button | `#FFFFFF` | `#1AADDC` | both | 2.61 | 4.5 | **fail** |
| Speak button | `#FFFFFF` | `#0F172A` | both | 17.85 | 4.5 | pass |
| Clear button | `#E24B4A` | `#FCEBEB` | both | 3.41 | 4.5 | **fail** |
| Live CC teacher name | `#1AADDC` | `#F0F5F9` | light | 2.38 | 4.5 | **fail** |
| Live CC student name | `#4ADE80` | `#F0F5F9` | light | 1.59 | 4.5 | **fail** |
| Live CC teacher name | `#1AADDC` | `#0F172A` | dark | 6.85 | 4.5 | pass |
| Live CC student name | `#4ADE80` | `#0F172A` | dark | 10.25 | 4.5 | pass |
| Live CC older line | `#475569` | `#F0F5F9` | light | 6.90 | 3 | pass |
| Live CC older line | `#94A3B8` | `#0F172A` | dark | 6.96 | 3 | pass |
| Live CC status line | `#94A3B8` | `#FFFFFF` | light | 2.56 | 4.5 | **fail** |

The category colours (for example `#22C55E` for Actions and `#F97316` for People) are used as active-tab fills behind white text and fail 4.5:1. Each icon also has its own pastel colour that does not follow the category, so colour carries no meaning on the board.

### Emoji that need a newer Android than 8.0

These 11 pictures need at least Android 9 to 13. On Android 8 they show as empty boxes:

| Icon id | Word | Emoji | Emoji version | Needs at least | Shown in |
|---|---|---|---|---|---|
| `math_equals` | Equals | 🟰 | 14.0 | Android 13 | board |
| `math_count` | Count | 🧮 | 11.0 | Android 9 | board |
| `cold` | I'm cold | 🥶 | 11.0 | Android 9 | requests sheet |
| `hot` | Too hot | 🥵 | 11.0 | Android 9 | requests sheet |
| `fix_chair` | Fix my seat | 🪑 | 12.0 | Android 10 | requests sheet |
| `sit_down` | Sit down | 🪑 | 12.0 | Android 10 | board |
| `come_here` | Come here | 🫵 | 14.0 | Android 13 | board |
| `cant_breathe` | Can't breathe | 😮‍💨 | 13.1 | Android 12 | emergency sheet |
| `bleeding` | Bleeding | 🩸 | 12.0 | Android 10 | emergency sheet |
| `people_nurse` | Nurse | 🩺 | 12.0 | Android 10 | board |
| `places_playground` | Playground | 🛝 | 14.0 | Android 13 | board |

**About the minimum Android version.** The stated minimum is Android 8, but React Native 0.88 builds with `minSdk 24`, so the app also installs on Android 7.0 and 7.1. On those versions, 6 more pictures fail. 👩‍🏫 (`teacher`, `people_teacher`) needs Emoji 4.0 and shows as two separate pictures, 👩 and 🏫. 🤩 `excited`, 🤲 `give_me`, 🤯 `headache` and 🧑 `people_friend` need Emoji 5.0.

Even on new phones, system emoji look different from one manufacturer to another, because Samsung and others ship their own emoji fonts. Teachers and learners may therefore see different pictures for the same icon.

### Pictures that need the network

All 24 country icons (`flag_ph`, `flag_us`, …, `flag_eg`) load from `https://flagcdn.com/w80/<code>.png`. Offline, or on a slow school connection, the Countries tab shows empty cells with only the word. No other board content needs the network; the next-icon prediction runs on the device.

### Same picture, different word

Several icons share a picture, so only the word tells them apart. This is one reason to keep the words (see `docs/ui-decisions.md`):

- 🙏 `please` / `thankyou`
- 😴 `rest` / `tired`
- 🪑 `sit_down` / `fix_chair`
- 🚶 `line_up` / `go_a`
- 🔼 `more_a` / `math_bigger`
- 📚 `read` / `places_library`
- 😢 `sad` / `being_bullied`
- 👩‍🏫 `teacher` / `people_teacher`
- 🙋 `get_adult` / `comm_i_want`
- 🚻 `toilet` / `places_bathroom`

## After (branch mobile-ui-visibility)

### Sizes, before and after (default setting on each device)

| Device | | Columns | Cell width | Picture | Picture ÷ cell | Word under picture | Words cut off | Words split with a hyphen |
|---|---|---|---|---|---|---|---|---|
| Phone 360 dp (portrait) | before | 4 | 73 dp | 32 sp emoji | 44 % | 14 sp, 1 line | 60 of 162 | 0 |
| | **after** (Large board) | 3 | 106 dp | 66 dp picture | 62 % | 18 sp, up to 2 lines | **0** of 162 | 1 |
| Phone 390 dp (portrait) | before | 4 | 80 dp | 35 sp emoji | 44 % | 14 sp, 1 line | 37 of 162 | 0 |
| | **after** | 4 | 85 dp | 53 dp picture | 62 % | 16 sp, up to 2 lines | **0** of 162 | 10 |
| 10" tablet (portrait) | before | 5 | 139 dp | 52 sp emoji | 37 % | 14 sp, 1 line | 0 of 162 | 0 |
| | **after** | 5 | 139 dp | 86 dp picture | 62 % | 18 sp, up to 2 lines | **0** of 162 | 0 |
| 10" tablet (landscape) | before | 6 | 194 dp | 73 sp emoji | 38 % | 14 sp, 1 line | 0 of 162 | 0 |
| | **after** | 6 | 193 dp | 120 dp picture | 62 % | 18 sp, up to 2 lines | **0** of 162 | 0 |

### Every layout after the change (Large board off and on)

| Device | Large board | Columns | Cell width | Picture | Word size | Text area | Fits on 1 line | Wraps to 2 lines | Split with a hyphen (Android)* | Cut off |
|---|---|---|---|---|---|---|---|---|---|---|
| Phone 360 dp (portrait) | off | 4 | 78 dp | 48 dp | 16 sp | 66 dp | 121 | 22 | 19: Confused, Understand, Frustrated, Embarrassed, Worksheet, Computer, Notebook, Classmate, Philippines, Singapore, Indonesia, Classroom, Cafeteria, Playground, Bathroom, Bathroom, Medicine, Emergency, Headache | 0 |
| Phone 360 dp (portrait) | on (default) | 3 | 106 dp | 66 dp | 18 sp | 94 dp | 154 | 7 | 1: Embarrassed | 0 |
| Phone 390 dp (portrait) | off (default) | 4 | 85 dp | 53 dp | 16 sp | 73 dp | 134 | 18 | 10: Understand, Frustrated, Embarrassed, Worksheet, Classmate, Philippines, Singapore, Classroom, Playground, Emergency | 0 |
| Phone 390 dp (portrait) | on | 3 | 116 dp | 72 dp | 18 sp | 104 dp | 156 | 5 | 1: Embarrassed | 0 |
| 10" tablet (portrait) | off (default) | 5 | 139 dp | 86 dp | 18 sp | 127 dp | 162 | 0 | 0 | 0 |
| 10" tablet (portrait) | on | 4 | 177 dp | 110 dp | 20 sp | 165 dp | 162 | 0 | 0 | 0 |
| 10" tablet (landscape) | off (default) | 6 | 193 dp | 120 dp | 18 sp | 181 dp | 162 | 0 | 0 | 0 |
| 10" tablet (landscape) | on | 5 | 235 dp | 146 dp | 20 sp | 223 dp | 162 | 0 | 0 | 0 |

### Contrast, before and after

| Measure | Before, light | Before, dark | After, light | After, dark |
|---|---|---|---|---|
| Word on cell: minimum | 14.49 | 14.49 | 14.61 | 13.10 |
| Word on cell: average | 15.61 | 15.61 | 15.58 | 14.30 |
| All board text: minimum | 1.59 | 2.28 | 4.92 | 4.83 |
| All board text: average | 5.11 | 6.33 | 10.41 | 11.00 |
| Cell edge against page | about 1.1 (no border) | about 1.1 (no border) | 4.49 minimum | 6.45 minimum |
| Borders and controls: minimum | not measured | not measured | 4.34 | 3.70 |
| Pairs below target | 11 of 16 | 7 of 14 | 0 of 96 | 0 of 96 |

### Other changes you can measure

| Item | Before | After |
|---|---|---|
| Pictures that need the network | 24 flags from flagcdn.com | 0: all 162 pictures and 24 flags are in the app (`assets/icons`, 3.5 MB) |
| Emoji that need Android 9 or newer | 11 (6 more fail on Android 7.x) | 0: every picture is a bundled Noto PNG; a big word tile shows if one ever fails to load |
| Category tabs | about 44 dp tall (58 dp on tablets), emoji drawn as text | 52 dp (60 dp on tablets), bundled picture and word, filled when active |
| Clear button | about 35 dp | 48 dp |
| Suggested Next chips | 44 dp | at least 48 dp, same colours as the board |
| Speak button | same size as Send (62 dp) | twice as wide as Send, 64 dp tall, 20 sp bold |
| Live CC caption text | 24 sp on phones (latest 28 sp), 28 sp on tablets (latest 34 sp), all in one grey row | same sizes, kept; name above each line, your AAC lines in a separate right-hand bubble, newest line brighter and read out by TalkBack |
| Font scaling | no limit set (large system fonts push words out of the cell) | allowed up to 1.3× on the board, 1.5× on Live CC |
| Rows overflowing the screen width | 4–10 dp on phones (gap 12 in maths, 14 in style) | 0 (one gap value used for both) |
| Grid | all cells drawn at once | virtualized `FlatList`, memoized cells |

\* "Split with a hyphen" counts words that are wider than the cell on one line, so Android breaks them across 2 lines with a hyphen (`android_hyphenationFrequency="normal"`). If a word still does not fit, the font shrinks by up to 20 % (`adjustsFontSizeToFit`). No word is cut off with "…" on any layout.

### Screenshots

All are in `docs/screenshots/`. They are web renders of the app at the real phone and tablet sizes, using Android's Roboto and Noto Color Emoji fonts, not photos of a device.

| Screen | Before | After |
|---|---|---|
| Board, 360 dp phone | before-board-phone-360.png | after-board-phone-360.png (Large board, the default here), after-board-phone-360-largeoff.png |
| Board, 390 dp phone | before-board-phone-390.png | after-board-phone-390.png, after-board-phone-390-large.png |
| Board, 10" tablet | before-board-tablet.png | after-board-tablet.png, after-board-tablet-large.png |
| Board, dark mode | before-board-phone-360-dark.png | after-board-phone-360-dark.png |
| Message builder and tabs | before-builder-tabs-360.png | after-builder-tabs-360.png, after-builder-tabs-360-dark.png |
| Emergency sheet | (not captured) | after-emergency-sheet-360.png |
| Live CC, phone | before-livecc-360.png, before-livecc-360-dark.png | after-livecc-360.png, after-livecc-360-dark.png |
| Live CC, tablet | before-livecc-tablet.png | after-livecc-tablet.png |

### Not tested yet

- Not run on a real Android phone or tablet, an emulator, or with the network off. The numbers come from text measurement and web renders.
- Hyphenation was checked by measurement only; the web preview breaks long words without a hyphen.
- The app is locked to portrait in `app.json`, so the landscape rows are theoretical.
- The largest Android font size has only been checked by the 1.3× cap, not on a device.


## Before: detail tables

### Words cut off on each device (before)

- **Phone 360 dp (portrait):** Confused, Question, I'm done, Understand, Thank you, Numbers, Measure, My answer, Excuse me, Good job, Your turn, Talk to me, Slow down, Frustrated, Embarrassed, Don't get it, More time, Group work, Worksheet, Computer, Show me, Notebook, Sit down, Come here, Finished, Hundred, Goodbye, Good morning, I don't like, I disagree, Classmate, Principal, Philippines, Australia, Germany, Singapore, Thailand, Indonesia, Malaysia, S. Africa, Classroom, Cafeteria, Playground, Bathroom; in the Need Something / Emergency sheets: Bathroom, Medicine, Emergency, Tummy hurts, Not safe, Get adult, Too loud, Need pencil, Need a break, Go outside, Fix my seat, Headache, Can't breathe, Bleeding, Very scared, Being bullied
- **Phone 390 dp (portrait):** Confused, Understand, Thank you, My answer, Excuse me, Talk to me, Slow down, Frustrated, Embarrassed, Don't get it, More time, Group work, Worksheet, Computer, Notebook, Come here, Good morning, I don't like, I disagree, Classmate, Philippines, Singapore, Indonesia, Classroom, Playground, Bathroom; in the Need Something / Emergency sheets: Bathroom, Emergency, Tummy hurts, Need pencil, Need a break, Go outside, Fix my seat, Headache, Can't breathe, Very scared, Being bullied
- **10" tablet (portrait):** none
- **10" tablet (landscape):** none

### Every icon: label contrast and Android support (before)

In both modes the label is `#0F172A` on the cell fill. "Needs Android" is the oldest Android version whose system font can draw the picture.

| Icon id | Word | Picture | Cell fill | Contrast, light | Contrast, dark | Needs Android | Shown in |
|---|---|---|---|---|---|---|---|
| `water` | Water | 💧 | `#E6F1FB` | 15.59 | 15.59 | 7.0 | requests sheet |
| `food` | Food | 🍎 | `#FAEEDA` | 15.56 | 15.56 | 7.0 | requests sheet |
| `toilet` | Bathroom | 🚻 | `#E1F5EE` | 15.72 | 15.72 | 7.0 | requests sheet |
| `rest` | Rest | 😴 | `#EEEDFE` | 15.46 | 15.46 | 7.0 | requests sheet |
| `medicine` | Medicine | 💊 | `#FCEBEB` | 15.49 | 15.49 | 7.0 | emergency sheet |
| `bag` | My bag | 🎒 | `#F1EFE8` | 15.52 | 15.52 | 7.0 | requests sheet |
| `happy` | Happy | 😊 | `#FAEEDA` | 15.56 | 15.56 | 7.0 | board |
| `sad` | Sad | 😢 | `#E6F1FB` | 15.59 | 15.59 | 7.0 | board |
| `sick` | Sick | 🤒 | `#FCEBEB` | 15.49 | 15.49 | 7.0 | board |
| `scared` | Scared | 😨 | `#EEEDFE` | 15.46 | 15.46 | 7.0 | board |
| `angry` | Angry | 😠 | `#FCEBEB` | 15.49 | 15.49 | 7.0 | board |
| `confused` | Confused | 😕 | `#E1F5EE` | 15.72 | 15.72 | 7.0 | board |
| `help` | Help me | ✋ | `#FAEEDA` | 15.56 | 15.56 | 7.0 | requests sheet |
| `question` | Question | ❓ | `#E6F1FB` | 15.59 | 15.59 | 7.0 | board |
| `done` | I'm done | 📖 | `#E1F5EE` | 15.72 | 15.72 | 7.0 | board |
| `repeat` | Repeat | 🔁 | `#EEEDFE` | 15.46 | 15.46 | 7.0 | board |
| `teacher` | Teacher | 👩‍🏫 | `#F1EFE8` | 15.52 | 15.52 | 7.1 | board |
| `understand` | Understand | 💡 | `#FAEEDA` | 15.56 | 15.56 | 7.0 | board |
| `yes` | Yes | ✅ | `#E1F5EE` | 15.72 | 15.72 | 7.0 | board |
| `no` | No | ❌ | `#FCEBEB` | 15.49 | 15.49 | 7.0 | board |
| `please` | Please | 🙏 | `#EEEDFE` | 15.46 | 15.46 | 7.0 | board |
| `thankyou` | Thank you | 🙏 | `#E1F5EE` | 15.72 | 15.72 | 7.0 | board |
| `wait` | Wait | ⏳ | `#FAEEDA` | 15.56 | 15.56 | 7.0 | board |
| `stop` | Stop | 🛑 | `#FCEBEB` | 15.49 | 15.49 | 7.0 | board |
| `emergency` | Emergency | 🚨 | `#FEE2E2` | 14.61 | 14.61 | 7.0 | emergency sheet |
| `hurt` | I'm hurt | 🤕 | `#FEE2E2` | 14.61 | 14.61 | 7.0 | emergency sheet |
| `stomachache` | Tummy hurts | 🤢 | `#FEE2E2` | 14.61 | 14.61 | 7.0 | emergency sheet |
| `dizzy` | Dizzy | 😵 | `#FEE2E2` | 14.61 | 14.61 | 7.0 | emergency sheet |
| `unsafe` | Not safe | ⚠️ | `#FEF3C7` | 16.03 | 16.03 | 7.0 | emergency sheet |
| `get_adult` | Get adult | 🙋 | `#FEF3C7` | 16.03 | 16.03 | 7.0 | emergency sheet |
| `math_plus` | Plus | ➕ | `#DBEAFE` | 14.63 | 14.63 | 7.0 | board |
| `math_minus` | Minus | ➖ | `#DBEAFE` | 14.63 | 14.63 | 7.0 | board |
| `math_times` | Times | ✖️ | `#DBEAFE` | 14.63 | 14.63 | 7.0 | board |
| `math_divide` | Divide | ➗ | `#DBEAFE` | 14.63 | 14.63 | 7.0 | board |
| `math_equals` | Equals | 🟰 | `#DBEAFE` | 14.63 | 14.63 | **13** | board |
| `math_numbers` | Numbers | 🔢 | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `math_count` | Count | 🧮 | `#E0E7FF` | 14.49 | 14.49 | **9** | board |
| `math_shapes` | Shapes | 📐 | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `math_measure` | Measure | 📏 | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `math_more` | More | ⬆️ | `#DCFCE7` | 16.26 | 16.26 | 7.0 | board |
| `math_less` | Less | ⬇️ | `#DCFCE7` | 16.26 | 16.26 | 7.0 | board |
| `math_answer` | My answer | 📝 | `#FEF9C3` | 16.62 | 16.62 | 7.0 | board |
| `num_0` | 0 | 0️⃣ | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `num_1` | 1 | 1️⃣ | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `num_2` | 2 | 2️⃣ | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `num_3` | 3 | 3️⃣ | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `num_4` | 4 | 4️⃣ | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `num_5` | 5 | 5️⃣ | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `num_6` | 6 | 6️⃣ | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `num_7` | 7 | 7️⃣ | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `num_8` | 8 | 8️⃣ | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `num_9` | 9 | 9️⃣ | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `num_10` | 10 | 🔟 | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `comm_hello` | Hello | 👋 | `#FCE7F3` | 15.19 | 15.19 | 7.0 | board |
| `comm_sorry` | Sorry | 😔 | `#FCE7F3` | 15.19 | 15.19 | 7.0 | board |
| `comm_excuse` | Excuse me | 🙇 | `#FCE7F3` | 15.19 | 15.19 | 7.0 | board |
| `comm_goodjob` | Good job | 👏 | `#FCE7F3` | 15.19 | 15.19 | 7.0 | board |
| `comm_myturn` | My turn | 👉 | `#EDE9FE` | 15.04 | 15.04 | 7.0 | board |
| `comm_yourturn` | Your turn | 👈 | `#EDE9FE` | 15.04 | 15.04 | 7.0 | board |
| `comm_talk` | Talk to me | 💬 | `#EDE9FE` | 15.04 | 15.04 | 7.0 | board |
| `comm_listen` | Listen | 👂 | `#EDE9FE` | 15.04 | 15.04 | 7.0 | board |
| `comm_louder` | Louder | 🔊 | `#E0F2FE` | 15.56 | 15.56 | 7.0 | board |
| `comm_slower` | Slow down | 🐢 | `#E0F2FE` | 15.56 | 15.56 | 7.0 | board |
| `cold` | I'm cold | 🥶 | `#E6F1FB` | 15.59 | 15.59 | **9** | requests sheet |
| `hot` | Too hot | 🥵 | `#FCEBEB` | 15.49 | 15.49 | **9** | requests sheet |
| `too_loud` | Too loud | 🔇 | `#EEEDFE` | 15.46 | 15.46 | 7.0 | requests sheet |
| `pencil` | Need pencil | ✏️ | `#FAEEDA` | 15.56 | 15.56 | 7.0 | requests sheet |
| `tissue` | Tissue | 🤧 | `#E1F5EE` | 15.72 | 15.72 | 7.0 | requests sheet |
| `need_break` | Need a break | ⏸️ | `#F1EFE8` | 15.52 | 15.52 | 7.0 | requests sheet |
| `go_outside` | Go outside | 🌳 | `#E1F5EE` | 15.72 | 15.72 | 7.0 | requests sheet |
| `fix_chair` | Fix my seat | 🪑 | `#F1EFE8` | 15.52 | 15.52 | **10** | requests sheet |
| `excited` | Excited | 🤩 | `#FAEEDA` | 15.56 | 15.56 | 8.0 | board |
| `tired` | Tired | 😴 | `#E6F1FB` | 15.59 | 15.59 | 7.0 | board |
| `bored` | Bored | 😑 | `#EEEDFE` | 15.46 | 15.46 | 7.0 | board |
| `worried` | Worried | 😟 | `#FCEBEB` | 15.49 | 15.49 | 7.0 | board |
| `frustrated` | Frustrated | 😤 | `#FCEBEB` | 15.49 | 15.49 | 7.0 | board |
| `calm` | Calm | 😌 | `#E1F5EE` | 15.72 | 15.72 | 7.0 | board |
| `proud` | Proud | 🏆 | `#FAEEDA` | 15.56 | 15.56 | 7.0 | board |
| `embarrassed` | Embarrassed | 😳 | `#EEEDFE` | 15.46 | 15.46 | 7.0 | board |
| `not_understand` | Don't get it | 🤔 | `#E6F1FB` | 15.59 | 15.59 | 7.0 | board |
| `more_time` | More time | ⏰ | `#FAEEDA` | 15.56 | 15.56 | 7.0 | board |
| `write` | Write | ✍️ | `#E1F5EE` | 15.72 | 15.72 | 7.0 | board |
| `read` | Read | 📚 | `#F1EFE8` | 15.52 | 15.52 | 7.0 | board |
| `group_work` | Group work | 👥 | `#EEEDFE` | 15.46 | 15.46 | 7.0 | board |
| `worksheet` | Worksheet | 📄 | `#FAEEDA` | 15.56 | 15.56 | 7.0 | board |
| `computer` | Computer | 💻 | `#E6F1FB` | 15.59 | 15.59 | 7.0 | board |
| `show_me` | Show me | 👁️ | `#FAEEDA` | 15.56 | 15.56 | 7.0 | board |
| `notebook` | Notebook | 📓 | `#E1F5EE` | 15.72 | 15.72 | 7.0 | board |
| `sit_down` | Sit down | 🪑 | `#F1EFE8` | 15.52 | 15.52 | **10** | board |
| `line_up` | Line up | 🚶 | `#E1F5EE` | 15.72 | 15.72 | 7.0 | board |
| `activity` | Activity | 🎯 | `#EEEDFE` | 15.46 | 15.46 | 7.0 | board |
| `more_a` | More | 🔼 | `#E1F5EE` | 15.72 | 15.72 | 7.0 | board |
| `give_me` | Give me | 🤲 | `#FAEEDA` | 15.56 | 15.56 | 8.0 | board |
| `come_here` | Come here | 🫵 | `#EEEDFE` | 15.46 | 15.46 | **13** | board |
| `open_it` | Open | 🔓 | `#E1F5EE` | 15.72 | 15.72 | 7.0 | board |
| `finished` | Finished | 🏁 | `#E1F5EE` | 15.72 | 15.72 | 7.0 | board |
| `go_a` | Go | 🚶 | `#FAEEDA` | 15.56 | 15.56 | 7.0 | board |
| `try_it` | Try | 💪 | `#EEEDFE` | 15.46 | 15.46 | 7.0 | board |
| `again` | Again | 🔄 | `#E6F1FB` | 15.59 | 15.59 | 7.0 | board |
| `headache` | Headache | 🤯 | `#FEE2E2` | 14.61 | 14.61 | 8.0 | emergency sheet |
| `cant_breathe` | Can't breathe | 😮‍💨 | `#FEE2E2` | 14.61 | 14.61 | **12** | emergency sheet |
| `bleeding` | Bleeding | 🩸 | `#FEE2E2` | 14.61 | 14.61 | **10** | emergency sheet |
| `very_scared` | Very scared | 😱 | `#FEE2E2` | 14.61 | 14.61 | 7.0 | emergency sheet |
| `being_bullied` | Being bullied | 😢 | `#FEF3C7` | 16.03 | 16.03 | 7.0 | emergency sheet |
| `fell_down` | I fell | 🤸 | `#FEE2E2` | 14.61 | 14.61 | 7.0 | emergency sheet |
| `fever` | Fever | 🌡️ | `#FEE2E2` | 14.61 | 14.61 | 7.0 | emergency sheet |
| `math_time` | Time | 🕐 | `#DBEAFE` | 14.63 | 14.63 | 7.0 | board |
| `math_money` | Money | 💵 | `#DBEAFE` | 14.63 | 14.63 | 7.0 | board |
| `math_pattern` | Pattern | 🔷 | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `math_bigger` | Bigger | 🔼 | `#DCFCE7` | 16.26 | 16.26 | 7.0 | board |
| `math_smaller` | Smaller | 🔽 | `#DCFCE7` | 16.26 | 16.26 | 7.0 | board |
| `math_hundred` | Hundred | 💯 | `#E0E7FF` | 14.49 | 14.49 | 7.0 | board |
| `comm_goodbye` | Goodbye | 🤚 | `#FCE7F3` | 15.19 | 15.19 | 7.0 | board |
| `comm_good_morning` | Good morning | ☀️ | `#FCE7F3` | 15.19 | 15.19 | 7.0 | board |
| `comm_i_want` | I want | 🙋 | `#EDE9FE` | 15.04 | 15.04 | 7.0 | board |
| `comm_i_like` | I like | ❤️ | `#FCE7F3` | 15.19 | 15.19 | 7.0 | board |
| `comm_i_dont_like` | I don't like | 💔 | `#FCE7F3` | 15.19 | 15.19 | 7.0 | board |
| `comm_friend` | Friend | 🤝 | `#EDE9FE` | 15.04 | 15.04 | 7.0 | board |
| `comm_agree` | I agree | 👍 | `#E0F2FE` | 15.56 | 15.56 | 7.0 | board |
| `comm_disagree` | I disagree | 👎 | `#E0F2FE` | 15.56 | 15.56 | 7.0 | board |
| `people_me` | Me | 🙍 | `#FFF7ED` | 16.81 | 16.81 | 7.0 | board |
| `people_mom` | Mom | 👩 | `#FFF7ED` | 16.81 | 16.81 | 7.0 | board |
| `people_dad` | Dad | 👨 | `#FFF7ED` | 16.81 | 16.81 | 7.0 | board |
| `people_teacher` | Teacher | 👩‍🏫 | `#FFF7ED` | 16.81 | 16.81 | 7.1 | board |
| `people_friend` | Friend | 🧑 | `#FFF7ED` | 16.81 | 16.81 | 8.0 | board |
| `people_nurse` | Nurse | 🩺 | `#FFEDD5` | 15.58 | 15.58 | **10** | board |
| `people_classmate` | Classmate | 👫 | `#FFF7ED` | 16.81 | 16.81 | 7.0 | board |
| `people_principal` | Principal | 💼 | `#FFEDD5` | 15.58 | 15.58 | 7.0 | board |
| `people_aide` | Aide | 🤗 | `#FFEDD5` | 15.58 | 15.58 | 7.0 | board |
| `flag_ph` | Philippines | flag image (flagcdn.com) | `#EFF6FF` | 16.40 | 16.40 | network | board |
| `flag_us` | USA | flag image (flagcdn.com) | `#EFF6FF` | 16.40 | 16.40 | network | board |
| `flag_jp` | Japan | flag image (flagcdn.com) | `#FFF1F2` | 16.25 | 16.25 | network | board |
| `flag_kr` | Korea | flag image (flagcdn.com) | `#EFF6FF` | 16.40 | 16.40 | network | board |
| `flag_cn` | China | flag image (flagcdn.com) | `#FFF1F2` | 16.25 | 16.25 | network | board |
| `flag_gb` | UK | flag image (flagcdn.com) | `#EFF6FF` | 16.40 | 16.40 | network | board |
| `flag_au` | Australia | flag image (flagcdn.com) | `#ECFDF5` | 16.95 | 16.95 | network | board |
| `flag_ca` | Canada | flag image (flagcdn.com) | `#FFF1F2` | 16.25 | 16.25 | network | board |
| `flag_fr` | France | flag image (flagcdn.com) | `#EFF6FF` | 16.40 | 16.40 | network | board |
| `flag_de` | Germany | flag image (flagcdn.com) | `#FFFBEB` | 17.22 | 17.22 | network | board |
| `flag_br` | Brazil | flag image (flagcdn.com) | `#ECFDF5` | 16.95 | 16.95 | network | board |
| `flag_in` | India | flag image (flagcdn.com) | `#FFF7ED` | 16.81 | 16.81 | network | board |
| `flag_mx` | Mexico | flag image (flagcdn.com) | `#ECFDF5` | 16.95 | 16.95 | network | board |
| `flag_sg` | Singapore | flag image (flagcdn.com) | `#FFF1F2` | 16.25 | 16.25 | network | board |
| `flag_th` | Thailand | flag image (flagcdn.com) | `#EFF6FF` | 16.40 | 16.40 | network | board |
| `flag_id` | Indonesia | flag image (flagcdn.com) | `#FFF1F2` | 16.25 | 16.25 | network | board |
| `flag_vn` | Vietnam | flag image (flagcdn.com) | `#FFF1F2` | 16.25 | 16.25 | network | board |
| `flag_my` | Malaysia | flag image (flagcdn.com) | `#EFF6FF` | 16.40 | 16.40 | network | board |
| `flag_es` | Spain | flag image (flagcdn.com) | `#FFF7ED` | 16.81 | 16.81 | network | board |
| `flag_it` | Italy | flag image (flagcdn.com) | `#ECFDF5` | 16.95 | 16.95 | network | board |
| `flag_ru` | Russia | flag image (flagcdn.com) | `#EFF6FF` | 16.40 | 16.40 | network | board |
| `flag_za` | S. Africa | flag image (flagcdn.com) | `#ECFDF5` | 16.95 | 16.95 | network | board |
| `flag_ng` | Nigeria | flag image (flagcdn.com) | `#ECFDF5` | 16.95 | 16.95 | network | board |
| `flag_eg` | Egypt | flag image (flagcdn.com) | `#FFF7ED` | 16.81 | 16.81 | network | board |
| `places_classroom` | Classroom | 🏫 | `#ECFDF5` | 16.95 | 16.95 | 7.0 | board |
| `places_library` | Library | 📚 | `#DCFCE7` | 16.26 | 16.26 | 7.0 | board |
| `places_cafeteria` | Cafeteria | 🍽️ | `#ECFDF5` | 16.95 | 16.95 | 7.0 | board |
| `places_gym` | Gym | 🏃 | `#DCFCE7` | 16.26 | 16.26 | 7.0 | board |
| `places_playground` | Playground | 🛝 | `#ECFDF5` | 16.95 | 16.95 | **13** | board |
| `places_office` | Office | 🏢 | `#DCFCE7` | 16.26 | 16.26 | 7.0 | board |
| `places_bathroom` | Bathroom | 🚻 | `#ECFDF5` | 16.95 | 16.95 | 7.0 | board |
| `places_home` | Home | 🏠 | `#DCFCE7` | 16.26 | 16.26 | 7.0 | board |
| `places_hallway` | Hallway | 🚪 | `#ECFDF5` | 16.95 | 16.95 | 7.0 | board |
