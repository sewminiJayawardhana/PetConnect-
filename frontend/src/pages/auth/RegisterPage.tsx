import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { APP_ROUTES } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { registerSchema, type RegisterFormValues } from '@/schemas/auth.schema';

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'ADOPTER',
      location: '',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitting(true);
    try {
      const user = await registerUser(values);
      toast.success('Account created successfully!');
      navigate(user.role === 'PROVIDER' ? APP_ROUTES.PROVIDER_DASHBOARD : APP_ROUTES.HOME, {
        replace: true,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl">Create Your Account</CardTitle>
        <CardDescription>Join PetConnect as an adopter or pet provider.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>I want to</Label>
            <div className="grid grid-cols-2 gap-2">
              {(['ADOPTER', 'PROVIDER'] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setValue('role', role)}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                    selectedRole === role
                      ? 'border-[#36745B] bg-[#36745B] text-white'
                      : 'border-[#DDD6C7] bg-[#FAF7F2] text-[#24352C]'
                  }`}
                >
                  {role === 'ADOPTER' ? 'Adopt a Pet' : 'List Pets (Provider)'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name">Full Name / Shelter Name</Label>
            <Input id="name" placeholder="Amaya Perera" {...register('name')} />
            {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-email">Email</Label>
            <Input id="reg-email" type="email" placeholder="you@example.com" {...register('email')} />
            {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="location">City / District</Label>
            <Input id="location" placeholder="Colombo" {...register('location')} />
            {errors.location && <p className="text-xs text-red-600">{errors.location.message}</p>}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="reg-password">Password</Label>
              <Input id="reg-password" type="password" {...register('password')} />
              {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirm</Label>
              <Input id="confirmPassword" type="password" {...register('confirmPassword')} />
              {errors.confirmPassword && (
                <p className="text-xs text-red-600">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <p className="text-center text-sm text-[#586A60]">
          Already have an account?{' '}
          <Link to={APP_ROUTES.LOGIN} className="font-semibold text-[#36745B] hover:underline">
            Login
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
