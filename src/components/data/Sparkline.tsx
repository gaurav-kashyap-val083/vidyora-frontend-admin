import { cn } from '@/lib/utils/cn';
import { buildSparklinePath, SPARKLINE_HEIGHT, SPARKLINE_WIDTH } from '@/lib/utils/sparkline';

export interface SparklineProps {
  values: number[];
  /** Text alternative, e.g. "Sign-ups over the last 14 days, trending up". */
  label?: string;
  className?: string;
}

export function Sparkline({ values, label, className }: SparklineProps) {
  const path = buildSparklinePath(values);
  if (!path) return null;
  return (
    <svg
      viewBox={`0 0 ${SPARKLINE_WIDTH} ${SPARKLINE_HEIGHT}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('h-7 w-24', className)}
    >
      <path
        d={path}
        fill="none"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-primary"
      />
    </svg>
  );
}
