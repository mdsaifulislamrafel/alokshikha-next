"use client";

import React, { useState, useMemo } from "react";
import {
  useGetQuizOverviewQuery,
  useGetAllUsersExportQuery,
} from "@/redux/features/quiz/quizReport";
import LoadingState from "@/components/shared/LoadingState";
import EmptyState from "@/components/shared/EmptyState";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart2,
  Users,
  Trophy,
  TrendingUp,
  Search,
  ChevronRight,
  Eye,
  BookOpen,
  Download,
  FileSpreadsheet,
} from "lucide-react";
import Link from "next/link";
import * as XLSX from "xlsx";
import toast from "react-hot-toast";

export default function AdminQuizReport() {
  const { data: res, isLoading } = useGetQuizOverviewQuery();
  // Export-all data — fetch silently in background
  const { data: exportAllRes, isLoading: exportAllLoading } =
    useGetAllUsersExportQuery();

  const quizzes = res?.data || [];

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("attempts");

  const filtered = useMemo(() => {
    let list = [...quizzes];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (quiz: any) =>
          quiz.title.toLowerCase().includes(q) ||
          quiz.categoryId?.name?.toLowerCase().includes(q)
      );
    }
    if (statusFilter === "published")
      list = list.filter((q: any) => q.isPublished);
    if (statusFilter === "draft")
      list = list.filter((q: any) => !q.isPublished);
    if (sortBy === "attempts")
      list.sort((a: any, b: any) => b.stats.totalAttempts - a.stats.totalAttempts);
    if (sortBy === "students")
      list.sort((a: any, b: any) => b.stats.uniqueStudents - a.stats.uniqueStudents);
    if (sortBy === "passrate")
      list.sort((a: any, b: any) => b.stats.passRate - a.stats.passRate);
    if (sortBy === "avgscore")
      list.sort((a: any, b: any) => b.stats.avgScore - a.stats.avgScore);
    return list;
  }, [quizzes, search, statusFilter, sortBy]);

  const totalAttempts = quizzes.reduce(
    (s: number, q: any) => s + q.stats.totalAttempts,
    0
  );
  const totalStudents = quizzes.reduce(
    (s: number, q: any) => s + (q.stats.uniqueStudents || 0),
    0
  );
  const avgPassRate =
    quizzes.length > 0
      ? (
          quizzes.reduce((s: number, q: any) => s + q.stats.passRate, 0) /
          quizzes.length
        ).toFixed(1)
      : "0";

  // ── Export ALL users across ALL quizzes ─────────────────────────────────────
  const handleExportAll = () => {
    const rows = exportAllRes?.data?.rows;
    if (!rows || rows.length === 0) {
      toast.error("No data to export");
      return;
    }

    // Sheet 1: All attempts (flat list)
    const allAttemptsData = [
      [
        "S.No",
        "Student Name",
        "Email",
        "Quiz Title",
        "Score",
        "Total Questions",
        "Percentage (%)",
        "Result",
        "Attempt Date",
      ],
      ...rows.map((r: any) => [
        r.sNo,
        r.studentName,
        r.studentEmail,
        r.quizTitle,
        r.score,
        r.totalQuestions,
        r.percentage,
        r.result,
        r.attemptDate,
      ]),
    ];

    // Sheet 2: Summary — unique students with best score per quiz
    type SummaryRow = {
      name: string;
      email: string;
      quiz: string;
      bestScore: number;
      total: number;
      bestPct: number;
      attempts: number;
      result: string;
    };
    const summaryMap: Record<string, SummaryRow> = {};
    rows.forEach((r: any) => {
      const key = `${r.studentEmail}__${r.quizTitle}`;
      if (!summaryMap[key]) {
        summaryMap[key] = {
          name: r.studentName,
          email: r.studentEmail,
          quiz: r.quizTitle,
          bestScore: r.score,
          total: r.totalQuestions,
          bestPct: r.percentage,
          attempts: 1,
          result: r.result,
        };
      } else {
        summaryMap[key].attempts += 1;
        if (r.score > summaryMap[key].bestScore) {
          summaryMap[key].bestScore = r.score;
          summaryMap[key].bestPct = r.percentage;
          summaryMap[key].result = r.result;
        }
      }
    });

    const summaryRows = Object.values(summaryMap);
    summaryRows.sort((a, b) => b.bestPct - a.bestPct);

    const summaryData = [
      [
        "S.No",
        "Student Name",
        "Email",
        "Quiz Title",
        "Best Score",
        "Total Questions",
        "Best %",
        "Result",
        "Total Attempts",
      ],
      ...summaryRows.map((r, i) => [
        i + 1,
        r.name,
        r.email,
        r.quiz,
        r.bestScore,
        r.total,
        r.bestPct,
        r.result,
        r.attempts,
      ]),
    ];

    // Sheet 3: Quiz-wise summary
    type QuizSummary = {
      quiz: string;
      students: Set<string>;
      attempts: number;
      totalScore: number;
      pass: number;
    };
    const quizSummaryMap: Record<string, QuizSummary> = {};
    rows.forEach((r: any) => {
      if (!quizSummaryMap[r.quizTitle]) {
        quizSummaryMap[r.quizTitle] = {
          quiz: r.quizTitle,
          students: new Set(),
          attempts: 0,
          totalScore: 0,
          pass: 0,
        };
      }
      quizSummaryMap[r.quizTitle].students.add(r.studentEmail);
      quizSummaryMap[r.quizTitle].attempts += 1;
      quizSummaryMap[r.quizTitle].totalScore += r.score;
      if (r.result === "Pass") quizSummaryMap[r.quizTitle].pass += 1;
    });

    const quizSummaryData = [
      [
        "Quiz Title",
        "Unique Students",
        "Total Attempts",
        "Avg Score (%)",
        "Pass Count",
        "Fail Count",
        "Pass Rate (%)",
      ],
      ...Object.values(quizSummaryMap).map((q) => [
        q.quiz,
        q.students.size,
        q.attempts,
        q.attempts > 0
          ? +((q.totalScore / q.attempts)).toFixed(1)
          : 0,
        q.pass,
        q.attempts - q.pass,
        q.attempts > 0
          ? +((q.pass / q.attempts) * 100).toFixed(1)
          : 0,
      ]),
    ];

    // Build workbook with 3 sheets
    const wb = XLSX.utils.book_new();

    const ws1 = XLSX.utils.aoa_to_sheet(allAttemptsData);
    ws1["!cols"] = [
      { wch: 5 }, { wch: 22 }, { wch: 28 }, { wch: 28 },
      { wch: 8 }, { wch: 14 }, { wch: 14 }, { wch: 8 }, { wch: 22 },
    ];

    const ws2 = XLSX.utils.aoa_to_sheet(summaryData);
    ws2["!cols"] = [
      { wch: 5 }, { wch: 22 }, { wch: 28 }, { wch: 28 },
      { wch: 10 }, { wch: 14 }, { wch: 10 }, { wch: 8 }, { wch: 14 },
    ];

    const ws3 = XLSX.utils.aoa_to_sheet(quizSummaryData);
    ws3["!cols"] = [
      { wch: 30 }, { wch: 16 }, { wch: 14 }, { wch: 14 },
      { wch: 12 }, { wch: 12 }, { wch: 12 },
    ];

    XLSX.utils.book_append_sheet(wb, ws1, "All Attempts");
    XLSX.utils.book_append_sheet(wb, ws2, "Student Summary");
    XLSX.utils.book_append_sheet(wb, ws3, "Quiz Summary");

    const date = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `all-students-quiz-report-${date}.xlsx`);
    toast.success(`Exported ${rows.length} records successfully!`);
  };

  if (isLoading) return <LoadingState message="Loading report..." />;

  return (
    <section className="p-6 max-w-7xl mx-auto">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">Quiz Reports</h1>
          <p className="text-sm text-gray-500 mt-1">
            Overview of all quizzes and student performance
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* ── Export All Students Button ── */}
          <Button
            onClick={handleExportAll}
            disabled={exportAllLoading || !exportAllRes}
            className="gap-2 bg-green-600 hover:bg-green-700"
          >
            {exportAllLoading ? (
              <>
                <FileSpreadsheet className="w-4 h-4 animate-pulse" />
                Preparing...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Export All Students
              </>
            )}
          </Button>

          <Link href="/admin/quiz">
            <Button variant="outline" size="sm" className="gap-2">
              <BookOpen className="w-4 h-4" />
              Manage Quizzes
            </Button>
          </Link>
        </div>
      </div>

      {/* Export info badge */}
      {exportAllRes?.data?.totalAttempts > 0 && (
        <div className="mb-4 flex items-center gap-2 text-sm text-gray-500 bg-green-50 border border-green-200 rounded-lg px-4 py-2 w-fit">
          <FileSpreadsheet className="w-4 h-4 text-green-600" />
          <span>
            <strong className="text-green-700">
              {exportAllRes.data.totalAttempts}
            </strong>{" "}
            attempt records ready to export — 3 sheets (All Attempts, Student
            Summary, Quiz Summary)
          </span>
        </div>
      )}

      {/* ── Summary Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <SummaryCard
          icon={<BookOpen className="w-5 h-5 text-blue-500" />}
          label="Total Quizzes"
          value={quizzes.length}
          bg="bg-blue-50"
        />
        <SummaryCard
          icon={<BarChart2 className="w-5 h-5 text-purple-500" />}
          label="Total Attempts"
          value={totalAttempts}
          bg="bg-purple-50"
        />
        <SummaryCard
          icon={<Users className="w-5 h-5 text-green-500" />}
          label="Unique Students"
          value={totalStudents}
          bg="bg-green-50"
        />
        <SummaryCard
          icon={<TrendingUp className="w-5 h-5 text-yellow-500" />}
          label="Avg Pass Rate"
          value={`${avgPassRate}%`}
          bg="bg-yellow-50"
        />
      </div>

      {/* ── Filters ── */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search quiz or category..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="attempts">Most Attempts</SelectItem>
            <SelectItem value="students">Most Students</SelectItem>
            <SelectItem value="passrate">Pass Rate</SelectItem>
            <SelectItem value="avgscore">Avg Score</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* ── Quiz Table ── */}
      {filtered.length === 0 ? (
        <EmptyState message="No quizzes found" />
      ) : (
        <div className="rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {[
                    "#", "Quiz Title", "Category", "Status",
                    "Students", "Attempts", "Avg Score", "Pass Rate", "Action",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((quiz: any, i: number) => (
                  <tr key={quiz._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800 max-w-48 truncate">
                        {quiz.title}
                      </div>
                      <div className="text-xs text-gray-400">{quiz.timer} min</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {quiz.categoryId?.name || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={
                          quiz.isPublished
                            ? "text-green-700 border-green-300"
                            : "text-yellow-700 border-yellow-300"
                        }
                      >
                        {quiz.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3 text-gray-400" />
                        {quiz.stats.uniqueStudents}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1">
                        <BarChart2 className="w-3 h-3 text-gray-400" />
                        {quiz.stats.totalAttempts}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium">{quiz.stats.avgScore}</td>
                    <td className="px-4 py-3">
                      <PassRatePill rate={quiz.stats.passRate} />
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/quiz/report/${quiz._id}`}
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-medium"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                        <ChevronRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function SummaryCard({
  icon, label, value, bg,
}: {
  icon: React.ReactNode; label: string; value: string | number; bg: string;
}) {
  return (
    <div className={`${bg} rounded-xl p-4 flex items-center gap-3`}>
      <div className="shrink-0">{icon}</div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
}

function PassRatePill({ rate }: { rate: number }) {
  const color =
    rate >= 70
      ? "bg-green-100 text-green-700"
      : rate >= 40
      ? "bg-yellow-100 text-yellow-700"
      : "bg-red-100 text-red-700";
  return (
    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${color}`}>
      {rate}%
    </span>
  );
}