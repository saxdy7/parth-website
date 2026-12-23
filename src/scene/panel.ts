import type { Texture, Vector4 } from "three";

/** Anything the opening can show. info: aspect, 1 = video, 1 = loaded, unused. */
export type Picture = { texture: Texture; info: Vector4 };
