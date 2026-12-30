import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  FileText,
  History,
  Image as ImageIcon,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';
import { scanService } from '../services/scanService';
import { useAuth } from '../store/AuthContext';
import type { MonthlyReportResponse, ScanHistoryItem } from '../types/api';

export const DashboardPage: React.FC = () => {
  const { user, isLoadingProfile } = useAuth();
  const navigate = useNavigate();

  const [report, setReport] = useState<MonthlyReportResponse | null>(null);
  const [recentScans, setRecentScans] = useState<ScanHistoryItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      setLoadingData(true);
      try {
        const [reportRes, historyRes] = await Promise.all([
          scanService.getMonthlyReport(),
          scanService.getHistory(),
        ]);
        if (!active) return;
        if (reportRes.status) setReport(reportRes);
        if (historyRes.status) setRecentScans(historyRes.scans.slice(0, 4));
      } catch {
        // Non-blocking: individual sections handle empty states
      } finally {
        if (active) setLoadingData(false);
      }
    };
    void loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const quickActions = [
    {
      title: 'Scan Ingredients',
      desc: 'Use camera OCR to read product labels',
      icon: Camera,
      color: 'bg-rose-50 text-[#EC407A]',
      to: '/scan?tab=camera',
    },
    {
      title: 'Upload Label Image',
      desc: 'Extract text from a saved photo',
      icon: ImageIcon,
      color: 'bg-teal-50 text-teal-700',
      to: '/scan?tab=upload',
    },
    {
      title: 'Manual Entry',
      desc: 'Paste or type ingredient lists',
      icon: FileText,
      color: 'bg-amber-50 text-amber-700',
      to: '/scan?tab=manual',
    },
    {
      title: 'Find Hidden Names',
      desc: 'Uncover disguised sugars & additives',
      icon: Search,
      color: 'bg-cyan-50 text-cyan-700',
      to: '/hidden-ingredients',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          {isLoadingProfile && !user ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-52" />
              <Skeleton className="h-4 w-36" />
            </div>
          ) : (
            <>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Hello, {user?.full_name || 'User'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                {user?.pregnancy_week
                  ? `Week ${user.pregnancy_week} of pregnancy`
                  : 'Complete your pregnancy week in Profile'}
              </p>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/scan')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#EC407A] hover:bg-[#D81B60] text-white text-sm font-semibold px-4 py-2.5 shadow-sm transition-colors cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            New Safety Scan
          </button>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#FFF8E1] via-[#FCE4EC] to-[#E0F7FA] border border-amber-100 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="max-w-xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-[#D81B60]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Pregnancy-Safe Label Intelligence
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Check every ingredient before you buy
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            Analyze food &amp; skincare labels for hidden sugars, artificial sweeteners, and
            pregnancy-risk additives powered by our ML classifier.
          </p>
        </div>
        <img
          src="/hero-banner.png"
          alt="IngreSafe pregnancy ingredient scanning"
          className="h-36 sm:h-44 w-full md:w-64 object-cover rounded-2xl shadow-sm bg-white"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-3">Scan &amp; Explore</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Card key={action.title} onClick={() => navigate(action.to)}>
                <div className={`h-11 w-11 rounded-xl flex items-center justify-center mb-3 ${action.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">{action.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{action.desc}</p>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Monthly Snapshot + Recent Scans */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Snapshot */}
        <Card className="lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900">This Month</h3>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="text-xs font-semibold text-[#EC407A] hover:underline cursor-pointer"
            >
              Full Report
            </button>
          </div>

          {loadingData ? (
            <div className="space-y-3">
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#FFF8E1] p-3.5">
                  <p className="text-xs text-slate-600">Total Scans</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                    {report?.total_scans ?? 0}
                  </p>
                </div>
                <div className="rounded-xl bg-cyan-50 p-3.5">
                  <p className="text-xs text-slate-600">Ingredients</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                    {report?.total_ingredients ?? 0}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-100 p-3.5 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-emerald-700 font-medium">Safe</span>
                  <span className="font-bold text-slate-800">
                    {report?.risk_distribution.safe ?? 0}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-amber-700 font-medium">Moderate</span>
                  <span className="font-bold text-slate-800">
                    {report?.risk_distribution.moderate ?? 0}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-rose-700 font-medium">Dangerous</span>
                  <span className="font-bold text-slate-800">
                    {report?.risk_distribution.dangerous ?? 0}
                  </span>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Recent Scans */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900">Recent Scans</h3>
            <button
              type="button"
              onClick={() => navigate('/history')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#EC407A] hover:underline cursor-pointer"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {loadingData ? (
            <div className="space-y-3">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ) : recentScans.length === 0 ? (
            <div className="text-center py-8">
              <History className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-600">No scans saved yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Scan or enter ingredients to see your saved products here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentScans.map((scan) => (
                <div
                  key={scan.scan_id}
                  onClick={() => navigate(`/scans/${scan.scan_id}`)}
                  className="py-3 flex items-center justify-between gap-4 hover:bg-slate-50/70 px-2 rounded-xl cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {scan.product_name || 'Unnamed Product'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {scan.ingredient_count} ingredients • {scan.scan_date}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
