import type { LeadStatus } from "@prisma/client";

export const STATUS_ORDER: readonly LeadStatus[] = [
  "NEW",
  "REVIEWED",
  "CONTACTED",
  "CLIENT",
  "DECLINED",
] as const;

export const STATUS_LABEL: Record<LeadStatus, string> = {
  NEW: "New",
  REVIEWED: "Reviewed",
  CONTACTED: "Contacted",
  CLIENT: "Client",
  DECLINED: "Declined",
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return <span className={`status status--${status}`}>{STATUS_LABEL[status]}</span>;
}
