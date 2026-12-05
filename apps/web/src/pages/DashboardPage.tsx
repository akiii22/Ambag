
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  ListTodo,
  Sparkles,
  ArrowRight,
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";
import UpcomingTasks from "../components/dashboard/UpComingTasks";
import WeeklyProgress from "../components/dashboard/WeeklyProgress";
import { useTasks } from "../hooks/useTasks";
import { useAuth } from "../context/useAuth";



export default function DashboardPage() {

  const { user } = useAuth();

  const {
  data: tasks = [],
  isLoading,
  isError,
} = useTasks();

const pendingTasks = tasks.filter(
  (task) => task.status === "todo",
).length;

const inProgressTasks = tasks.filter(
  (task) => task.status === "in_progress",
).length;

const completedTasks = tasks.filter(
  (task) => task.status === "completed",
).length;

const stats = [
  {
    title: "Pending Tasks",
    value: pendingTasks,
    description: "Tasks waiting for completion",
    icon: ListTodo,
    iconColor: "text-blue-600",
    iconBackground: "bg-blue-50",
  },
  {
    title: "In Progress",
    value: inProgressTasks,
    description: "Tasks currently being worked on",
    icon: ClipboardList,
    iconColor: "text-amber-600",
    iconBackground: "bg-amber-50",
  },
  {
    title: "Completed Tasks",
    value: completedTasks,
    description: "Great job keeping up!",
    icon: CheckCircle2,
    iconColor: "text-emerald-600",
    iconBackground: "bg-emerald-50",
  },
  {
    title: "Total Tasks",
    value: tasks.length,
    description: "All your academic tasks",
    icon: BookOpen,
    iconColor: "text-violet-600",
    iconBackground: "bg-violet-50",
  },
];

const firstName =
  user?.displayName?.trim().split(/\s+/)[0] ||
  user?.email?.split("@")[0] ||
  "Student";

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-8 p-4 sm:p-6 lg:p-8">
      {/* Welcome section */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-600">
  {new Date().toLocaleDateString("en-PH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })}
</p>

<h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
  Welcome back, {firstName}! <span>👋</span>
</h1>

          <p className="mt-2 text-sm text-slate-500">
            Here's what's happening with your academics today.
          </p>
        </div>

        <button className="flex w-fit items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700">
          <ListTodo size={18} />
          Create a task
        </button>
      </section>

      {/* AI recommendation */}
      <section className="flex flex-col gap-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-white p-3 text-blue-600 shadow-sm">
            <Sparkles size={22} />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-900">
              Make your day more productive
            </p>

            <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-600">
              You have 2 deadlines approaching. Organize your
              study time and stay ahead of your assignments.
            </p>
          </div>
        </div>

        <button className="flex shrink-0 items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800">
          Explore study planner
          <ArrowRight size={17} />
        </button>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="font-semibold text-slate-900">
            Your Overview
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            A snapshot of your academic activities
          </p>
        </div>

       {isLoading ? (
  <p className="text-sm text-slate-500">
    Loading your statistics...
  </p>
) : isError ? (
  <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
    Unable to load your task statistics.
  </p>
) : (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {stats.map((stat) => (
      <StatCard key={stat.title} {...stat} />
    ))}
  </div>
)}
      </section>

      {/* Main dashboard content */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <UpcomingTasks />
        <WeeklyProgress />
      </section>

      <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
        Stay organized. Keep learning. Keep growing.
        <span className="ml-1 font-semibold text-blue-600">
          Ambag.
        </span>
      </footer>
    </main>
  );
}
