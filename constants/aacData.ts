// Maps icon IDs that trigger a request directly (instead of adding to the message) to their request type
export const REQUEST_TYPE_BY_ICON_ID: Record<string, string> = {
  // Emergencies
  medicine:      "medication",
  toilet:        "bathroom",
  emergency:     "emergency",
  hurt:          "emergency",
  stomachache:   "emergency",
  dizzy:         "emergency",
  unsafe:        "emergency",
  get_adult:     "assistance",
  headache:      "emergency",
  cant_breathe:  "emergency",
  bleeding:      "emergency",
  very_scared:   "emergency",
  being_bullied: "emergency",
  fell_down:     "emergency",
  fever:         "emergency",
  // Everyday classroom requests
  help:          "help",
  water:         "water",
  food:          "food",
  pencil:        "pencil",
  tissue:        "tissue",
  need_break:    "break",
  rest:          "rest",
  cold:          "cold",
  hot:           "hot",
  too_loud:      "too_loud",
  fix_chair:     "chair",
  go_outside:    "outside",
  bag:           "bag",
};

// Human-readable suffix appended to "[StudentName] + phrase" when sending a request
export const REQUEST_PHRASE: Record<string, string> = {
  help:          "needs help ✋",
  water:         "wants water 💧",
  food:          "wants food 🍎",
  toilet:        "needs to use the bathroom 🚻",
  pencil:        "needs a pencil ✏️",
  tissue:        "needs a tissue 🤧",
  need_break:    "wants to take a break ⏸️",
  rest:          "needs to rest 😴",
  cold:          "is feeling cold 🥶",
  hot:           "is feeling too hot 🥵",
  too_loud:      "says it's too loud 🔇",
  fix_chair:     "needs to fix their seat 🪑",
  go_outside:    "wants to go outside 🌳",
  bag:           "needs their bag 🎒",
  medicine:      "needs medicine 💊",
  emergency:     "has an emergency 🚨",
  hurt:          "is hurt 🤕",
  stomachache:   "has a stomachache 🤢",
  dizzy:         "is feeling dizzy 😵",
  unsafe:        "doesn't feel safe ⚠️",
  get_adult:     "needs an adult 🙋",
  headache:      "has a headache 🤯",
  cant_breathe:  "can't breathe 😮‍💨",
  bleeding:      "is bleeding 🩸",
  very_scared:   "is very scared 😱",
  being_bullied: "is being bullied 😢",
  fell_down:     "fell down 🤸",
  fever:         "has a fever 🌡️",
};

export const REQUESTS_ICON_IDS = new Set([
  "help", "water", "food", "toilet", "pencil", "tissue",
  "need_break", "rest", "cold", "hot", "too_loud", "fix_chair", "go_outside", "bag",
]);

export const EMERGENCY_ICON_IDS = new Set(
  Object.keys(REQUEST_TYPE_BY_ICON_ID).filter(id => !REQUESTS_ICON_IDS.has(id))
);
