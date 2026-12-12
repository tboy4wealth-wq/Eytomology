"use client";

import React, { useMemo, useState } from "react";
import { Search, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { adminCreateUser, adminUpdateUser } from "@/lib/data/mutations";
import { useToast } from "@/components/ui/ToastProvider";
import type { UserProfile, UserRole } from "@/lib/types/ebma";

const ROLES: UserRole[] = ["student", "lecturer", "admin"];

export function AdminUsersView({
  currentAdminId,
  initialUsers,
}: {
  currentAdminId: string;
  initialUsers: UserProfile[];
}) {
  const toast = useToast();
  const [users, setUsers] = useState<UserProfile[]>(initialUsers);
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("student");
  const [creating, setCreating] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        (u.email ?? "").toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q),
    );
  }, [users, search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes("@") || password.length < 8) {
      toast.show(
        "Provide a name, valid email, and password of at least 8 characters.",
        "error",
      );
      return;
    }

    setCreating(true);
    try {
      const supabase = createClient();
      const created = await adminCreateUser(supabase, {
        name,
        email,
        password,
        role,
      });
      setUsers((prev) => [created, ...prev]);
      setName("");
      setEmail("");
      setPassword("");
      setRole("student");
      toast.show(`Created ${created.role} account for ${created.name}.`, "success");
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not create account.",
        "error",
      );
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (
    target: UserProfile,
    patch: Partial<Pick<UserProfile, "role" | "active">>,
  ) => {
    if (target.id === currentAdminId) {
      toast.show(
        "You cannot change your own role or active status here.",
        "error",
      );
      return;
    }
    setUpdatingId(target.id);
    try {
      const supabase = createClient();
      const updated = await adminUpdateUser(supabase, {
        id: target.id,
        name: target.name,
        role: patch.role ?? target.role,
        active: patch.active ?? target.active,
      });
      setUsers((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      toast.show(`Updated ${updated.name}.`, "success");
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not update user.",
        "error",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      <form
        onSubmit={handleCreate}
        className="lg:col-span-4 rounded-3xl border border-border bg-surface p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-primary" />
          <h2 className="font-display text-xl font-bold text-text">
            Provision user
          </h2>
        </div>

        <div>
          <label
            htmlFor="admin-user-name"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Full name
          </label>
          <input
            id="admin-user-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Dr. Amina Bello"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <div>
          <label
            htmlFor="admin-user-email"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Email address
          </label>
          <input
            id="admin-user-email"
            type="email"
            required
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="staff@university.edu"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <div>
          <label
            htmlFor="admin-user-password"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Temporary password (8+ chars)
          </label>
          <input
            id="admin-user-password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <fieldset>
          <legend className="text-sm font-medium text-text mb-1.5">
            Assigned role
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {ROLES.map((r) => (
              <label
                key={r}
                className={`cursor-pointer rounded-xl border px-2 py-2 text-center text-xs font-semibold capitalize ${
                  role === r
                    ? "border-primary bg-primary text-primary-fg"
                    : "border-border bg-bg text-text hover:bg-surface-alt"
                }`}
              >
                <input
                  type="radio"
                  name="create-role"
                  value={r}
                  checked={role === r}
                  onChange={() => setRole(r)}
                  className="visually-hidden"
                />
                {r}
              </label>
            ))}
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={creating}
          className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-fg hover:opacity-95 disabled:opacity-60"
        >
          {creating ? "Creating account…" : "Create account"}
        </button>
      </form>

      <div className="lg:col-span-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-text">
            Accounts ({filtered.length})
          </h2>
          <div className="relative w-full sm:w-64">
            <Search
              aria-hidden="true"
              className="h-4 w-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2"
            />
            <input
              type="search"
              aria-label="Filter users"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, role…"
              className="w-full rounded-xl border border-border bg-surface pl-9 pr-3 py-2 text-sm text-text"
            />
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-surface overflow-hidden">
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="users-table-caption"
            className="table-wrapper"
          >
            <table className="ebma-table ebma-table-responsive text-sm">
              <caption id="users-table-caption" className="visually-hidden">
                EBMA user accounts and role assignments
              </caption>
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                  <th scope="col" className="px-4 py-3 font-semibold">
                    User
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Role
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((u) => {
                  const isSelf = u.id === currentAdminId;
                  const busy = updatingId === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-surface-alt/40">
                      <th
                        scope="row"
                        className="px-4 py-3 text-left font-normal"
                      >
                        <p className="font-semibold text-text">
                          {u.name} {isSelf ? "(You)" : ""}
                        </p>
                        <p className="text-xs text-text-muted">
                          {u.email || "No email"}
                        </p>
                      </th>
                      <td data-label="Role" className="px-4 py-3">
                        <select
                          aria-label={`Role for ${u.name}`}
                          value={u.role}
                          disabled={isSelf || busy}
                          onChange={(e) =>
                            handleUpdate(u, {
                              role: e.target.value as UserRole,
                            })
                          }
                          className="rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs font-semibold capitalize text-text disabled:opacity-50"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td data-label="Status" className="px-4 py-3">
                        <button
                          type="button"
                          disabled={isSelf || busy}
                          onClick={() =>
                            handleUpdate(u, { active: !u.active })
                          }
                          className={`rounded-full px-3 py-1 text-xs font-bold disabled:opacity-50 ${
                            u.active
                              ? "bg-primary-soft text-success"
                              : "bg-danger/10 text-danger"
                          }`}
                        >
                          {u.active ? "Active" : "Inactive"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
