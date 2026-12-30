import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Crown, Info, LogOut, User } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';

export const SettingsPage: React.FC = () => {
  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showToast('Signed out of IngreSafe.', 'info');
    navigate('/login', { replace: true });
  };

  const links = [
    {
      title: 'Profile & Pregnancy Week',
      desc: 'Update your name, week, allergies, and photo',
      icon: User,
      to: '/profile',
    },
    {
      title: 'IngreSafe Premium',
      desc: 'View subscription benefits and plans',
      icon: Crown,
      to: '/premium',
    },
    {
      title: 'About IngreSafe',
      desc: 'Learn how IngreSafe analyzes ingredients',
      icon: Info,
      to: '/about',
    },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Manage your account and preferences</p>
      </div>

      <Card className="divide-y divide-slate-100 p-2">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.to}
              type="button"
              onClick={() => navigate(item.to)}
              className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-slate-50 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-[#FFF8E1] text-[#EC407A] flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>
          );
        })}
      </Card>

      <Card className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-slate-900">Sign Out</p>
          <p className="text-xs text-slate-500">Clear your session on this browser</p>
        </div>
        <Button
          variant="danger"
          onClick={handleLogout}
          leftIcon={<LogOut className="h-4 w-4" />}
        >
          Logout
        </Button>
      </Card>
    </div>
  );
};
