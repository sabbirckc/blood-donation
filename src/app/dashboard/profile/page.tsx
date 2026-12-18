"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Loader2, Pencil, Save, Upload, X } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import {
  BloodGroupBadge,
  RoleBadge,
  UserStatusBadge,
} from "@/components/status-badge";
import {
  BLOOD_GROUPS,
  DISTRICTS,
  getUpazilasByDistrictName,
} from "@/lib/locations";
import { uploadAvatarToImgBB } from "@/lib/imgbb";
import { apiFetch } from "@/lib/api";
import type { UserProfile } from "@/lib/types";
import { toast } from "sonner";

export default function DashboardProfilePage() {
  const { user, refreshUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [bloodGroup, setBloodGroup] = useState(user?.bloodGroup || "");
  const [district, setDistrict] = useState(user?.district || "");
  const [upazila, setUpazila] = useState(user?.upazila || "");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const upazilas = getUpazilasByDistrictName(
    isEditing ? district : user.district
  );

  const handleStartEdit = () => {
    setName(user.name);
    setAvatar(user.avatar);
    setBloodGroup(user.bloodGroup);
    setDistrict(user.district);
    setUpazila(user.upazila);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleDistrictChange = (value: string) => {
    setDistrict(value);
    setUpazila("");
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }

    setUploadingAvatar(true);
    try {
      const url = await uploadAvatarToImgBB(file);
      setAvatar(url);
      toast.success("Avatar uploaded — click Save to apply");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Avatar upload failed"
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      await apiFetch<{ message: string; user: UserProfile }>("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name,
          avatar,
          bloodGroup,
          district,
          upazila,
        }),
      });
      await refreshUser();
      setIsEditing(false);
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const displayedAvatar = isEditing ? avatar : user.avatar;
  const displayedName = isEditing ? name : user.name;
  const displayedBloodGroup = isEditing ? bloodGroup : user.bloodGroup;
  const displayedDistrict = isEditing ? district : user.district;
  const displayedUpazila = isEditing ? upazila : user.upazila;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            View and keep your donor details and address up to date.
          </p>
        </div>

        {!isEditing ? (
          <Button onClick={handleStartEdit} size="lg">
            <Pencil className="size-4" />
            Edit Profile
          </Button>
        ) : (
          <Button
            variant="outline"
            onClick={handleCancelEdit}
            disabled={saving}
            size="lg"
          >
            <X className="size-4" />
            Cancel
          </Button>
        )}
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        {/* Profile Header */}
        <div className="flex flex-col items-center gap-5 border-b border-slate-100 pb-6 sm:flex-row">
          {displayedAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={displayedAvatar}
              alt={displayedName}
              className="size-20 rounded-full object-cover ring-4 ring-rose-100"
            />
          ) : (
            <span className="flex size-20 items-center justify-center rounded-full bg-rose-700 text-2xl font-bold text-white">
              {(displayedName || "U").slice(0, 2).toUpperCase()}
            </span>
          )}

          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-xl font-bold text-slate-900">
              {displayedName}
            </h2>
            <p className="text-sm text-slate-500">{user.email}</p>
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <RoleBadge role={user.role} />
              <UserStatusBadge status={user.status} />
              {displayedBloodGroup && (
                <BloodGroupBadge group={displayedBloodGroup} />
              )}
            </div>
          </div>

          {isEditing && (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100">
              {uploadingAvatar ? (
                <Loader2 className="size-4 animate-spin text-rose-700" />
              ) : (
                <Upload className="size-4 text-rose-700" />
              )}
              <span>{uploadingAvatar ? "Uploading..." : "Change Avatar"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                disabled={uploadingAvatar}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Profile Form Fields */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              disabled={!isEditing}
              value={displayedName}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-600 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Email Address (Read-only)
            </label>
            <input
              id="profile-email"
              type="email"
              disabled
              readOnly
              value={user.email}
              className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="profile-blood-group"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Blood Group
            </label>
            <select
              id="profile-blood-group"
              disabled={!isEditing}
              value={displayedBloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-600 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            >
              <option value="">Select blood group</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="profile-district"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              District
            </label>
            <select
              id="profile-district"
              disabled={!isEditing}
              value={displayedDistrict}
              onChange={(e) => handleDistrictChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-600 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            >
              <option value="">Select district</option>
              {DISTRICTS.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="profile-upazila"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Upazila
            </label>
            <select
              id="profile-upazila"
              disabled={!isEditing || !displayedDistrict}
              value={displayedUpazila}
              onChange={(e) => setUpazila(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-600 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
            >
              <option value="">Select upazila</option>
              {upazilas.map((u) => (
                <option key={u.id} value={u.name}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isEditing && (
          <div className="mt-7 flex justify-end border-t border-slate-100 pt-5">
            <Button
              type="submit"
              size="lg"
              disabled={saving || uploadingAvatar}
              className="px-7"
            >
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
