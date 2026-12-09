import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import FormInput from '../../components/ui/FormInput';
import Button from '../../components/ui/Button';
import { requestPasswordReset, resetPasswordWithToken } from '../../services/authService';
import { useToast } from '../../context/ToastContext';

export default function PasswordResetPage() {
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('token') || '';
  const [email, setEmail] = useState('');
  const [token, setToken] = useState(tokenFromUrl);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmittedNotice('');
    if (!email.trim()) {
      setError('Please enter your account email.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestPasswordReset(email.trim());
      setSubmittedNotice(res.message);
      showToast({ title: 'Reset request submitted', variant: 'success' });
    } catch (err) {
      setError(err.message || 'Unable to process reset request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await resetPasswordWithToken({ token: token.trim(), newPassword });
      showToast({ title: 'Password updated', description: 'Please sign in with your new password.', variant: 'success' });
      navigate('/login');
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="text-xl font-semibold tracking-tight text-[#18181B]">
        {tokenFromUrl ? 'Set a new password' : 'Reset password'}
      </h1>
      <p className="mt-1.5 text-xs leading-5 text-[#71717A]">
        {tokenFromUrl
          ? 'Choose a strong password for your ShopSphere account.'
          : 'Enter your registered email address and we will issue an expiring reset token.'}
      </p>

      {submittedNotice && (
        <div className="mt-4 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2.5 text-xs text-[#15803D]">
          {submittedNotice}
        </div>
      )}

      {tokenFromUrl ? (
        <form onSubmit={handleResetSubmit} noValidate className="mt-6 space-y-4">
          <FormInput
            label="Reset token"
            name="token"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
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
          <Button type="submit" fullWidth loading={submitting}>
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
          <Button type="submit" fullWidth loading={submitting}>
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
