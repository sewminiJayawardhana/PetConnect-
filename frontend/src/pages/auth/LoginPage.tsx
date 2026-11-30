import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { APP_ROUTES } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { loginSchema, type LoginFormValues } from '@/schemas/auth.schema';

const DEMO_ACCOUNTS = [
  { label: 'Adopter Demo', email: 'adopter@petconnect.lk' },
  { label: 'Provider Demo', email: 'provider@petconnect.lk' },
  { label: 'Admin Demo', email: 'admin@petconnect.lk' },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.name}!`);
      const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
      } else if (user.role === 'PROVIDER') {
        navigate(APP_ROUTES.PROVIDER_DASHBOARD, { replace: true });
      } else if (user.role === 'ADMIN') {
        navigate(APP_ROUTES.ADMIN_DASHBOARD, { replace: true });
      } else {
        navigate(APP_ROUTES.HOME, { replace: true });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email: string) => {
    setValue('email', email);
    setValue('password', 'demo1234');
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl">Welcome Back</CardTitle>
        <CardDescription>Sign in to manage your adoptions, matches, or listings.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@example.com" {...register('email')} />
            {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" placeholder="••••••" {...register('password')} />
            {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
          </div>

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="rounded-xl bg-[#FAF7F2] p-3.5">
          <p className="mb-2 text-xs font-semibold text-[#586A60]">Quick Demo Accounts:</p>
          <div className="flex flex-wrap gap-1.5">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillDemo(acc.email)}
                className="rounded-full border border-[#DDD6C7] bg-white px-3 py-1 text-xs font-medium text-[#24352C] hover:bg-[#E5EFE7]"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-sm text-[#586A60]">
          Don&apos;t have an account?{' '}
          <Link to={APP_ROUTES.REGISTER} className="font-semibold text-[#36745B] hover:underline">
            Register
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
