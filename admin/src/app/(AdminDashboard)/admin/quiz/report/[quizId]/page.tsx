"use client";

import React, { useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  useGetQuizStudentReportQuery,
  useGetQuizExportDataQuery,
} from "@/redux/features/quiz/quizReport";
import LoadingState from "@/components/shared/LoadingState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Download,
  Search,
  Trophy,
  Users,
  BarChart2,
  TrendingUp,
  Eye,
  RefreshCw,
  Medal,
} from "lucide-react";
import Link from "next/link";
import * as XLSX from "xlsx";

export default function QuizDetailReport() {
  const { quizId } = useParams();
  const router = useRouter();

  const { data: reportRes, isLoading } = useGetQuizStudentReportQuery(
    quizId as string
  );
  const { data: exportRes, isLoading: exportLoading } =
    useGetQuizExportDataQuery(quizId as string);

  const report = reportRes?.data;
  const students: any[] = report?.students || [];
  const questionCount: number = report?.questionCount || 1;
  const quiz = report?.quiz;

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("rank");
  const [resultFilter, setResultFilter] = useState("all");

  const filtered = useMemo(() => {
    let list = [...students];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.name?.toLowerCase().includes(q) ||
          s.email?.toLowerCase().includes(q)
      );
    }

    if (resultFilter === "pass")
      list = list.filter((s) => s.bestScore / questionCount >= 0.7);
    if (resultFilter === "fail")
      list = list.filter((s) => s.bestScore / questionCount < 0.7);

    if (sortBy === "rank")
      list.sort((a, b) => b.bestScore - a.bestScore);
    if (sortBy === "attempts")
      list.sort((a, b) => b.attemptCount - a.attemptCount);
    if (sortBy === "latest")
      list.sort(
        (a, b) =>
          new Date(b.lastAttemptAt).getTime() -
          new Date(a.lastAttemptAt).getTime()
      );
    if (sortBy === "name")
      list.sort((a, b) => a.name?.localeCompare(b.name));

    return list;
  }, [students, search, sortBy, resultFilter, questionCount]);

  // ── Excel Export ────────────────────────────────────────────────────────────
  const handleExport = () => {
    if (!exportRes?.data?.rows) return;
    const rows = exportRes.data.rows;

    const wsData = [
      // Header row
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
      // Data rows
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

    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Column widths
    ws["!cols"] = [
      { wch: 5 },
      { wch: 22 },
      { wch: 28 },
      { wch: 28 },
      { wch: 8 },
      { wch: 14 },
      { wch: 14 },
      { wch: 8 },
      { wch: 22 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Quiz Report");
    XLSX.writeFile(
      wb,
      `quiz-report-${quiz?.title?.replace(/\s+/g, "-") || quizId}.xlsx`
    );
  };

  if (isLoading) return <LoadingState message="Loading report..." />;

  const passCount = students.filter(
    (s) => s.bestScore / questionCount >= 0.7
  ).length;
  const totalAttempts = students.reduce((s, st) => s + st.attemptCount, 0);
  const avgBest =
    students.length > 0
      ? (
          students.reduce((s, st) => s + st.bestScore, 0) / students.length
        ).toFixed(1)
      : 0;

  return (
    <section className="p-6 max-w-7xl mx-auto">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div className="flex items-start gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.back()}
            className="mt-1"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{quiz?.title || "Quiz Report"}</h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-sm text-gray-500">
                {quiz?.timer} min
              </span>
              <span className="text-gray-300">•</span>
              <Badge
                variant="outline"
                className={
                  quiz?.isPublished
                    ? "text-green-700 border-green-300"
                    : "text-yellow-700 border-yellow-300"
                }
              >
                {quiz?.isPublished ? "Published" : "Draft"}
              </Badge>
              <span className="text-gray-300">•</span>
              <span className="text-sm text-gray-500">
                {questionCount} questions
              </span>
            </div>
          </div>
        </div>

        {/* Export button */}
        <Button
          onClick={handleExport}
          disabled={exportLoading || !exportRes}
          className="gap-2 bg-green-600 hover:bg-green-700"
        >
          <Download className="w-4 h-4" />
          Export Excel
        </Button>
      </div>

      {/* ── Stats cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={<Users className="w-5 h-5 text-blue-500" />}
          label="Total Students"
          value={students.length}
          bg="bg-blue-50"
        />
        <StatCard
          icon={<RefreshCw className="w-5 h-5 text-purple-500" />}
          label="Total Attempts"
          value={totalAttempts}
          bg="bg-purple-50"
        />
        <StatCard
          icon={<Trophy className="w-5 h-5 text-yellow-500" />}
          label="Avg Best Score"
          value={`${avgBest} / ${questionCount}`}
          bg="bg-yellow-50"
        />
        <StatCard
          icon={<TrendingUp className="w-5 h-5 text-green-500" />}
          label="Pass Rate"
          value={
            students.length
              ? `${((passCount / students.length) * 100).toFixed(1)}%`
              : "0%"
          }
          bg="bg-green-50"
        />
      </div>

      {/* ── Pass/Fail visual bar ── */}
      {students.length > 0 && (
        <div className="mb-6 bg-white border rounded-xl p-4">
          <div className="flex justify-between text-xs text-gray-500 mb-2">
            <span>Pass ({passCount})</span>
            <span>Fail ({students.length - passCount})</span>
          </div>
          <div className="w-full h-3 rounded-full bg-red-100 overflow-hidden">
            <div
              className="h-full bg-green-500 rounded-full transition-all"
              style={{
                width: `${(passCount / students.length) * 100}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* ── Filters ── */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search student name or email..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={resultFilter} onValueChange={setResultFilter}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Result" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="pass">Pass</SelectItem>
            <SelectItem value="fail">Fail</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="rank">Best Score</SelectItem>
            <SelectItem value="attempts">Most Attempts</SelectItem>
            <SelectItem value="latest">Latest Attempt</SelectItem>
            <SelectItem value="name">Name A–Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* ── Leaderboard table ── */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          No students found.
        </div>
      ) : (
        <div className="rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {[
                    "Rank",
                    "Student",
                    "Best Score",
                    "% Score",
                    "Result",
                    "Attempts",
                    "Last Attempt",
                    "Detail",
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
                {filtered.map((student: any, i: number) => {
                  const pct = +((student.bestScore / questionCount) * 100).toFixed(1);
                  const passed = pct >= 70;

                  return (
                    <tr
                      key={student._id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      {/* Rank */}
                      <td className="px-4 py-3">
                        <RankBadge rank={i + 1} />
                      </td>

                      {/* Student info */}
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-800">
                          {student.name}
                        </p>
                        <p className="text-xs text-gray-400">
                          {student.email}
                        </p>
                      </td>

                      {/* Best score */}
                      <td className="px-4 py-3 font-semibold">
                        {student.bestScore} / {questionCount}
                      </td>

                      {/* Percentage bar */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                passed ? "bg-green-500" : "bg-red-400"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-600">
                            {pct}%
                          </span>
                        </div>
                      </td>

                      {/* Result */}
                      <td className="px-4 py-3">
                        <Badge
                          className={
                            passed
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }
                          variant="outline"
                        >
                          {passed ? "Pass" : "Fail"}
                        </Badge>
                      </td>

                      {/* Attempt count */}
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1">
                          <RefreshCw className="w-3 h-3 text-gray-400" />
                          {student.attemptCount}
                        </span>
                      </td>

                      {/* Last attempt date */}
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {new Date(student.lastAttemptAt).toLocaleDateString(
                          "en-US",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </td>

                      {/* View detail */}
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/quiz/report/${quizId}/student/${student._id}`}
                          className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-medium"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Detail
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-gray-50 border-t text-xs text-gray-400">
            Showing {filtered.length} of {students.length} students
          </div>
        </div>
      )}
    </section>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function StatCard({
  icon,
  label,
  value,
  bg,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  bg: string;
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

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1)
    return (
      <span className="inline-flex items-center gap-1 text-yellow-600 font-bold">
        <Medal className="w-4 h-4 fill-yellow-400" />1
      </span>
    );
  if (rank === 2)
    return (
      <span className="inline-flex items-center gap-1 text-gray-500 font-bold">
        <Medal className="w-4 h-4 fill-gray-300" />2
      </span>
    );
  if (rank === 3)
    return (
      <span className="inline-flex items-center gap-1 text-orange-600 font-bold">
        <Medal className="w-4 h-4 fill-orange-300" />3
      </span>
    );
  return <span className="text-gray-400 pl-1">{rank}</span>;
}