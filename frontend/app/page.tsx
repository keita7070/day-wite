"use client";

import { useState } from "react";
import Link from "next/link";
import { API_BASE } from "./types";

export default function Home() {
  const [name, setName] = useState("");
  const [reportDate, setReportDate] = useState("");
  const [todayTask, setTodayTask] = useState("");
  const [tomorrowTask, setTomorrowTask] = useState("");
  const [problem, setProblem] = useState("");
  const [resolved, setResolved] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handlesubmit = async () => {
    setError("");

    if (!name || !reportDate) {
      setError("名前と対象日を入力してください");
      return;
    }

    setSubmitting(true);
    setSubmitted(false);

    try {
      const reportData = {
        Name: name,
        ReportDate: new Date(reportDate).toISOString(),
        TodayTask: todayTask,
        TomorrowTask: tomorrowTask,
        Problem: problem,
        Resolved: resolved,
      };

      const response = await fetch(`${API_BASE}/api/reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reportData),
      });

      if (!response.ok) {
        throw new Error("failed");
      }

      setSubmitted(true);
      setName("");
      setReportDate("");
      setTodayTask("");
      setTomorrowTask("");
      setProblem("");
      setResolved("");
    } catch {
      setError("投稿に失敗しました。しばらくしてからもう一度お試しください。");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full border border-stone-300 rounded-md px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-teal-800 focus:border-teal-800 transition";
  const labelClass = "block text-sm font-medium text-stone-700 mb-1.5";

  return (
    <div className="min-h-screen bg-stone-50 py-12 px-4">
      <div className="max-w-xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-stone-900">日報を書く</h1>
          <Link
            href="/reports"
            className="inline-block mt-2 text-base text-teal-800 underline underline-offset-2 hover:text-teal-900"
          >
            過去の日報を見る
          </Link>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>名前</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="山田太郎"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>対象日</label>
              <input
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>本日終わらせる予定だった業務</label>
            <textarea
              value={todayTask}
              onChange={(e) => setTodayTask(e.target.value)}
              rows={3}
              placeholder="終わったか、終わらなかった場合はその原因も書いてください"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>明日予定している業務</label>
            <textarea
              value={tomorrowTask}
              onChange={(e) => setTomorrowTask(e.target.value)}
              rows={3}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>現在困っていること</label>
            <textarea
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              rows={3}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>解決したこと</label>
            <textarea
              value={resolved}
              onChange={(e) => setResolved(e.target.value)}
              rows={3}
              className={inputClass}
            />
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center gap-4 pt-2">
            <button
              onClick={handlesubmit}
              disabled={submitting}
              className="bg-teal-800 text-white px-6 py-2 rounded-md hover:bg-teal-900 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? "送信中..." : "送信する"}
            </button>
            {submitted && (
              <p className="text-teal-800 text-sm">送信が完了しました</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}