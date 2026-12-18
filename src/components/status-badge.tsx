import type { DonationStatus, UserRole, UserStatus } from "@/lib/types";

const DONATION_STATUS_STYLES: Record<DonationStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  inprogress: "bg-sky-50 text-sky-800 border-sky-200",
  done: "bg-emerald-50 text-emerald-800 border-emerald-200",
  canceled: "bg-rose-50 text-rose-800 border-rose-200",
};

const USER_STATUS_STYLES: Record<UserStatus, string> = {
  active: "bg-emerald-50 text-emerald-800 border-emerald-200",
  blocked: "bg-red-50 text-red-800 border-red-200",
};

const ROLE_STYLES: Record<UserRole, string> = {
  admin: "bg-purple-50 text-purple-800 border-purple-200",
  volunteer: "bg-indigo-50 text-indigo-800 border-indigo-200",
  donor: "bg-slate-100 text-slate-700 border-slate-200",
};

export function DonationStatusBadge({ status }: { status: DonationStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
        DONATION_STATUS_STYLES[status] || DONATION_STATUS_STYLES.pending
      }`}
    >
      {status}
    </span>
  );
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
        USER_STATUS_STYLES[status] || USER_STATUS_STYLES.active
      }`}
    >
      {status}
    </span>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
        ROLE_STYLES[role] || ROLE_STYLES.donor
      }`}
    >
      {role}
    </span>
  );
}

export function BloodGroupBadge({ group }: { group: string }) {
  return (
    <span className="inline-flex items-center justify-center rounded-lg bg-rose-700 px-2.5 py-1 text-xs font-bold tracking-wide text-white shadow-xs">
      {group || "N/A"}
    </span>
  );
}
