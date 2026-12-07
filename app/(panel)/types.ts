export type Stats = {
  users: number;
  suspended: number;
  admins: number;
  workspaces: number;
  projects: number;
  pendingRequests: number;
  activeGrants: number;
  planCounts: Record<string, number>;
  estimatedMrrUsd: number;
  usage: { storageGb: number; transferGb: number; buildMinutes: number };
};

export type UserRow = {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  status: "ACTIVE" | "SUSPENDED";
  createdAt: string;
  lastLoginAt: string | null;
  workspace: {
    id: string;
    name: string;
    plan: string;
    projects: number;
    storageUsedMb: number;
    grant: { id: string; label: string; expiresAt: string | null } | null;
  } | null;
};

export type Grant = {
  id: string;
  label: string;
  storageGb: number;
  transferGb: number;
  projectLimit: number;
  buildMinutes: number;
  reason: string;
  startsAt: string;
  expiresAt: string | null;
  revokedAt: string | null;
  createdAt: string;
  active: boolean;
  grantedBy: { name: string; email?: string };
  revokedBy: { name: string } | null;
  workspace?: { name: string; owner: { id: string; name: string; email: string } };
};

export type Meter = { used: number; limit: number; percent: number; alert: number | null };

export type AuditEvent = {
  id: string;
  action: string;
  target: string | null;
  metadata: unknown;
  createdAt: string;
  actor: { name: string; email: string } | null;
  workspace?: { name: string } | null;
};

export const PLAN_ORDER = ["FREE", "STARTER", "GROWTH", "PRO", "BUSINESS"] as const;
export const PLAN_PRICE: Record<string, number> = { FREE: 0, STARTER: 5, GROWTH: 15, PRO: 39, BUSINESS: 99 };

export const ADDON_LABEL: Record<string, string> = { STORAGE: "+100 GB storage", TRANSFER: "+500 GB transfer", BUILD: "+1,000 build min" };
export const ADDON_PRICE: Record<string, number> = { STORAGE: 5, TRANSFER: 10, BUILD: 5 };
