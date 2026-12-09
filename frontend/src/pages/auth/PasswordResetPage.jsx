import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import FormInput from '../../components/ui/FormInput';
import Button from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';

export default function PasswordResetPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const handleRequestSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your account email.');
      return;
    }
    setError('');
    showToast({
      title: 'Reset request ready',
      description: 'Expiring reset token flow will connect in Phase 5.',
      variant: 'info',
    });
  };

  const handleResetSubmit = (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    showToast({
      title: 'Password update validated',
      description: 'Reset endpoint will be connected in Phase 5.',
      variant: 'info',
    });
  };

  return (
    <div>
      <h1 className="text-xl font-semibold tracking-tight text-[#18181B]">
        {token ? 'Set a new password' : 'Reset password'}
      </h1>
      <p className="mt-1.5 text-xs leading-5 text-[#71717A]">
        {token
          ? 'Choose a strong password for your ShopSphere account.'
          : 'Enter your registered email address and we will issue an expiring reset link.'}
      </p>

      {token ? (
        <form onSubmit={handleResetSubmit} noValidate className="mt-6 space-y-4">
          <FormInput
            label="New password"
            name="newPassword"
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <FormInput
            label="Confirm new password"
            name="confirmPassword"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={error}
          />
          <Button type="submit" fullWidth>
            Update password
          </Button>
        </form>
      ) : (
        <form onSubmit={handleRequestSubmit} noValidate className="mt-6 space-y-4">
          <FormInput
            label="Email address"
            name="email"
            type="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          <Button type="submit" fullWidth>
            Send reset instructions
          </Button>
        </form>
      )}

      <p className="mt-6 border-t border-[#E4E4E7] pt-5 text-center text-xs text-[#71717A]">
        Remembered your password?{' '}
        <Link to="/login" className="font-medium text-[#18181B] hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
