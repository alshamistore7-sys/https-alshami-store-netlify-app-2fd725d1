export type StoreRole = "owner" | "admin" | "staff" | "viewer" | null;
export type StaffPermission = { section: string; can_edit: boolean };
export function sectionAccess(role: StoreRole, permissions: StaffPermission[], section: string) {
  if (role === "owner") return { view: true, edit: true };
  if (role === "admin") return { view: true, edit: section !== "users" };
  if (role === "viewer") return { view: section !== "users", edit: false };
  const permission = role === "staff" ? permissions.find((p) => p.section === section) : undefined;
  return { view: Boolean(permission), edit: permission?.can_edit === true };
}