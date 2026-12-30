import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Cpu, EyeOff, ShieldCheck } from 'lucide-react';
import { Card } from '../components/ui/Card';

export const AboutPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <Card className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-[#FFF8E1] border border-amber-200 flex items-center justify-center text-[#EC407A]">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">About IngreSafe</h1>
            <p className="text-xs text-slate-500">Pregnancy-Safe Ingredient Analyzer</p>
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          IngreSafe helps expecting mothers make informed, confident choices when shopping for
          packaged foods and everyday products. Every scan is synchronized with your IngreSafe
          account across Android and Web.
        </p>

        <div className="grid sm:grid-cols-2 gap-3 pt-2">
          <div className="rounded-xl bg-[#FFFDF7] border border-amber-100 p-4">
            <Cpu className="h-5 w-5 text-[#EC407A] mb-2" />
            <h2 className="text-sm font-bold text-slate-900">ML Risk Classification</h2>
            <p className="text-xs text-slate-600 mt-1">
              Uses our trained ingredient risk model to classify ingredients into Safe, Moderate,
              or Dangerous tiers.
            </p>
          </div>
          <div className="rounded-xl bg-[#FFFDF7] border border-amber-100 p-4">
            <EyeOff className="h-5 w-5 text-teal-600 mb-2" />
            <h2 className="text-sm font-bold text-slate-900">Hidden Alias Detection</h2>
            <p className="text-xs text-slate-600 mt-1">
              Uncovers disguised sugars, sweeteners, and E-numbers hidden behind alternate names.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
