import { test } from "node:test";
import assert from "node:assert/strict";
import { measureFace, compareScans } from "../src/lib/face-analysis/geometry.ts";
import { recommendations } from "../src/lib/face-analysis/recommendations.ts";

function portrait(width = 800, height = 600, roll = 0) {
  const points = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }));
  const set = (i, x, y) => {
    points[i] = {
      x: 0.5 + (x * Math.cos(roll) - y * Math.sin(roll)) / width,
      y: 0.5 + (x * Math.sin(roll) + y * Math.cos(roll)) / height,
    };
  };
  const pair = (l, r, x, y) => { set(l, -x, y); set(r, x, y); };
  pair(33, 263, 60, 0);
  pair(133, 362, 20, 0);
  pair(234, 454, 100, 20);
  pair(54, 284, 89, -70);
  pair(172, 397, 78, 90);
  set(10, 0, -100);
  set(152, 0, 140);
  const pose = Array(16).fill(0);
  pose[10] = 1;
  return { width, height, points, pose };
}

test("ratios are invariant to framing and modest roll", () => {
  for (const input of [portrait(), portrait(480, 900, 0.22), portrait(1400, 440, -0.15)]) {
    const { face_shape, measurements: m } = measureFace(input);
    assert.equal(face_shape, "Oval");
    for (const [value, expected] of [[m.heightRatio, 1.2], [m.jawRatio, 0.78],
      [m.templeRatio, 0.89], [m.eyeRatio, 1], [m.mirrorOffset, 0]]) {
      assert.ok(Math.abs(value - expected) < 1e-8);
    }
  }
});

test("unusable inputs produce no profile", () => {
  for (const change of [
    d => d.points.pop(),
    d => { d.points[54].x = NaN; },
    d => { d.points[152].y = 1; },
    d => { d.pose[10] = 0.8; },
    d => { d.points[1].x = 0.56; },
    d => { d.width = 200; },
  ]) {
    const input = portrait();
    change(input);
    assert.throws(() => measureFace(input));
  }
  assert.throws(() => measureFace(portrait(800, 600, 0.5)));
});

test("mirror offset responds to an actual displacement and uncertain outlines stay mixed", () => {
  const d = portrait();
  d.points[397].x += 6 / d.width;
  const result = measureFace(d);
  assert.equal(result.face_shape, "Mixed");
  assert.ok(Math.abs(result.measurements.mirrorOffset - 6 / 5 / 200) < 1e-8);
});

test("advice adapts to measured traits and works without the raw measurements", () => {
  const profile = measureFace(portrait());
  const tips = recommendations(profile);
  assert.deepEqual(tips, recommendations({ ...profile, measurements: undefined }));
  for (const [key, value, index] of [["face_shape", "Heart", 0], ["spacing", "wider", 1],
    ["length", "elongated", 1], ["jaw", "broad", 2]]) {
    assert.notEqual(tips[index].text, recommendations({ ...profile, [key]: value })[index].text);
  }
});

test("mirrored pair is order-independent and avoids unstable labels", () => {
  const a = portrait(), b = portrait();
  b.points[397].x += 6 / b.width;
  const result = compareScans(a, b);
  assert.deepEqual(result, compareScans(b, a));
  assert.equal(result.face_shape, "Mixed");
  assert.ok(Math.abs(result.measurements.jawRatio - 0.795) < 1e-8);
  b.points[397].x += 10 / b.width;
  assert.throws(() => compareScans(a, b), /varied/);
});

test("rejects open mouths and strong pose even if one scan passes", () => {
  const open = portrait(), tilted = portrait();
  open.points[14].y += 20 / open.height;
  tilted.pose[10] = Math.cos(18 * Math.PI / 180);
  assert.throws(() => compareScans(portrait(), open), /jaw/);
  assert.throws(() => compareScans(tilted, portrait()), /upright/);
});

test("every supported outline has a distinct illustrated haircut", () => {
  const hair = ["Oval","Round","Oblong","Square","Heart","Diamond","Mixed"].map(face_shape =>
    recommendations({ ...measureFace(portrait()), face_shape })[0].example);
  assert.equal(new Set(hair).size, 7);
  assert.ok(hair.every(Boolean));
});
