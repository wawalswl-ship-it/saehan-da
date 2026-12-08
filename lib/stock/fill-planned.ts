/**
 * 「계획대로 생산」: 확정 계획의 수량을 수불표의 생산 실적 칸에 채워 넣을 목록을 만든다 (순수 함수).
 *
 * 계획과 실제는 다를 수 있으므로 자동으로 기록하지 않는다. 담당자가 날짜를 골라 누르면 화면의 칸에만 채워 두고,
 * 확인·수정한 뒤 「저장」을 눌러야 실적이 된다.
 *  - 이미 실적이 적힌 칸(0 이 아닌 값)은 건드리지 않는다.
 *  - 아직 오지 않은 날은 채우지 않는다(lastDay 까지만).
 */
export interface FillRow {
  key: string;
  name: string;
  /** 일 → [생산, 출고] */
  days: Record<number, [number, number]>;
}

export interface FillCell {
  key: string;
  name: string;
  day: number;
  qty: number;
}

export interface FillPlan {
  /** 채울 칸 */
  cells: FillCell[];
  /** 계획은 있지만 이미 실적이 적혀 있어 건너뛴 칸 */
  skipped: FillCell[];
  totalQty: number;
}

export function planFillFromPlanned(rows: FillRow[], plannedByRow: Map<string, Record<number, number>>, fromDay: number, toDay: number, lastDay: number): FillPlan {
  const out: FillPlan = { cells: [], skipped: [], totalQty: 0 };
  const lo = Math.max(1, Math.min(fromDay, toDay));
  const hi = Math.min(lastDay, Math.max(fromDay, toDay));
  for (const r of rows) {
    const planned = plannedByRow.get(r.key);
    if (!planned) continue;
    for (let d = lo; d <= hi; d++) {
      const qty = Math.round(planned[d] ?? 0);
      if (qty <= 0) continue;
      const cell = { key: r.key, name: r.name, day: d, qty };
      if ((r.days[d]?.[0] ?? 0) !== 0) out.skipped.push(cell);
      else {
        out.cells.push(cell);
        out.totalQty += qty;
      }
    }
  }
  return out;
}

/** 아직 실적이 적히지 않은, fromDay 이후의 계획 수량 합계(= 생산 예정). 실적을 적은 날은 예정에서 뺀다(두 번 세지 않게) */
export function remainingPlanned(days: Record<number, [number, number]>, planned: Record<number, number> | undefined, fromDay: number): number {
  if (!planned) return 0;
  let s = 0;
  for (const [d, q] of Object.entries(planned)) {
    const day = Number(d);
    if (day >= fromDay && (days[day]?.[0] ?? 0) === 0) s += q;
  }
  return s;
}
