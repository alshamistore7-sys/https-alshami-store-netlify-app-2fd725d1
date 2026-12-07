import { describe, expect, it } from "vitest";
import { categoryBranch, isCurrentOffer, normalizeYemenPhone } from "@/store/lib/catalog-rules";
import { sectionAccess } from "@/store/lib/admin-access";
import { csvCell, rowsToCsv } from "@/store/lib/backup";

describe("Store completion rules", () => {
  it("accepts Yemeni phones and normalizes local and international input", () => {
    for (const value of ["771234567", "0771234567", "+967771234567", "00967771234567", "٧٧١٢٣٤٥٦٧"]) expect(normalizeYemenPhone(value)).toBe("+967771234567");
    expect(normalizeYemenPhone("0551234567")).toBeNull();
    expect(normalizeYemenPhone("77123456")).toBeNull();
  });
  it("does not show hidden, future or expired banners", () => {
    const now = Date.parse("2026-12-07T02:04:00Z");
    const offer = { is_visible: true, starts_at: null, ends_at: null };
    expect(isCurrentOffer(offer, now)).toBe(true);
    expect(isCurrentOffer({ ...offer, is_visible: false }, now)).toBe(false);
    expect(isCurrentOffer({ ...offer, starts_at: "2026-12-08T00:00:00Z" }, now)).toBe(false);
    expect(isCurrentOffer({ ...offer, ends_at: "2026-12-06T00:00:00Z" }, now)).toBe(false);
  });
  it("includes descendants and terminates on cycles", () => {
    expect([...categoryBranch("root", [{ id: "child", parent_id: "root" }, { id: "leaf", parent_id: "child" }, { id: "root", parent_id: "leaf" }])]).toEqual(["root", "child", "leaf"]);
  });
  it("owner can edit every section", () => expect(sectionAccess("owner", [], "users")).toEqual({ view: true, edit: true }));
  it("admin cannot change team roles", () => expect(sectionAccess("admin", [], "users")).toEqual({ view: true, edit: false }));
  it("viewer cannot edit or access team", () => {
    expect(sectionAccess("viewer", [], "products")).toEqual({ view: true, edit: false });
    expect(sectionAccess("viewer", [], "users")).toEqual({ view: false, edit: false });
  });
  it("staff access is restricted to assigned sections", () => {
    const permissions = [{ section: "products", can_edit: true }, { section: "orders", can_edit: false }];
    expect(sectionAccess("staff", permissions, "products")).toEqual({ view: true, edit: true });
    expect(sectionAccess("staff", permissions, "orders")).toEqual({ view: true, edit: false });
    expect(sectionAccess("staff", permissions, "settings")).toEqual({ view: false, edit: false });
  });
  it("exports text safely without spreadsheet formula execution", () => {
    expect(csvCell("=1+1")).toBe('"\'=1+1"');
    expect(csvCell(-12)).toBe('"-12"');
    expect(rowsToCsv([{ id: "one", name: 'a,"b' }, { id: "two", name: "مرحبا" }])).toContain('"a,""b"');
  });
});