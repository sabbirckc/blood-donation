"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Mail, MapPin, Search, UserCheck } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { BloodGroupBadge } from "@/components/status-badge";
import { apiFetch } from "@/lib/api";
import {
  BLOOD_GROUPS,
  DISTRICTS,
  getUpazilasByDistrictName,
} from "@/lib/locations";
import { toast } from "sonner";

interface DonorResult {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  role: string;
}

export default function SearchDonorsPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [donors, setDonors] = useState<DonorResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searching, setSearching] = useState(false);

  const upazilas = getUpazilasByDistrictName(district);

  const handleDistrictChange = (value: string) => {
    setDistrict(value);
    setUpazila("");
  };

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    setSearching(true);
    try {
      const params = new URLSearchParams();
      if (bloodGroup) params.set("bloodGroup", bloodGroup);
      if (district) params.set("district", district);
      if (upazila) params.set("upazila", upazila);

      const data = await apiFetch<{ donors: DonorResult[] }>(
        `/api/users/search?${params.toString()}`,
        { cache: "no-store" }
      );
      setDonors(data.donors);
      setHasSearched(true);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to search donors"
      );
    } finally {
      setSearching(false);
    }
  };

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-rose-50 px-3.5 py-1 text-xs font-semibold text-rose-700 uppercase">
            Donor Directory
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Search Blood Donors
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Select blood group, district, and upazila to find available donors
            near your hospital.
          </p>
        </div>

        {/* Search form */}
        <form
          onSubmit={handleSearch}
          className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="search-blood-group"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Blood Group
              </label>
              <select
                id="search-blood-group"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
              >
                <option value="">All Blood Groups</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="search-district"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                District
              </label>
              <select
                id="search-district"
                value={district}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
              >
                <option value="">All Districts</option>
                {DISTRICTS.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="search-upazila"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Upazila
              </label>
              <select
                id="search-upazila"
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                disabled={!district}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 disabled:text-slate-400 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
              >
                <option value="">
                  {district ? "All Upazilas" : "Select district first"}
                </option>
                {upazilas.map((u) => (
                  <option key={u.id} value={u.name}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <Button
                type="submit"
                size="lg"
                disabled={searching}
                className="h-[42px] w-full font-semibold"
              >
                {searching ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="size-4" />
                    Search
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>

        {/* Results — hidden by default until user clicks Search */}
        {hasSearched && (
          <div className="mt-10">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Matching Donors ({donors.length})
              </h2>
            </div>

            {donors.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
                <UserCheck className="size-10 text-slate-300" />
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  No donors matched your search
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Try widening your upazila or district selection.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {donors.map((donor) => (
                  <div
                    key={donor.id}
                    className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        {donor.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={donor.avatar}
                            alt={donor.name}
                            className="size-12 rounded-full object-cover ring-2 ring-rose-100"
                          />
                        ) : (
                          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-rose-100 text-sm font-bold text-rose-700">
                            {(donor.name || "D").slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-bold text-slate-900">
                            {donor.name}
                          </h3>
                          <p className="text-xs font-medium capitalize text-slate-500">
                            {donor.role}
                          </p>
                        </div>
                      </div>
                      <BloodGroupBadge group={donor.bloodGroup} />
                    </div>

                    <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <MapPin className="size-4 shrink-0 text-rose-600" />
                        <span className="truncate">
                          {donor.upazila || "N/A"}, {donor.district || "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="size-4 shrink-0 text-rose-600" />
                        <span className="truncate">{donor.email}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </SiteShell>
  );
}
