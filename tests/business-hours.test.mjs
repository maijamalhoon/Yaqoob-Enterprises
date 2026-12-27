import test from "node:test";
import assert from "node:assert/strict";
import { formatBusinessHours, formatGroupedHours, getCurrentBusinessStatus, getOpeningHoursSpecification } from "../lib/business-hours.ts";
import { SHOP_DIRECTIONS_URL, SHOP_LOCATION } from "../lib/business-links.ts";

const allDay = [{ opens_at: "00:00", closes_at: "00:00", closes_next_day: true }];
const week = Array.from({ length: 7 }, (_, weekday) => ({
  id: String(weekday), weekday, label: String(weekday), display_order: weekday,
  opens_at: "00:00", closes_at: "00:00", periods: allDay, is_closed: false,
}));

test("daily shop hours use Karachi time, including Friday and weekend boundaries", () => {
  const period = { opens_at: "10:00", closes_at: "23:00", closes_next_day: false };
  const daily = week.map(day => ({ ...day, opens_at: "10:00:00", closes_at: "23:00:00", periods: [period] }));
  for (const { weekday } of daily) {
    const date = `2026-12-${String(6 + weekday).padStart(2, "0")}`;
    const statusAt = time => getCurrentBusinessStatus(daily, new Date(`${date}T${time}:00+05:00`));
    assert.equal(statusAt("00:00"), "Opens today at 10:00 AM");
    assert.equal(statusAt("09:59"), "Opens today at 10:00 AM");
    assert.equal(statusAt("10:00"), "Open now · until 11:00 PM");
    assert.equal(statusAt("13:30"), "Open now · until 11:00 PM");
    assert.equal(statusAt("22:59"), "Open now · until 11:00 PM");
    assert.equal(statusAt("23:00"), "Opens tomorrow at 10:00 AM");
  }
  assert.deepEqual(formatGroupedHours(daily), [{ label: "Every day", time: "10:00 AM–11:00 PM" }]);
  const schema = getOpeningHoursSpecification(daily);
  assert.equal(schema.length, 7);
  assert.ok(schema.every(item => item.opens === "10:00" && item.closes === "23:00"));
});

test("24-hour week stays open at midnight, Friday breaks and Sunday boundaries", () => {
  for (let day = 0; day < 7; day++) {
    for (const time of ["00:00", "08:59", "13:30", "23:59"]) {
      const date = new Date(`2026-12-${String(6 + day).padStart(2, "0")}T${time}:00+05:00`);
      assert.equal(getCurrentBusinessStatus(week, date), "Open now · 24 hours");
    }
  }
  assert.equal(formatBusinessHours(week[0]), "Open 24 hours");
  assert.deepEqual(formatGroupedHours(week), [{ label: "Every day", time: "Open 24 hours" }]);
});

test("24-hour schema uses Google's all-day notation, not its closed-day notation", () => {
  const schema = getOpeningHoursSpecification(week);
  assert.equal(schema.length, 7);
  assert.equal(new Set(schema.map(item => item.dayOfWeek)).size, 7);
  assert.ok(schema.every(item => item.opens === "00:00" && item.closes === "23:59"));
});

test("explicit closure remains authoritative over yesterday's all-day schedule", () => {
  const closedSunday = week.map(day => day.weekday === 0 ? { ...day, is_closed: true } : day);
  assert.equal(formatBusinessHours(closedSunday[0]), "Closed");
  assert.equal(getOpeningHoursSpecification(closedSunday).length, 6);
  assert.equal(getCurrentBusinessStatus(closedSunday, new Date("2026-12-06T00:00:00+05:00")), "Opens tomorrow at 12:00 AM");
});

test("unknown hours do not invent an opening schedule", () => {
  assert.equal(getCurrentBusinessStatus([]), "Hours available on WhatsApp");
  assert.deepEqual(formatGroupedHours([]), []);
  assert.deepEqual(getOpeningHoursSpecification([]), []);
});

test("split periods and previous-day overnight closing keep their existing behaviour", () => {
  const split = [{ ...week[5], opens_at: "09:00", closes_at: "23:00", periods: [
    { opens_at: "09:00", closes_at: "13:00" }, { opens_at: "14:30", closes_at: "23:00" },
  ] }];
  assert.equal(getCurrentBusinessStatus(split, new Date("2026-12-11T13:30:00+05:00")), "Break now · reopens 2:30 PM");
  assert.equal(formatBusinessHours(split[0]), "9:00 AM–1:00 PM & 2:30 PM–11:00 PM");
  const overnight = [{ ...week[6], periods: [{ opens_at: "19:00", closes_at: "02:00", closes_next_day: true }] }];
  assert.equal(getCurrentBusinessStatus(overnight, new Date("2026-12-06T01:00:00+05:00")), "Open now · until 2:00 AM");
});

test("directions target the verified Google place without a fixed origin", () => {
  const url = new URL(SHOP_DIRECTIONS_URL);
  assert.equal(url.hostname, "www.google.com");
  assert.equal(url.pathname, "/maps/dir/");
  assert.equal(url.searchParams.get("destination_place_id"), SHOP_LOCATION.placeId);
  assert.equal(url.searchParams.get("destination"), "24.8384912,67.0733328");
  assert.equal(url.searchParams.has("origin"), false);
  assert.equal(SHOP_LOCATION.postalCode, "75300");
});
