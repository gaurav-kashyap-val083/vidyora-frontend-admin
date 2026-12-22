export interface KpiDelta {
  /** Signed percentage change vs the comparison period (e.g. 4.2 or -1.5). */
  percent: number;
  /** Comparison wording for screen readers, e.g. "vs previous 7 days". */
  comparedTo?: string;
  /** Set for metrics where a rise is bad (churn, failed jobs, refunds). */
  invert?: boolean;
}

export function deltaTone(delta: KpiDelta): 'good' | 'bad' | 'flat' {
  if (delta.percent === 0) return 'flat';
  const rising = delta.percent > 0;
  return rising !== Boolean(delta.invert) ? 'good' : 'bad';
}
