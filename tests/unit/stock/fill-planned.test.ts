import { describe, expect, it } from "vitest";
import { planFillFromPlanned, remainingPlanned, type FillRow } from "@/lib/stock/fill-planned";

const rows: FillRow[] = [
  { key: "a", name: "15L 뉴그린", days: { 3: [500, 0] } },
  { key: "b", name: "1.8L HD", days: {} },
  { key: "c", name: "계획 없는 품목", days: {} },
];
const planned = new Map<string, Record<number, number>>([
  ["a", { 2: 1000, 3: 1200, 4: 1300.4 }],
  ["b", { 3: 700, 9: 900 }],
]);

describe("계획대로 생산 · 채울 칸 고르기", () => {
  it("고른 날짜 범위에서 계획이 있고 실적이 비어 있는 칸만 채운다", () => {
    const p = planFillFromPlanned(rows, planned, 2, 4, 31);
    expect(p.cells).toEqual([
      { key: "a", name: "15L 뉴그린", day: 2, qty: 1000 },
      { key: "a", name: "15L 뉴그린", day: 4, qty: 1300 },
      { key: "b", name: "1.8L HD", day: 3, qty: 700 },
    ]);
    expect(p.totalQty).toBe(3000);
  });

  it("이미 실적이 적힌 칸은 건드리지 않고 따로 알려준다", () => {
    const p = planFillFromPlanned(rows, planned, 3, 3, 31);
    expect(p.skipped).toEqual([{ key: "a", name: "15L 뉴그린", day: 3, qty: 1200 }]);
    expect(p.cells.map((c) => c.key)).toEqual(["b"]);
  });

  it("아직 오지 않은 날은 채우지 않는다", () => {
    expect(planFillFromPlanned(rows, planned, 1, 31, 4).cells.some((c) => c.day === 9)).toBe(false);
    expect(planFillFromPlanned(rows, planned, 1, 31, 0).cells).toEqual([]);
  });

  it("시작과 끝을 거꾸로 줘도 같은 결과", () => {
    expect(planFillFromPlanned(rows, planned, 4, 2, 31)).toEqual(planFillFromPlanned(rows, planned, 2, 4, 31));
  });
});

describe("생산 예정 합계", () => {
  it("실적을 적은 날은 예정에서 뺀다 (예상 재고에 두 번 더하지 않게)", () => {
    expect(remainingPlanned({}, planned.get("a"), 3)).toBe(2500.4);
    expect(remainingPlanned({ 3: [500, 0] }, planned.get("a"), 3)).toBe(1300.4);
    expect(remainingPlanned({ 3: [0, 40] }, planned.get("a"), 3)).toBe(2500.4);
    expect(remainingPlanned({}, undefined, 1)).toBe(0);
  });
});
