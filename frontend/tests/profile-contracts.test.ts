import { expect, it } from "vitest";
import type { ProfilePoint, ProfileRoute } from "../models/profile/contracts";
import { layout } from "../models/aroma/layout";
import {
  profileFixtures as fixtures,
  profileTree,
} from "../stories/profileFixtures";

it("keeps observations optional and route permissions separate", () => {
  const point: ProfilePoint = {
    number: 1,
    id: "0",
    level: 4,
    angle: 0,
    radius: 80,
    x: 0,
    y: 55,
    z: -80,
  };
  const review: ProfileRoute = { mode: "review", onFilter: () => {} };
  expect(point.recorded).toBeUndefined();
  expect(review.onCurrent).toBeUndefined();
  expect(fixtures.session.groups[0].number).toBeUndefined();
  expect(fixtures.sparse.groups.map((g) => g.number)).toEqual([1, 3, 20]);
  expect(fixtures.many.groups).toHaveLength(20);
  expect(fixtures.unavailable.tree).toBeNull();
});
it("pins the study to its six real sets of outer leaves", () => {
  const { outer } = layout(profileTree);
  const ids = new Set(outer.map((n) => n.id));
  expect(outer).toHaveLength(120);
  expect(
    fixtures.spring.groups.map(
      (g) => g.picks.filter((id) => ids.has(id)).length,
    ),
  ).toEqual([6, 8, 8, 8, 7, 5]);
  expect(fixtures.inner.groups[0].picks.some((id) => ids.has(id))).toBe(false);
  expect(fixtures.empty.groups).toEqual([]);
});
it("matches AromaIntensity and SessionStrength for the historical identities", () => {
  const scores = (fixture: typeof fixtures.rated) =>
    fixture.groups.map((g) =>
      Object.fromEntries(
        g.picks.map((id) => [
          profileTree
            .leaves()
            .find((a) => a.id === id)!
            .label("en"),
          g.intensities?.[id],
        ]),
      ),
    );
  expect(scores(fixtures.rated)).toStrictEqual([
    { Lemon: 4, Rose: 3 },
    { Lemon: 2, Jasmine: 5, "Light honey": undefined },
  ]);
  expect(scores(fixtures.session)[0].Lemon).toBe(3);
  const levels = fixtures.levels.groups[0];
  expect(levels.picks.map((id) => levels.intensities?.[id])).toEqual([
    1,
    2,
    3,
    4,
    5,
    undefined,
  ]);
});
