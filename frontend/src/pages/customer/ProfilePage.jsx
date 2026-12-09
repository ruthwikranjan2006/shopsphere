import { useState } from 'react';
import AccountLayout from '../../layouts/AccountLayout';
import FormInput from '../../components/ui/FormInput';
import Button from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';

export default function ProfilePage() {
  const [profile, setProfile] = useState({
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const { showToast } = useToast();

  const handleProfileSave = (e) => {
    e.preventDefault();
    showToast({
      title: 'Profile form validated',
      description: 'Profile updates will persist via /api/users in Phase 5.',
      variant: 'info',
    });
  };

  const handlePasswordSave = (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      showToast({
        title: 'Passwords do not match',
        variant: 'error',
      });
      return;
    }
    showToast({
      title: 'Password form validated',
      description: 'Password updates will connect in Phase 5.',
      variant: 'info',
    });
    setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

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
            <Button type="submit" size="sm">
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
            <Button type="submit" variant="secondary" size="sm">
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </AccountLayout>
  );
}
