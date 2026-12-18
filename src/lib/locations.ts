import rawDistricts from "@/data/districts.json";
import rawUpazilas from "@/data/upazilas.json";

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export interface DistrictItem {
  id: string;
  division_id: string;
  name: string;
  bn_name: string;
}

export interface UpazilaItem {
  id: string;
  district_id: string;
  name: string;
  bn_name: string;
}

interface PhpMyAdminTable<T> {
  type?: string;
  data?: T[];
}

function extractTableData<T>(raw: unknown): T[] {
  if (!Array.isArray(raw)) return [];
  const tableEntry = (raw as PhpMyAdminTable<T>[]).find(
    (item) => item?.type === "table" && Array.isArray(item.data)
  );
  return tableEntry?.data ?? [];
}

export const DISTRICTS: DistrictItem[] = extractTableData<DistrictItem>(
  rawDistricts
).sort((a, b) => a.name.localeCompare(b.name));

export const UPAZILAS: UpazilaItem[] = extractTableData<UpazilaItem>(
  rawUpazilas
).sort((a, b) => a.name.localeCompare(b.name));

export function getUpazilasByDistrictName(districtName: string): UpazilaItem[] {
  if (!districtName) return [];
  const district = DISTRICTS.find(
    (d) => d.name.toLowerCase() === districtName.toLowerCase()
  );
  if (!district) return [];
  return UPAZILAS.filter((u) => u.district_id === district.id);
}
