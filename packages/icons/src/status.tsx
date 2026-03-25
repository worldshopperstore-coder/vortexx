/** Status indicator icons */
import type { IconProps } from './types';

/** Online — solid circle */
export function OnlineIcon({ size = 10, className, color }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" className={className}>
      <circle cx="5" cy="5" r="4" fill={color ?? '#3ba55d'} />
    </svg>
  );
}

/** Idle — crescent moon */
export function IdleIcon({ size = 10, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" className={className}>
      <circle cx="5" cy="5" r="4" fill="#faa61a" />
      <circle cx="6.5" cy="3.5" r="2.8" fill="currentColor" />
    </svg>
  );
}

/** DND — circle with line */
export function DndIcon({ size = 10, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" className={className}>
      <circle cx="5" cy="5" r="4" fill="#ed4245" />
      <rect x="2.5" y="4.25" width="5" height="1.5" rx="0.75" fill="white" />
    </svg>
  );
}

/** Offline — empty circle */
export function OfflineIcon({ size = 10, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" className={className}>
      <circle cx="5" cy="5" r="3.5" fill="none" stroke="#747f8d" strokeWidth="1.5" />
    </svg>
  );
}

/** Invisible — ghost / hollow */
export function InvisibleIcon({ size = 10, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" className={className}>
      <circle cx="5" cy="5" r="3.5" fill="none" stroke="#5d6679" strokeWidth="1.5" strokeDasharray="2 1.5" />
    </svg>
  );
}

/** Generic status dot — picks color by status string */
export function StatusDot({
  status,
  size = 10,
  className,
}: {
  status: 'ONLINE' | 'IDLE' | 'DND' | 'OFFLINE' | 'INVISIBLE';
  size?: number;
  className?: string;
}) {
  const map = {
    ONLINE: OnlineIcon,
    IDLE: IdleIcon,
    DND: DndIcon,
    OFFLINE: OfflineIcon,
    INVISIBLE: InvisibleIcon,
  };
  const Icon = map[status] ?? OfflineIcon;
  return <Icon size={size} className={className} />;
}
