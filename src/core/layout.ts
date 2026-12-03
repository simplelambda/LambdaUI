export const layoutGaps = ['0', '1', '2', '3', '4', '5', '6', '8'] as const;
export type LayoutGap = (typeof layoutGaps)[number];

export const layoutAlignments = ['start', 'center', 'end', 'stretch', 'baseline'] as const;
export const layoutDistributions = ['start', 'center', 'end', 'between', 'around', 'evenly'] as const;

export const distributionStyles = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly',
} as const;

export function spacing(token: LayoutGap, fallback: LayoutGap): string {
  const size = layoutGaps.includes(token) ? token : fallback;
  return size === '0' ? '0' : `var(--lui-space-${size})`;
}
