// Turns a position between 0 and 1 into soft movements. Used by the 3D and by the pinned sections.

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** 0 before `from`, 1 after `to`. Starts and stops without a jolt. */
export const between = (value: number, from: number, to: number) => {
  const t = clamp01((value - from) / (to - from));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
