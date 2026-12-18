"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Upload, UserPlus } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { GoogleAuthButton } from "@/components/google-auth-button";
import { useAuth } from "@/context/auth-context";
import {
  BLOOD_GROUPS,
  DISTRICTS,
  getUpazilasByDistrictName,
} from "@/lib/locations";
import { uploadAvatarToImgBB } from "@/lib/imgbb";
import { toast } from "sonner";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const upazilas = getUpazilasByDistrictName(district);

  const handleDistrictChange = (value: string) => {
    setDistrict(value);
    setUpazila("");
  };

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB.");
      return;
    }

    setUploadingAvatar(true);
    try {
      const url = await uploadAvatarToImgBB(file);
      setAvatarUrl(url);
      toast.success("Avatar uploaded successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to upload avatar"
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    if (!bloodGroup || !district || !upazila) {
      toast.error("Please select your blood group, district, and upazila.");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name,
        email,
        password,
        avatar: avatarUrl,
        bloodGroup,
        district,
        upazila,
      });
      toast.success("Account created! Welcome to CrimsonPulse.");
      router.push("/dashboard");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Registration failed"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SiteShell>
      <section className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
          <div className="text-center">
            <span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 uppercase">
              Donor Registration
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
              Join as a Blood Donor
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Create your account to respond to blood requests or post requests
              for patients in need.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {/* Avatar upload */}
            <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-5 sm:flex-row">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt="Avatar preview"
                  className="size-16 rounded-full object-cover ring-2 ring-rose-200"
                />
              ) : (
                <span className="flex size-16 items-center justify-center rounded-full bg-rose-100 text-rose-700">
                  <Upload className="size-6" />
                </span>
              )}
              <div className="flex-1 text-center sm:text-left">
                <label
                  htmlFor="register-avatar"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Profile Avatar (ImgBB Upload)
                </label>
                <p className="mt-0.5 text-xs text-slate-500">
                  PNG, JPG, or WebP up to 5 MB.
                </p>
                <input
                  id="register-avatar"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  disabled={uploadingAvatar}
                  className="mt-2 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-rose-700 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-rose-800"
                />
                {uploadingAvatar && (
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-rose-700">
                    <Loader2 className="size-3.5 animate-spin" />
                    Uploading image...
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="register-name"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Full Name
                </label>
                <input
                  id="register-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahim Uddin"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Email Address
                </label>
                <input
                  id="register-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="register-blood-group"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Blood Group
                </label>
                <select
                  id="register-blood-group"
                  required
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
                >
                  <option value="">Select group</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="register-district"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  District
                </label>
                <select
                  id="register-district"
                  required
                  value={district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
                >
                  <option value="">Select district</option>
                  {DISTRICTS.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="register-upazila"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Upazila
                </label>
                <select
                  id="register-upazila"
                  required
                  value={upazila}
                  onChange={(e) => setUpazila(e.target.value)}
                  disabled={!district}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 disabled:text-slate-400 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
                >
                  <option value="">
                    {district ? "Select upazila" : "Select district first"}
                  </option>
                  {upazilas.map((u) => (
                    <option key={u.id} value={u.name}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="register-password"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Password
                </label>
                <input
                  id="register-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="register-confirm-password"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Confirm Password
                </label>
                <input
                  id="register-confirm-password"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/20"
                />
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={submitting || uploadingAvatar}
              className="h-11 w-full text-base font-semibold"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <UserPlus className="size-4" />
                  Register as Donor
                </>
              )}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium text-slate-500 uppercase">
              or continue with
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <GoogleAuthButton label="Sign up with Google" />

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-rose-700 hover:underline"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
