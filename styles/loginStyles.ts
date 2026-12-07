import { Dimensions, StyleSheet } from "react-native";

const { width, height } = Dimensions.get("window");
const PHOTO_SIZE = (width - 48) / 2.2;

// Shared form input styles used across all 4 auth screens
export const authInputStyles = StyleSheet.create({
  label:      { fontSize: 13, fontWeight: "600", color: "#0F172A", marginBottom: 6, marginTop: 14 },
  input:      { backgroundColor: "#EEF2F8", borderWidth: 1.5, borderColor: "#E2E8F0", borderRadius: 9, padding: 12, paddingHorizontal: 14, fontSize: 14, color: "#0F172A", marginBottom: 4 },
  inputWrap:  { flexDirection: "row" as const, alignItems: "center" as const, backgroundColor: "#EEF2F8", borderWidth: 1.5, borderColor: "#E2E8F0", borderRadius: 9, marginBottom: 4 },
  inputInner: { flex: 1, padding: 12, paddingHorizontal: 14, fontSize: 14, color: "#0F172A" },
  eyeBtn:     { paddingHorizontal: 12, paddingVertical: 10 },
  button:     { padding: 13, borderRadius: 9, alignItems: "center" as const, shadowColor: "rgba(45,212,230,0.4)", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 1, shadowRadius: 20, elevation: 6 },
  buttonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  errorText:  { color: "#EF4444", fontSize: 12, marginBottom: 8 },
  backLink:   { color: "#1AADDC", fontSize: 14, fontWeight: "600" },
});

export const loginStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#070F1E",
  },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1 },

  /* ── Blue Panel ─────────────────────────── */
  bluePanel: {
    minHeight: height * 0.52,
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 32,
    overflow: "hidden",
  },
  photosContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  tealGlow: {
    position: "absolute",
    top: -height * 0.12,
    left: -width * 0.18,
    width: width * 0.75,
    height: height * 0.45,
    borderRadius: width * 0.5,
    backgroundColor: "rgba(45,212,230,0.15)",
  },

  /* Individual photo positions — all styles here, no inline CSS */
  photoTopLeft: {
    position: "absolute",
    width: PHOTO_SIZE,
    height: PHOTO_SIZE * 0.72,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.6)",
    top: 0,
    left: 0,
    transform: [{ rotate: "-6deg" }],
  },
  photoTopRight: {
    position: "absolute",
    width: PHOTO_SIZE,
    height: PHOTO_SIZE * 0.72,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.6)",
    top: 20,
    right: 0,
    transform: [{ rotate: "5deg" }],
  },
  photoBottomLeft: {
    position: "absolute",
    width: PHOTO_SIZE,
    height: PHOTO_SIZE * 0.72,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.6)",
    bottom: 0,
    left: 0,
    transform: [{ rotate: "-4deg" }],
  },
  photoBottomRight: {
    position: "absolute",
    width: PHOTO_SIZE,
    height: PHOTO_SIZE * 0.72,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.6)",
    bottom: 20,
    right: 0,
    transform: [{ rotate: "6deg" }],
  },

  /* Center branding */
  centerBrand: {
    alignItems: "center",
    paddingHorizontal: 32,
    zIndex: 10,
  },
  logoIconWrapper: {
    marginBottom: 10,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.5)",
  },
  logoOuter: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2.5,
    borderColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  logoMiddle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  logoDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
  },
  brandName: {
    fontSize: 34,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  brandTagline: {
    fontSize: 13,
    color: "rgba(255,255,255,0.9)",
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 260,
  },

  /* ── White Form Panel ───────────────────── */
  formPanel: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 28,
    paddingTop: 32,
    paddingBottom: 48,
    flex: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 8,
  },
  welcomeTitle: {
    fontSize: 30,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 28,
  },
  optionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    marginTop: 4,
  },
  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  checkboxOn: {
    backgroundColor: "#1AADDC",
    borderColor: "#1AADDC",
  },
  checkmark: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  rememberText: {
    fontSize: 13,
    color: "#64748B",
  },
  forgotText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1AADDC",
  },
  signupRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
  },
  signupText: {
    fontSize: 14,
    color: "#64748B",
  },
  signupLink: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1AADDC",
  },
});
