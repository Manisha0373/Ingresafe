import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookmarkPlus, ChevronRight, ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { RiskBadge } from '../components/ui/RiskBadge';
import { Skeleton } from '../components/ui/Skeleton';
import { extractApiError } from '../services/apiClient';
import { scanService } from '../services/scanService';
import { useToast } from '../store/ToastContext';
import type { AnalyzeIngredientsResponse } from '../types/api';
import { classifyIngredientLocally, getOverallRisk } from '../utils/helpers';

export const AnalysisResultsPage: React.FC = () => {
  const { scanId } = useParams<{ scanId?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const stateAnalysis =
    (location.state as { analysis?: AnalyzeIngredientsResponse } | null)?.analysis || null;

  const [analysis, setAnalysis] = useState<AnalyzeIngredientsResponse | null>(stateAnalysis);
  const [loading, setLoading] = useState(Boolean(scanId && !stateAnalysis));
  const [error, setError] = useState('');

  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [productName, setProductName] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedScanId, setSavedScanId] = useState<number | null>(scanId ? Number(scanId) : null);

  useEffect(() => {
    if (!scanId) return;
    let active = true;

    const loadScanDetail = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await scanService.getScanDetail(Number(scanId));
        if (!active) return;
        if (res.status) {
          const items = res.ingredients_text
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .map((name) => ({
              ingredient: name.toLowerCase(),
              category: classifyIngredientLocally(name),
            }));

          setAnalysis({
            status: true,
            product_name: res.product_name,
            ingredients_text: res.ingredients_text,
            safe_count: res.safe_count,
            moderate_count: res.moderate_count,
            dangerous_count: res.dangerous_count,
            ingredients: items,
          });
        } else {
          setError(res.message || 'Scan not found.');
        }
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load scan details.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadScanDetail();
    return () => {
      active = false;
    };
  }, [scanId]);

  const handleSaveScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!analysis) return;

    const ingredientsText =
      analysis.ingredients_text ||
      analysis.ingredients.map((i) => i.ingredient).join(', ');

    setSaving(true);
    try {
      const res = await scanService.saveScan({
        product_name: productName.trim() || 'Scanned Product',
        ingredients_text: ingredientsText,
        safe_count: analysis.safe_count,
        moderate_count: analysis.moderate_count,
        dangerous_count: analysis.dangerous_count,
      });
      if (res.status) {
        setSavedScanId(res.scan_id ?? -1);
        setSaveModalOpen(false);
        showToast('Scan saved to your history!', 'success');
      } else {
        showToast(res.message || 'Could not save scan.', 'error');
      }
    } catch (err) {
      showToast(extractApiError(err, 'Failed to save scan.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-24" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <Card className="text-center py-12">
        <p className="text-sm font-semibold text-rose-600 mb-4">
          {error || 'No analysis data available.'}
        </p>
        <Button onClick={() => navigate('/scan')}>Start a New Scan</Button>
      </Card>
    );
  }

  const overallRisk = getOverallRisk(
    analysis.safe_count,
    analysis.moderate_count,
    analysis.dangerous_count
  );
  const totalCount =
    analysis.safe_count + analysis.moderate_count + analysis.dangerous_count;

  const OverallIcon =
    overallRisk === 'Dangerous'
      ? ShieldAlert
      : overallRisk === 'Moderate'
        ? AlertTriangle
        : ShieldCheck;

  const bannerColor =
    overallRisk === 'Dangerous'
      ? 'bg-rose-50 border-rose-200 text-rose-900'
      : overallRisk === 'Moderate'
        ? 'bg-amber-50 border-amber-200 text-amber-900'
        : 'bg-emerald-50 border-emerald-200 text-emerald-900';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {!scanId && !savedScanId && (
          <Button
            onClick={() => setSaveModalOpen(true)}
            leftIcon={<BookmarkPlus className="h-4 w-4" />}
          >
            Save Scan
          </Button>
        )}
      </div>

      {/* Overall Risk Banner */}
      <div className={`rounded-2xl border p-6 flex items-center justify-between gap-4 ${bannerColor}`}>
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-white/80 flex items-center justify-center shrink-0">
            <OverallIcon className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider opacity-75">
              {analysis.product_name ? analysis.product_name : 'Overall Safety Verdict'}
            </p>
            <h1 className="text-2xl font-extrabold">{overallRisk}</h1>
          </div>
        </div>
        <RiskBadge category={overallRisk} size="md" />
      </div>

      {/* Count Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="text-center border-emerald-100">
          <p className="text-xs font-semibold text-emerald-700">Safe</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            {analysis.safe_count}
          </p>
        </Card>
        <Card className="text-center border-amber-100">
          <p className="text-xs font-semibold text-amber-700">Moderate</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            {analysis.moderate_count}
          </p>
        </Card>
        <Card className="text-center border-rose-100">
          <p className="text-xs font-semibold text-rose-700">Dangerous</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            {analysis.dangerous_count}
          </p>
        </Card>
      </div>

      {/* Ingredients List */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Ingredients Detected ({totalCount})
          </h2>
          <span className="text-xs text-slate-500">
            Click any ingredient for ML risk &amp; safer alternatives
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {analysis.ingredients.map((item, idx) => (
            <div
              key={`${item.ingredient}-${idx}`}
              onClick={() =>
                navigate(`/ingredients/${encodeURIComponent(item.ingredient)}`)
              }
              className="py-3.5 px-2 flex items-center justify-between gap-4 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900 capitalize">
                  {item.ingredient}
                </p>
                <p className="text-xs text-slate-500">{item.category} Risk</p>
              </div>
              <div className="flex items-center gap-2">
                <RiskBadge category={item.category} />
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Save Scan Modal */}
      <Modal
        isOpen={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        title="Save Scan to History"
      >
        <form onSubmit={handleSaveScan} className="space-y-4">
          <Input
            label="Product Name"
            placeholder="e.g. Chocolate Granola Bar"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setSaveModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Save Scan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
