import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FormInput from '../../components/ui/FormInput';
import Button from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.email.trim()) nextErrors.email = 'Email address is required.';
    if (!form.password) nextErrors.password = 'Password is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    showToast({
      title: 'UI foundation validated',
      description: 'Authentication API will be wired in Phase 5.',
      variant: 'info',
    });
    navigate('/account/profile');
  };

  return (
    <div>
      <h1 className="text-xl font-semibold tracking-tight text-[#18181B]">Sign in</h1>
      <p className="mt-1.5 text-xs text-[#71717A]">
        Access your ShopSphere orders, saved addresses, and wishlist.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormInput
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          error={errors.email}
        />

        <div>
          <FormInput
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            error={errors.password}
          />
          <div className="mt-1.5 text-right">
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[#0F766E] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <Button type="submit" fullWidth>
          Sign in
        </Button>
      </form>

      <p className="mt-6 border-t border-[#E4E4E7] pt-5 text-center text-xs text-[#71717A]">
        New to ShopSphere?{' '}
        <Link to="/register" className="font-medium text-[#18181B] hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
