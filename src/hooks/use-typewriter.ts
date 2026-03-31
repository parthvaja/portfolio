import { useEffect, useState, useCallback } from "react";

const phrases = [
  "Software Engineer · ML Builder",
  "Production Systems + Agentic AI",
  "LangChain · HuggingFace · .NET/C#",
  "Building real things that scale",
  "5M+ files · $200K saved · 4.0 GPA",
];

export function useTypewriter(speed = 80, deleteSpeed = 40, pause = 2000) {
  const [text, setText] = useState("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const tick = useCallback(() => {
    const current = phrases[phraseIndex];
    if (!isDeleting) {
      setText(current.slice(0, text.length + 1));
      if (text.length + 1 === current.length) {
        setTimeout(() => setIsDeleting(true), pause);
        return;
      }
    } else {
      setText(current.slice(0, text.length - 1));
      if (text.length - 1 === 0) {
        setIsDeleting(false);
        setPhraseIndex((i) => (i + 1) % phrases.length);
        return;
      }
    }
  }, [text, phraseIndex, isDeleting, pause]);

  useEffect(() => {
    const timer = setTimeout(tick, isDeleting ? deleteSpeed : speed);
    return () => clearTimeout(timer);
  }, [tick, isDeleting, deleteSpeed, speed]);

  return text;
}
