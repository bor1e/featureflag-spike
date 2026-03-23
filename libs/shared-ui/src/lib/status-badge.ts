import { Component, input, computed } from '@angular/core';

type BadgeStatus = 'open' | 'paid' | 'overdue' | 'pending';

const STATUS_COLORS: Record<BadgeStatus, string> = {
  open: '#3b82f6',
  paid: '#16a34a',
  overdue: '#dc2626',
  pending: '#f59e0b',
};

@Component({
  selector: 'shared-ui-status-badge',
  imports: [],
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.css',
})
export class StatusBadge {
  status = input.required<BadgeStatus>();

  backgroundColor = computed(() => {
    return STATUS_COLORS[this.status()];
  });
}
