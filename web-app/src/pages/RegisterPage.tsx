import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { authService } from '../services/authService';
import { extractApiError } from '../services/apiClient';
import { useToast } from '../store/ToastContext';
import { PASSWORD_REGEX, PASSWORD_RULES_MESSAGE } from '../utils/helpers';

export const RegisterPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pregnancyWeek, setPregnancyWeek] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim() || !password) {
      setError('Full name, email, and password are required.');
      return;
    }

    if (!PASSWORD_REGEX.test(password)) {
      setError(PASSWORD_RULES_MESSAGE);
      return;
    }

    let weekNum: number | null = null;
    if (pregnancyWeek.trim() !== '') {
      weekNum = Number(pregnancyWeek);
      if (!Number.isInteger(weekNum) || weekNum < 1 || weekNum > 42) {
        setError('Pregnancy week must be a whole number between 1 and 42.');
        return;
      }
    }

    setLoading(true);
    try {
      const res = await authService.createAccount({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        pregnancy_week: weekNum,
      });

      if (res.status) {
        showToast('Account created! Please sign in.', 'success');
        navigate('/login');
      } else {
        setError(res.message || 'Could not create account.');
      }
    } catch (err) {
      setError(extractApiError(err, 'Registration failed. Please check your details.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8E1] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-amber-100 p-8 animate-fade-in">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="h-12 w-12 rounded-2xl bg-[#FFF8E1] border border-amber-200 flex items-center justify-center text-[#EC407A] mb-3">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Create Account</h1>
          <p className="text-sm text-slate-500 mt-1">Start tracking safe ingredients for your pregnancy</p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            type="text"
            placeholder="Jane Doe"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            leftIcon={<User className="h-4 w-4" />}
            required
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="h-4 w-4" />}
            required
          />

          <Input
            label="Pregnancy Week (Optional)"
            type="number"
            min={1}
            max={42}
            placeholder="1 - 42"
            value={pregnancyWeek}
            onChange={(e) => setPregnancyWeek(e.target.value)}
            leftIcon={<Calendar className="h-4 w-4" />}
          />

          <Input
            label="Password"
            type="password"
            placeholder="Min 8 chars, upper, lower, number, symbol"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
            helperText="Include uppercase, lowercase, number, and @$!%*?&"
            required
          />

          <Button type="submit" className="w-full" size="lg" isLoading={loading}>
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#EC407A] hover:text-[#D81B60]">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
