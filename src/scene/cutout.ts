// The finished portrait on a transparent background, with the headphones on.
// The 3D makes it once from your photo; the page shows it in the footer and beside the raw one.

let address: string | null = null;
const listeners = new Set<() => void>();

export const cutout = {
  get: () => address,
  set(next: string) {
    address = next;
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
};
