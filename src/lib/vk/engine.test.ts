import { describe, expect, it } from "vitest";
import { runAllTests } from "./scenarios";
import { seedState, STATUS } from "./engine";

describe("VerifiKelapa rules (laporan Tabel 5.3 & 5.4)", () => {
  for (const tc of runAllTests()) {
    it(`${tc.id} ${tc.name}`, () => expect(tc.actual).toBe(tc.expected));
  }
  it("contoh GK-2026-001 berstatus MENUNGGU PENGESAHAN", () => {
    expect(seedState().batches["GK-2026-001"]!.status).toBe(STATUS.WAITING);
  });
});
