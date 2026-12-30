
import { Users, FolderKanban, ArrowRight } from "lucide-react";
import type { Group } from "../../types/group.types";

interface GroupCardProps {
  group: Group;
  onClick?: (group: Group) => void;
}

export default function GroupCard({
  group,
  onClick,
}: GroupCardProps) {
  const role = group.memberships[0]?.role ?? "member";

  return (
    <button
      type="button"
      onClick={() => onClick?.(group)}
      className="w-full rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
          <Users size={22} />
        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600">
          {role}
        </span>
      </div>

      <h3 className="mt-4 font-semibold text-slate-900">
        {group.name}
      </h3>

      <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-500">
        {group.description || "No group description provided."}
      </p>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div className="flex items-center gap-4 text-sm text-slate-500">
          <span className="flex items-center gap-1.5">
            <Users size={16} />
            {group._count.memberships}
          </span>

          <span className="flex items-center gap-1.5">
            <FolderKanban size={16} />
            {group._count.tasks}
          </span>
        </div>

        <ArrowRight
          size={18}
          className="text-slate-400 transition group-hover:text-blue-600"
        />
      </div>
    </button>
  );
}
