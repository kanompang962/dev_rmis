import { levelColor, statusLabel } from './core/models';

// Mirrors the backend RiskScoring thresholds (Low 1–4, Medium 5–9, High 10–14, Extreme 15–25).
function levelFor(likelihood: number, impact: number): string {
  const s = likelihood * impact;
  if (s <= 0) return 'None';
  if (s <= 4) return 'Low';
  if (s <= 9) return 'Medium';
  if (s <= 14) return 'High';
  return 'Extreme';
}

describe('Risk scoring', () => {
  it('classifies levels by L×I score', () => {
    expect(levelFor(1, 1)).toBe('Low');      // 1
    expect(levelFor(2, 2)).toBe('Low');      // 4
    expect(levelFor(1, 5)).toBe('Medium');   // 5
    expect(levelFor(3, 3)).toBe('Medium');   // 9
    expect(levelFor(2, 5)).toBe('High');     // 10
    expect(levelFor(3, 5)).toBe('Extreme');  // 15
    expect(levelFor(5, 5)).toBe('Extreme');  // 25
  });

  it('maps every level to a colour class', () => {
    for (const l of ['None', 'Low', 'Medium', 'High', 'Extreme'] as const) {
      expect(levelColor(l)).toContain('bg-');
    }
  });

  it('labels statuses in Thai', () => {
    expect(statusLabel('Submitted')).toBe('รออนุมัติ');
    expect(statusLabel('Approved')).toBe('อนุมัติแล้ว');
  });
});
