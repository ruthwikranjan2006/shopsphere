import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FormInput from '../../components/ui/FormInput';
import Button from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Full name is required.';
    if (!form.email.trim()) nextErrors.email = 'Email address is required.';
    if (form.password.length < 8) nextErrors.password = 'Use at least 8 characters.';
    if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    showToast({
      title: 'Registration form validated',
      description: 'Account creation API will be wired in Phase 5.',
      variant: 'info',
    });
    navigate('/login');
  };

  return (
    <div>
      <h1 className="text-xl font-semibold tracking-tight text-[#18181B]">Create account</h1>
      <p className="mt-1.5 text-xs text-[#71717A]">
        Register for faster checkout and complete order tracking.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormInput
          label="Full name"
          name="name"
          autoComplete="name"
          placeholder="Aarav Mehta"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          error={errors.name}
        />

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

        <FormInput
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          error={errors.password}
        />

        <FormInput
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter password"
          required
          value={form.confirmPassword}
          onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
          error={errors.confirmPassword}
        />

        <Button type="submit" fullWidth>
          Create account
        </Button>
      </form>

      <p className="mt-6 border-t border-[#E4E4E7] pt-5 text-center text-xs text-[#71717A]">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-[#18181B] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
