import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Crown } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useToast } from '../store/ToastContext';

export const PremiumPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const perks = [
    'Unlimited product label OCR & camera scans',
    'Full hidden-ingredient alias & E-number lookup',
    'Monthly pregnancy safety reports & insights',
    'Cross-device sync between Android and Web',
  ];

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

      <Card className="border-pink-200 bg-gradient-to-br from-white via-[#FFFDF7] to-[#FCE4EC]/40 p-8 text-center space-y-5">
        <div className="h-14 w-14 rounded-2xl bg-[#FCE4EC] text-[#EC407A] flex items-center justify-center mx-auto">
          <Crown className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            IngreSafe Premium
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Complete peace of mind throughout all 42 weeks of pregnancy
          </p>
        </div>

        <ul className="text-left max-w-md mx-auto space-y-2.5 py-2">
          {perks.map((perk) => (
            <li key={perk} className="flex items-center gap-2.5 text-sm text-slate-800">
              <span className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Check className="h-3.5 w-3.5" />
              </span>
              {perk}
            </li>
          ))}
        </ul>

        <Button
          size="lg"
          onClick={() =>
            showToast('Premium plans are managed through your IngreSafe account.', 'info')
          }
        >
          Continue with IngreSafe
        </Button>
      </Card>
    </div>
  );
};
