import type { OrderStatus } from '../../types';
import { Chip, type ChipTone } from './Chip';

export const STATUS_LABEL: Record<OrderStatus, string> = { ready_to_serve: 'Siap Disajikan', in_progress: 'Diproses', canceled: 'Dibatalkan', completed: 'Selesai' };
const TONE: Record<OrderStatus, ChipTone> = { ready_to_serve: 'sky', in_progress: 'highlight', canceled: 'danger', completed: 'done' };

export function StatusChip({ status, className }: { status: OrderStatus; className?: string }) {
  return <Chip tone={TONE[status]} className={className}>{STATUS_LABEL[status]}</Chip>;
}
