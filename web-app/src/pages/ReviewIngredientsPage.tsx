import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { extractApiError } from '../services/apiClient';
import { scanService } from '../services/scanService';
import { useToast } from '../store/ToastContext';

export const ReviewIngredientsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const initialText =
    (location.state as { ingredientsText?: string } | null)?.ingredientsText || '';

  const [ingredientsText, setIngredientsText] = useState(initialText);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = ingredientsText.trim();
    if (!trimmed) {
      showToast('Ingredients cannot be empty.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await scanService.analyzeIngredients(trimmed);
      if (res.status) {
        navigate('/results', {
          state: {
            analysis: {
              ...res,
              ingredients_text: trimmed,
            },
          },
        });
      } else {
        showToast(res.message || 'Analysis failed.', 'error');
      }
    } catch (err) {
      showToast(extractApiError(err, 'Failed to analyze ingredients.'), 'error');
    } finally {
      setLoading(false);
    }
  };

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

      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Review Ingredients</h1>
        <p className="text-sm text-slate-500 mt-1">
          Verify or edit the comma-separated ingredients before running pregnancy safety analysis.
        </p>
      </div>

      <Card>
        <form onSubmit={handleAnalyze} className="space-y-4">
          <textarea
            rows={7}
            value={ingredientsText}
            onChange={(e) => setIngredientsText(e.target.value)}
            placeholder="Water, Sugar, Maltodextrin, Palm Oil..."
            className="w-full rounded-xl border border-slate-200 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F48FB1]/50 focus:border-[#EC407A]"
          />

          <div className="flex items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setIngredientsText('')}>
              Clear
            </Button>
            <Button
              type="submit"
              isLoading={loading}
              leftIcon={<Sparkles className="h-4 w-4" />}
            >
              Analyze Ingredients
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
