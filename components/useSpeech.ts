"use client";

// Speech-to-text with the browser's built-in recognizer (Chrome / Edge /
// Safari). Free and no API key, which is why I went with it. It also gives
// me timing, which is what pace (words per minute) is computed from.

import { useCallback, useEffect, useRef, useState } from "react";

type Alt = { transcript: string };
type Result = { isFinal: boolean; 0: Alt; length: number };
type RecEvent = { resultIndex: number; results: ArrayLike<Result> };
type Rec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: RecEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

function getRecognizer(): (new () => Rec) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type SpeechResult = { text: string; durationMs: number | null };

export function useSpeech(onDone: (r: SpeechResult) => void) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);

  const rec = useRef<Rec | null>(null);
  const finals = useRef<string[]>([]);
  const firstAt = useRef<number | null>(null);
  const lastAt = useRef<number | null>(null);
  const latestInterim = useRef("");
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    // Only knowable in the browser, so it has to be checked after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(!!getRecognizer());
    return () => rec.current?.abort();
  }, []);

  const start = useCallback(() => {
    const R = getRecognizer();
    if (!R || rec.current) return;
    setError(null);
    finals.current = [];
    latestInterim.current = "";
    firstAt.current = null;
    lastAt.current = null;

    const r = new R();
    r.lang = "en-US";
    r.continuous = true;
    r.interimResults = true;

    r.onresult = (e) => {
      const now = performance.now();
      // First words arrive a beat after you start talking; back-date a little
      // so short turns don't look artificially fast.
      if (firstAt.current == null) firstAt.current = now - 400;
      lastAt.current = now;
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finals.current.push(res[0].transcript.trim());
        else live += res[0].transcript;
      }
      latestInterim.current = live.trim();
      setInterim([...finals.current, latestInterim.current].filter(Boolean).join(" "));
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setError("Microphone blocked. Allow mic access in your browser, or just type.");
      } else if (e.error !== "no-speech" && e.error !== "aborted") {
        setError(`Speech recognition error: ${e.error}`);
      }
    };
    r.onend = () => {
      rec.current = null;
      setListening(false);
      const text = [...finals.current, latestInterim.current].filter(Boolean).join(" ").trim();
      setInterim("");
      const dur =
        firstAt.current != null && lastAt.current != null ? lastAt.current - firstAt.current : null;
      if (text) done.current({ text: capitalize(text), durationMs: dur });
    };

    rec.current = r;
    r.start();
    setListening(true);
  }, []);

  const stop = useCallback(() => rec.current?.stop(), []);

  return { supported, listening, interim, error, start, stop };
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Read the patient's reply out loud. A bit slower than default because the
// browser voices talk fast.
export function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = 0.92;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
