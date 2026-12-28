
import { useState } from "react";
import { Plus, BookOpen, X, Trash2 } from "lucide-react";

import {
  useSubjects,
  useDeleteSubject,
} from "../hooks/useSubjects";

import type { Subject } from "../types/subject.types";

import SubjectCard from "../components/subjects/SubjectCard";
import SubjectPreviewModal from "../components/subjects/SubjectPreviewModal";
import CreateSubjectForm from "../components/subjects/CreateSubjectForm";
import EditSubjectForm from "../components/subjects/EditSubjectForm";
import CreateTaskForm from "../components/tasks/CreateTaskForm";

export default function SubjectsPage() {
  const {
    data: subjects = [],
    isLoading,
    isError,
    error,
  } = useSubjects();

  const deleteSubject = useDeleteSubject();

  // Modal states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);

  const [subjectToPreview, setSubjectToPreview] =
    useState<Subject | null>(null);

  const [subjectToEdit, setSubjectToEdit] =
    useState<Subject | null>(null);

  const [subjectToDelete, setSubjectToDelete] =
    useState<Subject | null>(null);

  // Subject automatically assigned to a new task
  const [taskSubjectId, setTaskSubjectId] =
    useState<string | null>(null);

  const handleDelete = async () => {
    if (!subjectToDelete) return;

    try {
      await deleteSubject.mutateAsync(subjectToDelete.id);

      setSubjectToDelete(null);

      if (subjectToPreview?.id === subjectToDelete.id) {
        setSubjectToPreview(null);
      }
    } catch {
      // Display the mutation error in the confirmation modal.
    }
  };

  // Open Create Task with the selected subject
  const handleAddTask = () => {
    if (!subjectToPreview) return;

    setTaskSubjectId(subjectToPreview.id);
    setSubjectToPreview(null);
    setIsCreateTaskOpen(true);
  };

  const closeTaskModal = () => {
    setIsCreateTaskOpen(false);
    setTaskSubjectId(null);
  };

  return (
    <main className="p-6 lg:p-8">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Subjects
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and organize your academic subjects.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Add subject
        </button>
      </div>

      {/* Subject count */}
      <div className="mt-8">
        <p className="text-sm text-slate-500">
          {subjects.length}{" "}
          {subjects.length === 1 ? "subject" : "subjects"} registered
        </p>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="mt-8 text-center text-sm text-slate-500">
          Loading subjects...
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
          {error instanceof Error
            ? error.message
            : "Unable to load subjects. Please try again."}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && subjects.length === 0 && (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <BookOpen size={26} />
          </div>

          <h2 className="mt-4 font-semibold text-slate-900">
            No subjects yet
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Add your first subject to start organizing your academic tasks.
          </p>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Create your first subject
          </button>
        </div>
      )}

      {/* Subject cards */}
      {!isLoading && !isError && subjects.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              onPreview={setSubjectToPreview}
              onEdit={setSubjectToEdit}
              onDelete={() => setSubjectToDelete(subject)}
            />
          ))}
        </div>
      )}

      {/* Subject preview */}
      {subjectToPreview && (
        <SubjectPreviewModal
          subject={subjectToPreview}
          onClose={() => setSubjectToPreview(null)}
          onAddTask={handleAddTask}
        />
      )}

      {/* Create subject modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Create subject
              </h2>

              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close create subject modal"
              >
                <X size={20} />
              </button>
            </div>

            <CreateSubjectForm
              onSuccess={() => setIsCreateOpen(false)}
              onCancel={() => setIsCreateOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Edit subject modal */}
      {subjectToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Edit subject
              </h2>

              <button
                type="button"
                onClick={() => setSubjectToEdit(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close edit subject modal"
              >
                <X size={20} />
              </button>
            </div>

            <EditSubjectForm
              subject={subjectToEdit}
              onSuccess={() => setSubjectToEdit(null)}
              onCancel={() => setSubjectToEdit(null)}
            />
          </div>
        </div>
      )}

      {/* Create task modal */}
      {isCreateTaskOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Create task
              </h2>

              <button
                type="button"
                onClick={closeTaskModal}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close create task modal"
              >
                <X size={20} />
              </button>
            </div>

            <CreateTaskForm
              initialSubjectId={taskSubjectId ?? undefined}
              onSuccess={closeTaskModal}
              onCancel={closeTaskModal}
            />
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {subjectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-red-50 p-3 text-red-600">
                <Trash2 size={22} />
              </div>

              <h2 className="text-lg font-semibold text-slate-900">
                Delete subject?
              </h2>
            </div>

            <p className="mt-4 text-sm text-slate-500">
              Are you sure you want to delete{" "}
              <strong className="text-slate-700">
                {subjectToDelete.name}
              </strong>
              ? Its associated tasks will remain in your task list without a subject.
            </p>

            {deleteSubject.isError && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {deleteSubject.error instanceof Error
                  ? deleteSubject.error.message
                  : "Unable to delete subject. Please try again."}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSubjectToDelete(null)}
                disabled={deleteSubject.isPending}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteSubject.isPending}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleteSubject.isPending
                  ? "Deleting..."
                  : "Delete subject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
