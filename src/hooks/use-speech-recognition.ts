import { useCallback, useEffect, useRef, useState } from "react";

type SR = any;
declare global { interface Window { SpeechRecognition?: SR; webkitSpeechRecognition?: SR } }

export function useSpeechRecognition() {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const recRef = useRef<any>(null);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    setSupported(true);
    const r = new SR();
    r.continuous = true;
    r.interimResults = true;
    r.lang = "en-US";
    r.onresult = (e: any) => {
      let finalChunk = "";
      let interimChunk = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalChunk += t + " ";
        else interimChunk += t;
      }
      if (finalChunk) setTranscript((p) => (p + " " + finalChunk).trim());
      setInterim(interimChunk);
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recRef.current = r;
    return () => { try { r.stop(); } catch {} };
  }, []);

  const start = useCallback(() => {
    if (!recRef.current) return;
    setInterim("");
    try { recRef.current.start(); setListening(true); } catch {}
  }, []);
  const stop = useCallback(() => {
    if (!recRef.current) return;
    try { recRef.current.stop(); } catch {}
    setListening(false);
  }, []);
  const reset = useCallback(() => { setTranscript(""); setInterim(""); }, []);

  return { supported, listening, transcript, interim, start, stop, reset, setTranscript };
}
