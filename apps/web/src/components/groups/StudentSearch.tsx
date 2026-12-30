
import { useState } from "react";
import {
  Search,
  UserPlus,
  Loader2,
  Check,
  Clock,
  Users,
} from "lucide-react";

import { useStudentSearch } from "../../hooks/useStudentSearch";
import { useSendGroupInvitation } from "../../hooks/useGroups";

interface StudentSearchProps {
  groupId: string;
  existingMemberIds: string[];
}

export default function StudentSearch({
  groupId,
  existingMemberIds,
}: StudentSearchProps) {
  const [query, setQuery] = useState("");
  const [invitedStudentIds, setInvitedStudentIds] = useState<Set<string>>(
    new Set(),
  );

  const {
    data: students,
    isLoading,
    isError,
    error,
  } = useStudentSearch(query);

  const invitationMutation = useSendGroupInvitation(groupId);

  const handleInvite = (studentId: string) => {
    if (
      existingMemberIds.includes(studentId) ||
      invitedStudentIds.has(studentId)
    ) {
      return;
    }

    invitationMutation.mutate(studentId, {
      onSuccess: () => {
        setInvitedStudentIds((previous) => {
          const updated = new Set(previous);
          updated.add(studentId);
          return updated;
        });
      },
    });
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex items-center gap-2">
        <UserPlus size={20} className="text-blue-600" />

        <h2 className="text-lg font-semibold text-slate-900">
          Invite Students
        </h2>
      </div>

      <p className="mt-1 text-sm text-slate-500">
        Search students by their name or username and invite them to your group.
      </p>

      {/* Search input */}
      <div className="relative mt-4">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or username..."
          aria-label="Search students by name or username"
          className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* Search guidance */}
      {query.trim().length < 2 && (
        <p className="mt-3 text-sm text-slate-400">
          Enter at least 2 characters to search.
        </p>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
          <Loader2 size={16} className="animate-spin" />
          Searching students...
        </div>
      )}

      {/* Error */}
      {isError && (
        <p className="mt-4 text-sm text-red-500">
          {error instanceof Error
            ? error.message
            : "Unable to search students."}
        </p>
      )}

      {/* Empty results */}
      {!isLoading &&
        !isError &&
        students &&
        students.length === 0 &&
        query.trim().length >= 2 && (
          <p className="mt-4 text-sm text-slate-500">
            No students found.
          </p>
        )}

      {/* Student results */}
      <div className="mt-4 space-y-3">
        {students?.map((student) => {
          const isMember = existingMemberIds.includes(student.id);
          const invitationSent = invitedStudentIds.has(student.id);

          const isSending =
            invitationMutation.isPending &&
            invitationMutation.variables === student.id;

          return (
            <div
              key={student.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 p-3"
            >
              {/* Student information */}
              <div className="flex min-w-0 items-center gap-3">
                {student.avatarUrl ? (
                  <img
                    src={student.avatarUrl}
                    alt=""
                    className="h-10 w-10 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    <Users size={18} />
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-800">
                    {student.displayName || "Unnamed student"}
                  </p>

                  <p className="truncate text-xs text-slate-500">
                    @{student.username}
                  </p>

                  {isMember && (
                    <p className="mt-1 text-xs font-medium text-green-600">
                      Already a member
                    </p>
                  )}

                  {!isMember && invitationSent && (
                    <p className="mt-1 text-xs font-medium text-blue-600">
                      Invitation sent
                    </p>
                  )}
                </div>
              </div>

              {/* Invitation action */}
              {isMember ? (
                <span className="flex shrink-0 items-center gap-1 rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
                  <Check size={14} />
                  Member
                </span>
              ) : invitationSent ? (
                <span className="flex shrink-0 items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">
                  <Clock size={14} />
                  Pending
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleInvite(student.id)}
                  disabled={isSending}
                  className="flex shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSending ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <UserPlus size={16} />
                  )}

                  {isSending ? "Sending..." : "Invite"}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Invitation error */}
      {invitationMutation.isError && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {invitationMutation.error.message}
        </p>
      )}
    </section>
  );
}
