import * as THREE from 'three'

/**
 * The camera's flight path through the scene. Scroll progress (0..1) maps
 * directly onto this curve, so every section of the page sits at a known
 * point in space. Edit the points, and the whole page re-choreographs.
 */
export const FLIGHT = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 0, 9),
    new THREE.Vector3(1.3, 0.7, -3),
    new THREE.Vector3(-2.2, -0.5, -17),
    new THREE.Vector3(2.6, 1.3, -33),
    new THREE.Vector3(-1.6, 0.2, -51),
    new THREE.Vector3(0.9, -1.1, -71),
    new THREE.Vector3(-0.4, 0.6, -94),
    new THREE.Vector3(0, 0, -118),
  ],
  false,
  'catmullrom',
  0.4,
)

/** Where the camera is at a given scroll progress. */
export const pointAt = (t: number, out = new THREE.Vector3()) =>
  FLIGHT.getPointAt(THREE.MathUtils.clamp(t, 0, 1), out)

/** What it is looking at — a little further down the same curve. */
export const lookAt = (t: number, out = new THREE.Vector3()) =>
  FLIGHT.getPointAt(THREE.MathUtils.clamp(t + 0.035, 0, 1), out)
