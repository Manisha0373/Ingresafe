import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Cpu, EyeOff, HeartPulse, Info, Leaf } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { RiskBadge } from '../components/ui/RiskBadge';
import { Skeleton } from '../components/ui/Skeleton';
import { ingredientService } from '../services/ingredientService';
import type {
  HiddenIngredientApiResponse,
  IngredientDetailsResponse,
  IngredientImpactResponse,
  MlRiskPredictionResponse,
  SaferAlternativesResponse,
} from '../types/api';

export const IngredientDetailsPage: React.FC = () => {
  const { name = '' } = useParams<{ name: string }>();
  const decodedName = decodeURIComponent(name);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [mlRisk, setMlRisk] = useState<MlRiskPredictionResponse | null>(null);
  const [details, setDetails] = useState<IngredientDetailsResponse | null>(null);
  const [impact, setImpact] = useState<IngredientImpactResponse | null>(null);
  const [hidden, setHidden] = useState<HiddenIngredientApiResponse | null>(null);
  const [alternatives, setAlternatives] = useState<SaferAlternativesResponse | null>(null);

  useEffect(() => {
    if (!decodedName) return;
    let active = true;

    const loadAll = async () => {
      setLoading(true);
      const [mlRes, detRes, impRes, hidRes, altRes] = await Promise.allSettled([
        ingredientService.predictRiskMl(decodedName),
        ingredientService.getDetails(decodedName),
        ingredientService.getImpact(decodedName),
        ingredientService.getHiddenInfo(decodedName),
        ingredientService.getSaferAlternatives(decodedName),
      ]);

      if (!active) return;
      if (mlRes.status === 'fulfilled') setMlRisk(mlRes.value);
      if (detRes.status === 'fulfilled') setDetails(detRes.value);
      if (impRes.status === 'fulfilled') setImpact(impRes.value);
      if (hidRes.status === 'fulfilled') setHidden(hidRes.value);
      if (altRes.status === 'fulfilled') setAlternatives(altRes.value);
      setLoading(false);
    };

    void loadAll();
    return () => {
      active = false;
    };
  }, [decodedName]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24" />
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Header + ML Risk Prediction */}
      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Ingredient Profile
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 capitalize mt-0.5">
            {decodedName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mlRisk?.status && mlRisk.risk_level && (
            <div className="inline-flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5">
              <Cpu className="h-4 w-4 text-[#EC407A]" />
              <span className="text-xs font-medium text-slate-600">ML Risk:</span>
              <RiskBadge category={mlRisk.risk_level} />
            </div>
          )}
          {details?.status && details.category && (
            <RiskBadge category={details.category} size="md" />
          )}
        </div>
      </Card>

      {/* Description */}
      {details?.status && (
        <Card className="space-y-2">
          <div className="flex items-center gap-2 text-slate-900 font-bold">
            <Info className="h-4.5 w-4.5 text-teal-600" />
            <h2>What Is It?</h2>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{details.description}</p>
          {details.impact && (
            <p className="text-sm text-slate-600 leading-relaxed pt-1">{details.impact}</p>
          )}
        </Card>
      )}

      {/* Pregnancy Impact & Advice */}
      {impact?.status && (
        <Card className="space-y-3 border-rose-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-900 font-bold">
              <HeartPulse className="h-4.5 w-4.5 text-[#EC407A]" />
              <h2>Pregnancy Impact &amp; Advice</h2>
            </div>
            {impact.risk_level && <RiskBadge category={impact.risk_level} />}
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{impact.impact}</p>
          {impact.advice && (
            <div className="rounded-xl bg-[#FFF8E1] p-3.5 text-sm text-slate-800">
              <span className="font-semibold">Advice: </span>
              {impact.advice}
            </div>
          )}
        </Card>
      )}

      {/* Hidden Ingredient Info */}
      {hidden?.status && (
        <Card className="space-y-2 border-amber-200 bg-amber-50/40">
          <div className="flex items-center gap-2 text-slate-900 font-bold">
            <EyeOff className="h-4.5 w-4.5 text-amber-700" />
            <h2>Hidden As: {hidden.hidden_as}</h2>
          </div>
          <p className="text-sm text-slate-700">{hidden.why_hidden}</p>
          <p className="text-xs font-medium text-amber-900 pt-1">Risk: {hidden.risk}</p>
        </Card>
      )}

      {/* Safer Alternatives */}
      {alternatives?.status && alternatives.alternatives && alternatives.alternatives.length > 0 && (
        <Card className="space-y-3 border-emerald-100">
          <div className="flex items-center gap-2 text-slate-900 font-bold">
            <Leaf className="h-4.5 w-4.5 text-emerald-600" />
            <h2>Safer Alternatives</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {alternatives.alternatives.map((alt) => (
              <div
                key={alt.alternative}
                className="rounded-xl bg-emerald-50/60 border border-emerald-100 p-3.5"
              >
                <p className="text-sm font-bold text-emerald-900">{alt.alternative}</p>
                <p className="text-xs text-emerald-800 mt-1 leading-relaxed">{alt.reason}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
