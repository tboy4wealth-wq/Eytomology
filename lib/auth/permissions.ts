import type { RolePermission, UserRole } from "@/lib/types/ebma";

export const ROLE_PERMISSIONS: Record<UserRole, RolePermission[]> = {
  student: [
    "view_modules",
    "read_lessons",
    "take_quizzes",
    "view_own_progress",
  ],
  lecturer: [
    "view_modules",
    "read_lessons",
    "view_class_reports",
    "view_any_progress",
    "assign_work",
  ],
  admin: [
    "view_modules",
    "read_lessons",
    "manage_content",
    "manage_users",
    "manage_settings",
  ],
};

export function can(role: UserRole, permission: RolePermission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "lecturer":
      return "/lecturer";
    default:
      return "/student";
  }
}
