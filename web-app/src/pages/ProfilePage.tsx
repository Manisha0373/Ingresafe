import React, { useEffect, useState } from 'react';
import { Camera, Save } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { extractApiError } from '../services/apiClient';
import { profileService } from '../services/profileService';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';

export const ProfilePage: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [pregnancyWeek, setPregnancyWeek] = useState(
    user?.pregnancy_week ? String(user.pregnancy_week) : ''
  );
  const [allergies, setAllergies] = useState(user?.allergies || '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(user?.profile_pic || null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setEmail(user.email || '');
      setPregnancyWeek(user.pregnancy_week ? String(user.pregnancy_week) : '');
      setAllergies(user.allergies || '');
      if (!selectedFile) {
        setPreviewUrl(user.profile_pic || null);
      }
    }
  }, [user, selectedFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast('Full name is required.', 'error');
      return;
    }

    if (pregnancyWeek.trim() !== '') {
      const weekNum = Number(pregnancyWeek);
      if (!Number.isInteger(weekNum) || weekNum < 1 || weekNum > 42) {
        showToast('Pregnancy week must be between 1 and 42.', 'error');
        return;
      }
    }

    setSaving(true);
    try {
      const res = await profileService.updateProfile({
        full_name: fullName.trim(),
        pregnancy_week: pregnancyWeek.trim(),
        allergies: allergies.trim(),
        profile_pic: selectedFile,
      });

      if (res.status) {
        setSelectedFile(null);
        await refreshProfile();
        showToast('Profile updated successfully!', 'success');
      } else {
        showToast(res.message || 'Could not update profile.', 'error');
      }
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const initials = (fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your pregnancy week, allergies, and account photo
        </p>
      </div>

      <Card>
        <form onSubmit={handleSave} className="space-y-6">
          {/* Avatar */}
          <div className="flex items-center gap-5">
            <div className="relative">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={fullName}
                  className="h-20 w-20 rounded-full object-cover border-2 border-cyan-200 bg-[#B2EBF2]"
                />
              ) : (
                <div className="h-20 w-20 rounded-full bg-[#B2EBF2] text-teal-900 font-extrabold text-xl flex items-center justify-center">
                  {initials}
                </div>
              )}

              <label
                className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-[#EC407A] text-white flex items-center justify-center shadow-md cursor-pointer hover:bg-[#D81B60] transition-colors"
                title="Change profile photo"
              >
                <Camera className="h-4 w-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <p className="text-base font-bold text-slate-900">{fullName || 'User'}</p>
              <p className="text-xs text-slate-500">{email}</p>
            </div>
          </div>

          <div className="space-y-4">
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <Input
              label="Email Address"
              value={email}
              disabled
              helperText="Email cannot be changed"
            />

            <Input
              label="Pregnancy Week (1 - 42)"
              type="number"
              min={1}
              max={42}
              value={pregnancyWeek}
              onChange={(e) => setPregnancyWeek(e.target.value)}
              placeholder="e.g. 16"
            />

            <div>
              <label
                htmlFor="allergies"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Allergies &amp; Dietary Notes
              </label>
              <textarea
                id="allergies"
                rows={3}
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="e.g. Peanuts, Gluten, Artificial Sweeteners"
                className="w-full rounded-xl border border-slate-200 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F48FB1]/50 focus:border-[#EC407A]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" isLoading={saving} leftIcon={<Save className="h-4 w-4" />}>
              Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
