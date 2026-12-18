"use client";

import { useEffect, useState } from "react";
import {
  Loader2,
  MoreVertical,
  Shield,
  ShieldBan,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { RoleBadge, UserStatusBadge } from "@/components/status-badge";
import { apiFetch } from "@/lib/api";
import type {
  PaginationMeta,
  UserProfile,
  UserRole,
  UserStatus,
} from "@/lib/types";
import { toast } from "sonner";

function AllUsersContent() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState<"" | UserStatus>("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!openMenuId) return;

    function handleClickOutside(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target?.closest("[data-user-action-menu]")) {
        setOpenMenuId(null);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenMenuId(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenuId]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      page: String(page),
      limit: "8",
    });
    if (statusFilter) params.set("status", statusFilter);

    apiFetch<{ users: UserProfile[]; pagination: PaginationMeta }>(
      `/api/users?${params.toString()}`,
      { cache: "no-store" }
    )
      .then((data) => {
        if (!active) return;
        setUsers(data.users);
        setPagination(data.pagination);
      })
      .catch((err: unknown) => {
        if (!active) return;
        toast.error(
          err instanceof Error ? err.message : "Failed to load users"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, statusFilter, reloadKey]);

  const handleStatusUpdate = async (userId: string, status: UserStatus) => {
    setOpenMenuId(null);
    setBusyId(userId);
    try {
      const res = await apiFetch<{ message: string }>(
        `/api/users/${userId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );
      toast.success(res.message);
      setLoading(true);
      setReloadKey((k) => k + 1);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update user status"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleRoleUpdate = async (userId: string, role: UserRole) => {
    setOpenMenuId(null);
    setBusyId(userId);
    try {
      const res = await apiFetch<{ message: string }>(
        `/api/users/${userId}/role`,
        {
          method: "PATCH",
          body: JSON.stringify({ role }),
        }
      );
      toast.success(res.message);
      setLoading(true);
      setReloadKey((k) => k + 1);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update user role"
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            All Users
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage donor accounts, block or unblock users, and assign volunteer
            or admin roles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(
            [
              { value: "", label: "All Users" },
              { value: "active", label: "Active" },
              { value: "blocked", label: "Blocked" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => {
                setLoading(true);
                setStatusFilter(tab.value);
                setPage(1);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.value
                  ? "bg-rose-700 text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-visible rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
              <tr>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <Loader2 className="mx-auto size-6 animate-spin text-rose-700" />
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    <Users className="mx-auto mb-2 size-8 text-slate-300" />
                    No users found for this filter.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isMenuOpen = openMenuId === u.id;
                  const isBusy = busyId === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {u.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={u.avatar}
                              alt={u.name}
                              className="size-9 rounded-full object-cover ring-2 ring-rose-100"
                            />
                          ) : (
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-xs font-bold text-rose-700">
                              {(u.name || "U").slice(0, 2).toUpperCase()}
                            </span>
                          )}
                          <span className="font-semibold text-slate-900">
                            {u.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-600">{u.email}</td>

                      <td className="px-5 py-4">
                        <RoleBadge role={u.role} />
                      </td>

                      <td className="px-5 py-4">
                        <UserStatusBadge status={u.status} />
                      </td>

                      <td
                        className="relative px-5 py-4 text-right"
                        data-user-action-menu
                      >
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            setOpenMenuId(isMenuOpen ? null : u.id)
                          }
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                          aria-label={`Manage ${u.name}`}
                        >
                          {isBusy ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <MoreVertical className="size-4" />
                          )}
                        </button>

                        {isMenuOpen && (
                          <div className="absolute right-5 top-12 z-30 w-48 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-lg">
                            {u.status === "active" ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusUpdate(u.id, "blocked")
                                }
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                              >
                                <ShieldBan className="size-4" />
                                Block User
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusUpdate(u.id, "active")
                                }
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                              >
                                <ShieldCheck className="size-4" />
                                Unblock User
                              </button>
                            )}

                            {u.role === "donor" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleRoleUpdate(u.id, "volunteer")
                                }
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                              >
                                <UserCog className="size-4" />
                                Make Volunteer
                              </button>
                            )}

                            {u.role !== "admin" && (
                              <button
                                type="button"
                                onClick={() => handleRoleUpdate(u.id, "admin")}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-50"
                              >
                                <Shield className="size-4" />
                                Make Admin
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5">
            <p className="text-xs text-slate-500">
              Page {pagination.page} of {pagination.totalPages} (
              {pagination.total} users)
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => {
                  setLoading(true);
                  setPage((p) => p - 1);
                }}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => {
                  setLoading(true);
                  setPage((p) => p + 1);
                }}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AllUsersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AllUsersContent />
    </ProtectedRoute>
  );
}
