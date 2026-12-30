import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, EyeOff, Search } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { ingredientService } from '../services/ingredientService';
import type { HiddenIngredientApiResponse } from '../types/api';

type IngredientToHiddenMap = Record<string, { hidden_names?: string[] }>;
type HiddenToIngredientMap = Record<string, string>;

interface SearchResult {
  mode: 'INGREDIENT' | 'HIDDEN' | 'API';
  query: string;
  hiddenList?: string[];
  actualIngredient?: string;
  apiInfo?: HiddenIngredientApiResponse;
}

export const HiddenIngredientsPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [ingToHidden, setIngToHidden] = useState<IngredientToHiddenMap>({});
  const [hiddenToIng, setHiddenToIng] = useState<HiddenToIngredientMap>({});
  const [result, setResult] = useState<SearchResult | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const loadDatasets = async () => {
      try {
        const [a, b] = await Promise.all([
          fetch('/data/ingredient_to_hidden.json').then((r) => r.json()),
          fetch('/data/hidden_to_ingredient.json').then((r) => r.json()),
        ]);
        setIngToHidden(a as IngredientToHiddenMap);
        setHiddenToIng(b as HiddenToIngredientMap);
      } catch {
        // Fallback to backend API if local JSON fails
      }
    };
    void loadDatasets();
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || q.length < 2) return [];
    const keys = new Set<string>();
    for (const k of Object.keys(ingToHidden)) {
      if (k.toLowerCase().includes(q)) keys.add(k);
      if (keys.size >= 8) break;
    }
    for (const k of Object.keys(hiddenToIng)) {
      if (keys.size >= 12) break;
      if (k.toLowerCase().includes(q)) keys.add(k);
    }
    return Array.from(keys);
  }, [query, ingToHidden, hiddenToIng]);

  const runSearch = async (term: string) => {
    const input = term.trim().toLowerCase();
    if (!input) return;

    setSearching(true);
    setNotFound(false);
    setResult(null);

    // 1. Check Ingredient -> Hidden names (mirrors Android FindHiddenIngredientsActivity)
    const entry = ingToHidden[input];
    if (entry?.hidden_names?.length) {
      const list = entry.hidden_names
        .flatMap((item) => item.split(','))
        .map((s) => s.trim())
        .filter(Boolean);
      if (list.length > 0) {
        setResult({ mode: 'INGREDIENT', query: input, hiddenList: list });
        setSearching(false);
        return;
      }
    }

    // 2. Check Hidden name -> Actual ingredient
    const actual = hiddenToIng[input];
    if (actual) {
      setResult({ mode: 'HIDDEN', query: input, actualIngredient: actual });
      setSearching(false);
      return;
    }

    // 3. Fallback to backend /api/ingredient/hidden/
    try {
      const apiRes = await ingredientService.getHiddenInfo(input);
      if (apiRes.status) {
        setResult({ mode: 'API', query: input, apiInfo: apiRes });
        setSearching(false);
        return;
      }
    } catch {
      // Ignore
    }

    setNotFound(true);
    setSearching(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(query);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Find Hidden Ingredients</h1>
        <p className="text-sm text-slate-500 mt-1">
          Search an ingredient (like <span className="font-semibold">sugar</span>) to see its
          hidden label names, or search a hidden alias (like{' '}
          <span className="font-semibold">maltodextrin</span> or{' '}
          <span className="font-semibold">sucrose</span>) to reveal what it really is.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              placeholder="Enter ingredient or hidden name (e.g. sugar, sucrose, e330)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <Button type="submit" isLoading={searching}>
            Search
          </Button>
        </form>

        {suggestions.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setQuery(s);
                  void runSearch(s);
                }}
                className="rounded-full bg-[#FFF8E1] hover:bg-amber-100 border border-amber-200 px-3 py-1 text-xs font-medium text-slate-800 transition-colors cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </Card>

      {result && result.mode === 'INGREDIENT' && (
        <Card className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-rose-50 text-[#EC407A] flex items-center justify-center">
              <EyeOff className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase font-semibold">Hidden Names For</p>
              <h2 className="text-lg font-bold text-slate-900 capitalize">{result.query}</h2>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {result.hiddenList?.map((name) => (
              <span
                key={name}
                className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-sm font-semibold text-rose-900 capitalize"
              >
                {name}
              </span>
            ))}
          </div>
        </Card>
      )}

      {result && result.mode === 'HIDDEN' && (
        <Card className="space-y-3">
          <p className="text-xs text-slate-500 uppercase font-semibold">Hidden Ingredient Match</p>
          <div className="flex flex-wrap items-center gap-3 text-lg font-bold text-slate-900">
            <span className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-1.5 capitalize">
              {result.query}
            </span>
            <ArrowRight className="h-5 w-5 text-[#EC407A]" />
            <span className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-1.5 text-rose-900 capitalize">
              {result.actualIngredient}
            </span>
          </div>
        </Card>
      )}

      {result && result.mode === 'API' && result.apiInfo && (
        <Card className="space-y-2 border-amber-200">
          <p className="text-xs font-semibold uppercase text-amber-700">
            Hidden As: {result.apiInfo.hidden_as}
          </p>
          <p className="text-sm text-slate-800">{result.apiInfo.why_hidden}</p>
          <p className="text-xs font-medium text-rose-700">{result.apiInfo.risk}</p>
        </Card>
      )}

      {notFound && (
        <Card className="text-center py-8">
          <p className="text-sm font-semibold text-slate-700">
            No hidden ingredient mapping found for &ldquo;{query}&rdquo;.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Try searching common terms like sugar, maltodextrin, palm oil, or e330.
          </p>
        </Card>
      )}
    </div>
  );
};
