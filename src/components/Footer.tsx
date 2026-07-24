import { profile } from "@/content/site";

export default function Footer() {
  return (
    <footer className="border-t border-border py-8 text-center">
      <p className="font-mono text-xs text-text-faint tracking-tight">
        {profile.name} · {new Date().getFullYear()} · React, TypeScript, Tailwind
      </p>
    </footer>
  );
}
