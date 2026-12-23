"use client";

import { Check, LinkSimple, X } from "@phosphor-icons/react";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { projects, site } from "@/content";

type Clip = { title: string; note: string; video: string; poster: string; slug?: string };
type Player = { openProject: (slug: string) => void; openShowreel: () => void };

const PlayerContext = createContext<Player | null>(null);

export function usePlayer() {
  const player = useContext(PlayerContext);
  if (!player) throw new Error("usePlayer needs a PlayerProvider above it");
  return player;
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [clip, setClip] = useState<Clip | null>(null);
  const [copied, setCopied] = useState(false);
  const home = useRef("/");

  const open = useCallback((next: Clip) => {
    setClip(next);
    setCopied(false);
    if (!dialog.current?.open) home.current = window.location.pathname;
    dialog.current?.showModal();
    window.dispatchEvent(new Event("player:open"));
    if (next.slug) window.history.replaceState(window.history.state, "", `/work/${next.slug}`);
  }, []);

  const player = useMemo<Player>(
    () => ({
      openProject: (slug) => {
        const project = projects.find((item) => item.slug === slug);
        if (project) open({ ...project, note: `${project.client}, ${project.year}` });
      },
      openShowreel: () => open({ ...site.hero.showreel, note: site.name }),
    }),
    [open],
  );

  const onClose = () => {
    setClip(null);
    window.dispatchEvent(new Event("player:close"));
    if (window.location.pathname !== home.current) window.history.replaceState(window.history.state, "", home.current);
  };

  const copyLink = async () => {
    if (!clip?.slug) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/work/${clip.slug}`);
      setCopied(true);
    } catch {
      window.prompt("Copy this link:", `${window.location.origin}/work/${clip.slug}`);
    }
  };

  return (
    <PlayerContext value={player}>
      {children}
      <dialog
        ref={dialog}
        className="player max-h-dvh max-w-none p-4 text-text"
        aria-label={clip?.title ?? "Video player"}
        onClose={onClose}
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
      >
        {clip && (
          <div className="flex flex-col gap-4">
            <video
              key={clip.video}
              src={clip.video}
              poster={clip.poster}
              controls
              autoPlay
              playsInline
              className="max-h-[calc(100dvh-8.5rem)] max-w-[min(92vw,80rem)] rounded-card bg-surface"
            />
            <div className="flex items-start justify-between gap-6">
              <div>
                <h2 className="text-lg font-semibold">{clip.title}</h2>
                <p className="text-sm text-muted">{clip.note}</p>
              </div>
              <div className="flex gap-2">
                {clip.slug && (
                  <button type="button" onClick={copyLink} className="button button-line min-h-11 px-4 text-sm">
                    {copied ? <Check size={18} /> : <LinkSimple size={18} />}
                    {copied ? "Copied" : "Copy link"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => dialog.current?.close()}
                  className="button button-line min-h-11 w-11 px-0"
                  aria-label="Close player"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </PlayerContext>
  );
}
