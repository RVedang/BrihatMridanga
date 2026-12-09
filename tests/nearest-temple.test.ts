import assert from "node:assert/strict";
import test from "node:test";
import { nearestTemple } from "../src/lib/marathon";
import { plannedMarathonTemples } from "../src/lib/marathon-planned-temples";

test("finds the closest centre independently of directory order", () => {
  for (const temples of [plannedMarathonTemples, [...plannedMarathonTemples].reverse()]) {
    assert.equal(nearestTemple(temples, 19.076, 72.8777)?.name, "HKM Mumbai");
  }
});
test("invalid coordinates cannot override the nearest valid centre", () => {
  const invalid = { ...plannedMarathonTemples[0], lat: NaN };
  assert.equal(nearestTemple([invalid, ...plannedMarathonTemples], 19.076, 72.8777)?.name, "HKM Mumbai");
  assert.equal(nearestTemple([invalid], 19.076, 72.8777), undefined);
  assert.equal(nearestTemple(plannedMarathonTemples, 91, 0), undefined);
  assert.equal(nearestTemple([], 0, 0), undefined);
});
