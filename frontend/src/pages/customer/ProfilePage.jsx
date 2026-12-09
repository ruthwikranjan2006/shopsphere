import { useEffect, useState } from 'react';
import AccountLayout from '../../layouts/AccountLayout';
import FormInput from '../../components/ui/FormInput';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingState';
import { useAuth } from '../../context/AuthContext';
import { changeMyPassword, fetchMyProfile, updateMyProfile } from '../../services/accountService';
import { useToast } from '../../context/ToastContext';

export default function ProfilePage() {
  const { setUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState({ name: '', email: '' });
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    fetchMyProfile()
      .then((u) => setProfile({ name: u.name, email: u.email }))
      .catch((err) => showToast({ title: err.message || 'Unable to load profile', variant: 'error' }))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await updateMyProfile({
        name: profile.name.trim(),
        email: profile.email.trim(),
      });
      setUser(updated);
      showToast({ title: 'Profile updated', variant: 'success' });
    } catch (err) {
      showToast({ title: err.message || 'Unable to update profile', variant: 'error' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      showToast({ title: 'Passwords do not match', variant: 'error' });
      return;
    }
    setSavingPassword(true);
    try {
      await changeMyPassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast({ title: 'Password updated successfully', variant: 'success' });
    } catch (err) {
      showToast({ title: err.message || 'Unable to update password', variant: 'error' });
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <AccountLayout title="Account Profile" description="Manage your personal details.">
        <LoadingSpinner label="Loading profile..." />
      </AccountLayout>
    );
  }

  return (
    <AccountLayout
      title="Account Profile"
      description="Manage your personal information and security credentials."
    >
      <div className="space-y-8">
        <form
          onSubmit={handleProfileSave}
          className="rounded-lg border border-[#E4E4E7] bg-white p-6"
        >
          <h2 className="text-base font-semibold text-[#18181B]">Personal Details</h2>
          <p className="mt-1 text-xs text-[#71717A]">
            Used for order confirmations and delivery updates.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <FormInput
              label="Full name"
              name="name"
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
            <FormInput
              label="Email address"
              name="email"
              type="email"
              required
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            />
          </div>

          <div className="mt-6 flex justify-end border-t border-[#E4E4E7] pt-4">
            <Button type="submit" size="sm" loading={savingProfile}>
              Save Changes
            </Button>
          </div>
        </form>

        <form
          onSubmit={handlePasswordSave}
          className="rounded-lg border border-[#E4E4E7] bg-white p-6"
        >
          <h2 className="text-base font-semibold text-[#18181B]">Change Password</h2>
          <p className="mt-1 text-xs text-[#71717A]">
            Use at least 8 characters with a mix of letters and numbers.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <FormInput
              label="Current password"
              name="currentPassword"
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            />
            <FormInput
              label="New password"
              name="newPassword"
              type="password"
              required
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            />
            <FormInput
              label="Confirm password"
              name="confirmPassword"
              type="password"
              required
              value={passwords.confirmPassword}
              onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
            />
          </div>

          <div className="mt-6 flex justify-end border-t border-[#E4E4E7] pt-4">
            <Button type="submit" variant="secondary" size="sm" loading={savingPassword}>
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </AccountLayout>
  );
}
