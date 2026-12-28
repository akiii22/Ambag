
import { Trash2, Pencil, BookOpen } from "lucide-react";
import type { Subject } from "../../types/subject.types";

interface SubjectCardProps {
  subject: Subject;
  onPreview: (subject: Subject) => void;
  onEdit: (subject: Subject) => void;
  onDelete: (subjectId: string) => void;
}

const subjectThemes = [
  {
    card: "bg-blue-100",
    icon: "text-blue-700",
    text: "text-blue-900",
  },
  {
    card: "bg-emerald-100",
    icon: "text-emerald-700",
    text: "text-emerald-900",
  },
  {
    card: "bg-purple-100",
    icon: "text-purple-700",
    text: "text-purple-900",
  },
  {
    card: "bg-pink-100",
    icon: "text-pink-700",
    text: "text-pink-900",
  },
  {
    card: "bg-amber-100",
    icon: "text-amber-700",
    text: "text-amber-900",
  },
  {
    card: "bg-cyan-100",
    icon: "text-cyan-700",
    text: "text-cyan-900",
  },
];

function getSubjectTheme(subjectId: string) {
  let hash = 0;

  for (let i = 0; i < subjectId.length; i++) {
    hash = (hash * 31 + subjectId.charCodeAt(i)) | 0;
  }

  return subjectThemes[Math.abs(hash) % subjectThemes.length];
}

export default function SubjectCard({
  subject,
  onPreview,
  onEdit,
  onDelete,
}: SubjectCardProps) {
  const theme = getSubjectTheme(subject.id);

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      {/* Subject preview area */}
      <button
        type="button"
        onClick={() => onPreview(subject)}
        className={`block w-full p-5 text-left ${theme.card}`}
      >
        <div className="flex items-start justify-between">
          <div className={`rounded-xl bg-white/70 p-3 ${theme.icon}`}>
            <BookOpen size={24} />
          </div>

          <span className={`text-xs font-medium ${theme.text}`}>
            {subject._count?.tasks ?? 0} tasks
          </span>
        </div>

        <div className="mt-8">
          <h2 className={`text-lg font-bold ${theme.text}`}>
            {subject.name}
          </h2>

          <p className={`mt-1 line-clamp-2 text-sm opacity-80 ${theme.text}`}>
            {subject.description || "No description provided."}
          </p>
        </div>

        <p className={`mt-4 text-xs font-medium ${theme.text}`}>
          View subject tasks →
        </p>
      </button>

      {/* Subject actions */}
      <div className="flex items-center justify-end gap-1 border-t border-slate-100 px-4 py-2">
        <button
          type="button"
          onClick={() => onEdit(subject)}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
          aria-label={`Edit ${subject.name}`}
          title="Edit subject"
        >
          <Pencil size={18} />
        </button>

        <button
          type="button"
          onClick={() => onDelete(subject.id)}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
          aria-label={`Delete ${subject.name}`}
          title="Delete subject"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </article>
  );
}
