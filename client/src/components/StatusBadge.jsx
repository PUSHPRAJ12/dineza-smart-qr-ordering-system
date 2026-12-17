import React from 'react';
import { Badge } from './Badge';

const STATUS_MAP = {
  placed: { label: 'Placed', variant: 'primary' },
  accepted: { label: 'Accepted', variant: 'primary' },
  preparing: { label: 'Preparing', variant: 'warning' },
  ready: { label: 'Ready', variant: 'success' },
  served: { label: 'Served', variant: 'neutral' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
};

export function StatusBadge({ status }) {
  const info = STATUS_MAP[status] || { label: status || 'Unknown', variant: 'neutral' };
  return <Badge variant={info.variant}>{info.label}</Badge>;
}
