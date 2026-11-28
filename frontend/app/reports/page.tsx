"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Report, API_BASE } from "../types";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

export default function Reports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewDate, setViewDate] = useState(new Date());
  const [selected, setSelected] = useState<Report | null>(null);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/reports/list`);
        const data = await response.json();
        setReports(data ?? []);
      } catch (e) {
        console.error("一覧の取得に失敗しました", e);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const firstDayWeek = firstDay.getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    const days: (number | null)[] = [];
    for (let i = 0; i < firstDayWeek; i++) days.push(null);
    for (let d = 1; d <= lastDate; d++) days.push(d);
    return days;
  }, [year, month]);

  const reportsByDate = useMemo(() => {
    const map: Record<string, Report[]> = {};
    for (const r of reports) {
      const key = r.ReportDate.slice(0, 10);
      if (!map[key]) map[key] = [];
      map[key].push(r);
    }
    return map;
  }, [reports]);

  const toDateKey = (day: number) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const todayKey = new Date().toISOString().slice(0, 10);

  const goToPrevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const goToNextMonth = () => setViewDate(new Date(year, month + 1, 1));

  return (
    <div className="min-h-screen bg-stone-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-stone-900">過去の日報</h1>
          <Link
            href="/"
            className="inline-block mt-2 text-base text-teal-800 underline underline-offset-2 hover:text-teal-900"
          >
            日報を書く
          </Link>
        </div>

        {/* カレンダー */}
        <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={goToPrevMonth}
              className="w-8 h-8 flex items-center justify-center rounded-md text-lg text-stone-500 hover:bg-stone-100 transition"
              aria-label="前の月"
            >
              ‹
            </button>
            <p className="text-lg font-bold text-stone-900">
              {year}年{month + 1}月
            </p>
            <button
              onClick={goToNextMonth}
              className="w-8 h-8 flex items-center justify-center rounded-md text-lg text-stone-500 hover:bg-stone-100 transition"
              aria-label="次の月"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAYS.map((weekday) => (
              <div
                key={weekday}
                className="text-center text-xs text-stone-400 font-medium pb-1"
              >
                {weekday}
              </div>
            ))}

            {calendarDays.map((day, index) => {
              if (day === null) {
                return <div key={index} />;
              }
              const dateKey = toDateKey(day);
              const dayReports = reportsByDate[dateKey] ?? [];
              const isToday = dateKey === todayKey;

              return (
                <div
                  key={index}
                  className={`min-h-[84px] rounded-md border p-1.5 flex flex-col gap-1 ${
                    dayReports.length > 0
                      ? "bg-teal-50 border-teal-200"
                      : "bg-stone-50 border-stone-200"
                  }`}
                >
                  <span
                    className={`text-xs ${
                      isToday
                        ? "inline-flex items-center justify-center w-5 h-5 rounded-full bg-teal-800 text-white"
                        : "text-stone-500"
                    }`}
                  >
                    {day}
                  </span>
                  <div className="flex flex-col gap-0.5 overflow-hidden">
                    {dayReports.map((r) => (
                      <button
                        key={r.ID}
                        onClick={() => setSelected(r)}
                        className={`text-left text-[11px] leading-tight truncate px-1 py-0.5 rounded transition ${
                          selected?.ID === r.ID
                            ? "bg-teal-800 text-white"
                            : "bg-white text-teal-900 hover:bg-teal-100 border border-teal-200"
                        }`}
                      >
                        {r.Name}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 選択した日報の詳細 */}
        {selected && (
          <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8">
            <div className="flex justify-between items-baseline mb-5">
              <div>
                <p className="text-lg font-bold text-stone-900">{selected.Name}</p>
                <p className="text-sm text-stone-500">
                  {selected.ReportDate.slice(0, 10)}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="text-sm text-stone-400 hover:text-stone-600"
              >
                閉じる
              </button>
            </div>
            <div className="space-y-4 text-sm text-stone-700">
              <div>
                <p className="text-stone-400 mb-1">本日終わらせる予定だった業務</p>
                <p className="whitespace-pre-wrap">{selected.TodayTask || "-"}</p>
              </div>
              <div>
                <p className="text-stone-400 mb-1">明日予定している業務</p>
                <p className="whitespace-pre-wrap">{selected.TomorrowTask || "-"}</p>
              </div>
              <div>
                <p className="text-stone-400 mb-1">現在困っていること</p>
                <p className="whitespace-pre-wrap">{selected.Problem || "-"}</p>
              </div>
              <div>
                <p className="text-stone-400 mb-1">解決したこと</p>
                <p className="whitespace-pre-wrap">{selected.Resolved || "-"}</p>
              </div>
            </div>
          </div>
        )}

        {!selected && !loading && (
          <p className="text-center text-sm text-stone-400 py-8">
            カレンダー上の名前をクリックすると、日報が表示されます
          </p>
        )}

        {loading && (
          <p className="text-center text-sm text-stone-400 py-8">読み込み中...</p>
        )}
      </div>
    </div>
  );
}