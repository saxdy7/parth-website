"use client";

import { Play } from "@phosphor-icons/react";
import { usePlayer } from "./Player";

export function ShowreelButton({ label }: { label: string }) {
  const { openShowreel } = usePlayer();
  return (
    <button type="button" onClick={openShowreel} className="button button-solid">
      <Play size={18} weight="fill" />
      {label}
    </button>
  );
}
