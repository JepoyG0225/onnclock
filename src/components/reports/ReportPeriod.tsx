"use client";
import { createContext, useContext } from "react";
export const ReportPeriod = createContext<{
  month: number;
  year: number;
  onChange?: (month: number, year: number) => void;
} | null>(null);
export const useReportPeriod = () => useContext(ReportPeriod);
