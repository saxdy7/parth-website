import { Euler, Quaternion, Vector3 } from "three";
import type { Formation } from "@/content";

// Where every screen sits in each formation. The camera is at 0,0,0 looking down -z.
// To add a formation: add its name in content/types.ts and a function here.

export type Slot = {
  index: number;
  count: number;
  /** Width divided by height. */
  aspect: number;
  /** Stable random number, 0 to 1. */
  seed: number;
  /** Position in a masonry of equal-width columns (width = 1). */
  column: number;
  columns: number;
  columnY: number;
  columnHeight: number;
  /** Position in two edit tracks of equal height (height = 1). */
  track: number;
  trackX: number;
  trackLength: number;
};

export type View = {
  /** Half the visible height and width at distance 1. */
  halfHeight: number;
  halfWidth: number;
  portrait: boolean;
  /** Idle clock in seconds, already scaled by the speed setting. */
  time: number;
  /** How far the section has scrolled past, 0 to 1. */
  progress: number;
};

export type Pose = { position: Vector3; rotation: Quaternion; width: number; bend: number };

const TAU = Math.PI * 2;
const euler = new Euler();
const wrap = (value: number, length: number) => ((((value + length / 2) % length) + length) % length) - length / 2;
const random = (seed: number, n: number) => {
  const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const wallRoll = new Quaternion().setFromEuler(new Euler(0, 0, -0.09));
const ringTilt = new Quaternion().setFromEuler(new Euler(0.2, 0, -0.08));
const helixTilt = new Quaternion().setFromEuler(new Euler(0.06, 0, -0.16));
const screensTurn = new Quaternion().setFromEuler(new Euler(0, -0.42, 0));
export const timelineTilt = new Quaternion().setFromEuler(new Euler(-0.62, 0, 0));
export const timelineCentre = new Vector3(0, 0.12, -10);
/** Extra height on phones, where the text below needs more room. */
export const timelineLift = 0.85;
export const timelinePlayheadX = -1.6;

type Place = (slot: Slot, view: View, pose: Pose) => void;

export const formations: Record<Formation, Place> = {
  /** A tall curved video wall around the camera, columns drifting in opposite directions. */
  wall(slot, view, pose) {
    const radius = 9;
    const width = view.portrait ? 2.1 : 2.5;
    const gap = 1.09;
    const angle = (slot.column - (slot.columns - 1) / 2) * ((width * gap) / radius);
    const direction = slot.column % 2 ? 1 : -1;
    const y = wrap(slot.columnY + direction * (view.time * 0.075 + view.progress * 0.9), slot.columnHeight) * width;
    pose.position.set(Math.sin(angle) * radius, y, -Math.cos(angle) * radius).applyQuaternion(wallRoll);
    pose.position.x += view.portrait ? 0 : 1.9;
    pose.position.z -= view.portrait ? 1.4 : 0.6;
    pose.rotation.setFromEuler(euler.set(0, -angle, 0)).premultiply(wallRoll);
    pose.width = width;
    pose.bend = 1 / radius;
  },

  /** Loose screens far away, kept to the left and right edges so text stays clear. */
  drift(slot, view, pose) {
    const z = -13 - random(slot.seed, 1) * 11;
    pose.position.set(
      (slot.index % 2 ? 1 : -1) * (0.98 + random(slot.seed, 2) * 0.3) * view.halfWidth * -z,
      (random(slot.seed, 3) - 0.5) * 2.4 * view.halfHeight * -z + Math.sin(view.time * 0.25 + slot.seed * TAU) * 0.35,
      z,
    );
    pose.rotation.setFromEuler(
      euler.set((random(slot.seed, 4) - 0.5) * 0.5, (random(slot.seed, 5) - 0.5) * 0.9, (random(slot.seed, 6) - 0.5) * 0.3),
    );
    pose.width = 2 * Math.sqrt(slot.aspect);
    pose.bend = 0;
  },

  /** A slow carousel with two tiers. */
  ring(slot, view, pose) {
    const radius = view.portrait ? 4.4 : 6.2;
    const pairs = Math.ceil(slot.count / 2);
    const tier = slot.index % 2;
    const angle = ((Math.floor(slot.index / 2) + tier * 0.5) / pairs) * TAU + view.time * 0.05 + view.progress * 0.9;
    const height = ((TAU * radius) / pairs) * 0.92;
    pose.position
      .set(Math.sin(angle) * radius, (tier ? -1 : 1) * height * 0.55, Math.cos(angle) * radius)
      .applyQuaternion(ringTilt);
    pose.position.z -= 14;
    pose.rotation.setFromEuler(euler.set(0, angle, 0)).premultiply(ringTilt);
    pose.width = Math.min(height * slot.aspect, height * 1.05);
    pose.bend = -1 / radius;
  },

  /** A spiral column of screens on the free side of the page. */
  helix(slot, view, pose) {
    const z = -12;
    const radius = 2.5;
    const angle = (slot.index / slot.count) * TAU * 3.4 + view.time * 0.12 + view.progress * 2.6;
    const span = view.halfHeight * -z * 2.5;
    const y = wrap((slot.index / slot.count) * span - view.progress * 2.2, span);
    pose.position.set(Math.sin(angle) * radius, y, Math.cos(angle) * radius).applyQuaternion(helixTilt);
    pose.position.x += view.portrait ? 0 : view.halfWidth * -z * 0.6;
    pose.position.z += z;
    pose.rotation.setFromEuler(euler.set(0, angle, 0)).premultiply(helixTilt);
    pose.width = 1.75 * Math.sqrt(slot.aspect);
    pose.bend = -1 / radius;
  },

  /** Clips laid out on two edit tracks, sliding under a playhead. */
  timeline(slot, view, pose) {
    const height = view.portrait ? 1.15 : 1.5;
    const x = wrap(slot.trackX - (view.time * 0.12 + view.progress * 4) / height, slot.trackLength) * height;
    pose.position.set(x, (slot.track ? -0.53 : 0.53) * height + 0.35, 0).applyQuaternion(timelineTilt).add(timelineCentre);
    if (view.portrait) pose.position.y += timelineLift;
    pose.rotation.copy(timelineTilt);
    pose.width = height * slot.aspect * 0.965;
    pose.bend = 0;
  },

  /** An angled wall of empty green screens. */
  screens(slot, view, pose) {
    const width = 2.3;
    const x = (slot.column - (slot.columns - 1) / 2) * width * 1.07;
    const y = wrap(slot.columnY + (slot.column % 2 ? 1 : -1) * view.time * 0.02, slot.columnHeight) * width;
    pose.position.set(x, y, 0).applyQuaternion(screensTurn);
    pose.position.x += view.portrait ? 0 : 4.2;
    pose.position.z -= 10.5;
    pose.rotation.copy(screensTurn);
    pose.width = width;
    pose.bend = 0;
  },
};

/** Works out the fixed part of every layout once, from the projects' proportions. */
export function createSlots(aspects: number[], count: number, columns: number): Slot[] {
  const gap = 0.09;
  const columnFill = new Array<number>(columns).fill(0);
  const trackFill = [0, 0];

  const slots = Array.from({ length: count }, (_, index): Slot => {
    const aspect = aspects[index % aspects.length];
    const column = columnFill.indexOf(Math.min(...columnFill));
    const columnY = columnFill[column] + 0.5 / aspect;
    columnFill[column] += 1 / aspect + gap;
    const track = trackFill[0] <= trackFill[1] ? 0 : 1;
    const trackX = trackFill[track] + aspect / 2;
    trackFill[track] += aspect;
    return {
      index, count, aspect, column, columns, columnY, track, trackX,
      seed: random(index + 1, 0),
      columnHeight: 0,
      trackLength: 0,
    };
  });
  for (const slot of slots) {
    slot.columnHeight = columnFill[slot.column];
    slot.trackLength = trackFill[slot.track];
  }
  return slots;
}
