export interface Report {
  ID: number;
  Name: string;
  ReportDate: string;
  TodayTask: string;
  TomorrowTask: string;
  Problem: string;
  Resolved: string;
  CreatedAt: string;
}

export const API_BASE = "http://localhost:3000";