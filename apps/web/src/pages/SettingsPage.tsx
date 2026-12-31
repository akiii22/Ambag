
import { useState } from "react";
import {
  UserRound,
  ShieldCheck,
  Globe,
  School,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../context/useAuth";
import { useDiscoverability } from "../hooks/useDiscoverability";
import { useUpdateDiscoverability } from "../hooks/useUpdateDiscoverability";
import type { UserDiscoverability } from "../services/user.service";

const privacyOptions: {
  value: UserDiscoverability;
  title: string;
  description: string;
  icon: typeof Globe;
}[] = [
  {
    value: "ALL_STUDENTS",
    title: "All Students",
    description:
      "Students across schools can find you using your name or username.",
    icon: Globe,
  },
  {
    value: "SCHOOL_ONLY",
    title: "School Only",
    description:
      "Only students who share an active school membership with you can find you.",
    icon: School,
  },
  {
    value: "NOBODY",
    title: "Nobody",
    description:
      "You won't appear in student search or be eligible for new group invitations.",
    icon: EyeOff,
  },
];

export default function SettingsPage() {
  const { user } = useAuth();

  const {
    data: currentDiscoverability,
    isLoading,
    isError,
    error,
  } = useDiscoverability();

  const updateMutation = useUpdateDiscoverability();

  const [selectedDiscoverability, setSelectedDiscoverability] =
    useState<UserDiscoverability | null>(null);

  const selectedValue =
    selectedDiscoverability ?? currentDiscoverability;

  const hasChanges =
    selectedValue !== undefined &&
    selectedValue !== currentDiscoverability;

  async function handleSavePrivacy() {
    if (!selectedValue || !hasChanges) return;

    try {
      await updateMutation.mutateAsync(selectedValue);
      setSelectedDiscoverability(null);
    } catch {
      // React Query exposes the error through updateMutation.error.
    }
  }

  const firstName =
    user?.displayName?.trim() ||
    user?.email ||
    "Student";

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-8 p-4 sm:p-6 lg:p-8">
      {/* Page heading */}
      <section>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Settings
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your account and control how other students discover you.
        </p>
      </section>

      {/* Account information */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3 border-b border-slate-100 p-5 sm:p-6">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <UserRound size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Account Information
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Your basic account details.
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Display Name
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-800">
              {firstName}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">
              Email Address
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-800">
              {user?.email || "Not available"}
            </p>
          </div>

          <p className="text-xs text-slate-400 sm:col-span-2">
            Profile editing will be available in a future update.
          </p>
        </div>
      </section>

      {/* Privacy settings */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3 border-b border-slate-100 p-5 sm:p-6">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Privacy & Discoverability
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Choose who can find you on Ambag.
            </p>
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {isLoading ? (
            <div className="flex items-center gap-2 py-5 text-sm text-slate-500">
              <LoaderCircle size={18} className="animate-spin" />
              Loading privacy settings...
            </div>
          ) : isError ? (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-600">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>
                {error instanceof Error
                  ? error.message
                  : "Unable to load privacy settings."}
              </span>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {privacyOptions.map((option) => {
                  const Icon = option.icon;
                  const isSelected =
                    selectedValue === option.value;

                  return (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-start gap-4 rounded-xl border p-4 transition-colors ${
                        isSelected
                          ? "border-blue-500 bg-blue-50/50"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="discoverability"
                        value={option.value}
                        checked={isSelected}
                        onChange={() =>
                          setSelectedDiscoverability(option.value)
                        }
                        className="mt-1 accent-blue-600"
                      />

                      <div className="rounded-lg bg-white p-2 text-blue-600 shadow-sm">
                        <Icon size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900">
                          {option.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          {option.description}
                        </p>
                      </div>

                      {isSelected && (
                        <CheckCircle2
                          size={19}
                          className="shrink-0 text-blue-600"
                        />
                      )}
                    </label>
                  );
                })}
              </div>

              {updateMutation.isError && (
                <p className="text-sm text-red-600">
                  {updateMutation.error instanceof Error
                    ? updateMutation.error.message
                    : "Unable to update privacy settings."}
                </p>
              )}

              {updateMutation.isSuccess && !hasChanges && (
                <p className="flex items-center gap-2 text-sm text-emerald-600">
                  <CheckCircle2 size={17} />
                  Privacy settings saved successfully.
                </p>
              )}

              <div className="flex justify-end border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={handleSavePrivacy}
                  disabled={!hasChanges || updateMutation.isPending}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updateMutation.isPending && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}
                  {updateMutation.isPending
                    ? "Saving..."
                    : "Save Changes"}
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
        Your workspace. Your control.
        <span className="ml-1 font-semibold text-blue-600">
          Ambag.
        </span>
      </footer>
    </main>
  );
}
