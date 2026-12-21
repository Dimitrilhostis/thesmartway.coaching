"use client";

export default function BackButton({ href }: { href: string }) {
  return (
    <button
      onClick={() => { window.location.href = href; }}
      style={{ position: "fixed", top: 12, right: 12, zIndex: 10000 }}
      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-[#111713]/90 text-cream border border-[#28332B] hover:bg-[#202A22] shadow-md transition-all"
    >
      ← Retour
    </button>
  );
}