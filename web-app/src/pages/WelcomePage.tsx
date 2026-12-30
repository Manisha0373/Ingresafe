import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Camera, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';

const slides = [
  {
    title: 'Scan Product Labels Effortlessly',
    description:
      'Use your camera, upload a label photo, or type ingredients manually to check pregnancy safety in seconds.',
    icon: Camera,
    badge: 'Step 1 of 3',
  },
  {
    title: 'Uncover Hidden Ingredients',
    description:
      'Detect disguised sugars, artificial sweeteners, and additives behind alternate names on food packaging.',
    icon: Search,
    badge: 'Step 2 of 3',
  },
  {
    title: 'ML-Powered Risk & Safer Choices',
    description:
      'Get Safe, Moderate, or Dangerous classifications, pregnancy impact advice, and healthier alternatives.',
    icon: Sparkles,
    badge: 'Step 3 of 3',
  },
];

export const WelcomePage: React.FC = () => {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const current = slides[step];
  const Icon = current.icon;

  return (
    <div className="min-h-screen bg-[#FFF8E1] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl grid md:grid-cols-2 bg-white rounded-3xl shadow-xl overflow-hidden border border-amber-100">
        {/* Brand Panel */}
        <div className="bg-gradient-to-br from-[#FFF8E1] via-[#FCE4EC] to-[#E0F7FA] p-8 sm:p-10 flex flex-col justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-white shadow-xs flex items-center justify-center text-[#EC407A]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <span className="text-2xl font-extrabold text-slate-900">IngreSafe</span>
          </div>

          <div className="my-8">
            <span className="inline-block rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-[#D81B60] mb-4">
              {current.badge}
            </span>
            <div className="h-16 w-16 rounded-2xl bg-white shadow-sm flex items-center justify-center text-[#EC407A] mb-5">
              <Icon className="h-8 w-8" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight mb-3">
              {current.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {current.description}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStep(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === step ? 'w-8 bg-[#EC407A]' : 'w-2 bg-slate-300'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Actions Panel */}
        <div className="p-8 sm:p-10 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Safe choices for every week of pregnancy
          </h2>
          <p className="text-sm text-slate-600 mb-8">
            Sign in with your existing IngreSafe account or create a new one — your scans and
            profile sync seamlessly with the Android app.
          </p>

          <div className="space-y-3">
            {step < slides.length - 1 ? (
              <Button
                className="w-full"
                size="lg"
                onClick={() => setStep((s) => s + 1)}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Next
              </Button>
            ) : (
              <Button
                className="w-full"
                size="lg"
                onClick={() => navigate('/register')}
              >
                Get Started
              </Button>
            )}

            <Button
              variant="outline"
              className="w-full"
              size="lg"
              onClick={() => navigate('/login')}
            >
              Sign In to Existing Account
            </Button>
          </div>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="mt-6 text-xs font-medium text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            Skip introduction
          </button>
        </div>
      </div>
    </div>
  );
};
