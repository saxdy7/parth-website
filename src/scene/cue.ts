/** Puts a project's film on one of the big screens. Does nothing when the 3D is off. */
export function showFilm(shot: "index" | "side", slug: string) {
  window.dispatchEvent(new CustomEvent("scene:film", { detail: { shot, slug } }));
}
