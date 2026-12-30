import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';
import { extractApiError } from '../services/apiClient';
import { scanService } from '../services/scanService';
import { useToast } from '../store/ToastContext';
import type { MonthlyReportResponse } from '../types/api';

function buildLast12Months(): Array<{ label: string; value: string }> {
  const result: Array<{ label: string; value: string }> = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    result.push({ label, value });
  }
  return result;
}

export const ReportsPage: React.FC = () => {
  const months = useMemo(() => buildLast12Months(), []);
  const [selectedMonth, setSelectedMonth] = useState(months[0].value);
  const [report, setReport] = useState<MonthlyReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    const loadReport = async () => {
      setLoading(true);
      try {
        const res = await scanService.getMonthlyReport(selectedMonth);
        if (active && res.status) {
          setReport(res);
        }
      } catch (err) {
        if (active) showToast(extractApiError(err, 'Failed to load monthly report.'), 'error');
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadReport();
    return () => {
      active = false;
    };
  }, [selectedMonth, showToast]);

  const safe = report?.risk_distribution.safe ?? 0;
  const moderate = report?.risk_distribution.moderate ?? 0;
  const dangerous = report?.risk_distribution.dangerous ?? 0;
  const distTotal = Math.max(1, safe + moderate + dangerous);

  const insight =
    dangerous > 0
      ? {
          title: 'High-Risk Ingredients Detected',
          desc: `You encountered ${dangerous} dangerous ingredient(s) this month. Review safer alternatives before repurchasing.`,
          danger: true,
        }
      : moderate > 0
        ? {
            title: 'Mostly Safe With Moderate Caution',
            desc: `${moderate} moderate-risk ingredient(s) appeared in your scans. Keep consumption balanced.`,
            danger: false,
          }
        : {
            title: 'Great Pregnancy Safety Streak',
            desc: 'No dangerous ingredients recorded in your saved scans for this month.',
            danger: false,
          };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Monthly Safety Report</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track ingredient exposure and scan trends over time
          </p>
        </div>

        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          aria-label="Select month"
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#F48FB1]/50"
        >
          {months.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
          <Skeleton className="h-48" />
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Total Scans</p>
              <p className="text-3xl font-extrabold text-slate-900 mt-1">
                {report?.total_scans ?? 0}
              </p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">
                Total Ingredients Checked
              </p>
              <p className="text-3xl font-extrabold text-slate-900 mt-1">
                {report?.total_ingredients ?? 0}
              </p>
            </Card>
          </div>

          {/* Insight Banner */}
          <Card
            className={
              insight.danger
                ? 'border-rose-200 bg-rose-50/50'
                : 'border-emerald-200 bg-emerald-50/50'
            }
          >
            <div className="flex items-start gap-3">
              {insight.danger ? (
                <ShieldAlert className="h-6 w-6 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <div>
                <h2 className="text-base font-bold text-slate-900">{insight.title}</h2>
                <p className="text-sm text-slate-700 mt-0.5">{insight.desc}</p>
              </div>
            </div>
          </Card>

          {/* Risk Distribution */}
          <Card className="space-y-4">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <BarChart3 className="h-5 w-5 text-[#EC407A]" />
              <h2>Risk Distribution</h2>
            </div>

            {[
              { label: 'Safe', count: safe, barClass: 'bg-emerald-500' },
              { label: 'Moderate', count: moderate, barClass: 'bg-amber-400' },
              { label: 'Dangerous', count: dangerous, barClass: 'bg-rose-500' },
            ].map((row) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>{row.label}</span>
                  <span>{row.count}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${row.barClass}`}
                    style={{ width: `${Math.round((row.count / distTotal) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </Card>

          {/* Most Frequent Ingredients */}
          <Card className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Most Frequent Ingredients</h2>
            {!report?.most_frequent_ingredients?.length ? (
              <p className="text-sm text-slate-500 py-4">
                No ingredient frequency data for this month yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {report.most_frequent_ingredients.map((item) => (
                  <div
                    key={item.ingredient}
                    className="py-2.5 flex items-center justify-between text-sm"
                  >
                    <span className="font-medium text-slate-800 capitalize">
                      {item.ingredient}
                    </span>
                    <span className="rounded-full bg-[#FFF8E1] px-3 py-0.5 text-xs font-bold text-slate-800">
                      {item.count}x
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
};
