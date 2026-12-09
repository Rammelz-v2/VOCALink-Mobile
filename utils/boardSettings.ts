/**
 * "Large board" preference (Profile → Large board), saved on the device.
 *
 * A tiny store instead of a React context, so no provider has to be added to
 * the app root. `null` means the user hasn't chosen yet and the device default
 * applies (see hooks/useBoardLayout.ts).
 */
import { useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "vocalink-large-board";

let largeBoard: boolean | null = null;
let loadStarted = false;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach(l => l());

function load() {
  if (loadStarted) return;
  loadStarted = true;
  AsyncStorage.getItem(STORAGE_KEY)
    .then(v => {
      if (v === "on" || v === "off") { largeBoard = v === "on"; emit(); }
    })
    .catch(() => { /* keep the device default */ });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

const getSnapshot = () => largeBoard;

/** The saved choice, or null if the user hasn't chosen (device default applies). */
export function useLargeBoardSetting(): boolean | null {
  load();
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function setLargeBoard(on: boolean) {
  largeBoard = on;
  emit();
  AsyncStorage.setItem(STORAGE_KEY, on ? "on" : "off").catch(() => {});
}
