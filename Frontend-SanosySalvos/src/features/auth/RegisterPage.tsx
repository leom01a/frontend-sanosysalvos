import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/useAuth';
import { parseProblemDetails } from '@/lib/parseProblemDetails';
import toast from 'react-hot-toast';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { AppFooter } from '@/components/Layout/AppFooter';

const schema = z.object({
  username: z
    .string()
    .min(3, 'Mínimo 3 caracteres')
    .max(30, 'Máximo 30 caracteres')
    .regex(/^[a-zA-Z0-9_]+$/, 'Solo letras, números y guiones bajos'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});

type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormValues) => {
    try {
      await registerUser(data);
      toast.success('¡Cuenta creada! Bienvenido a Sanos y Salvos 🐾');
      navigate('/mapa');
    } catch (err) {
      const { detail } = parseProblemDetails(err);
      toast.error(detail || 'No se pudo crear la cuenta. Intenta con otro usuario.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-crema-50">
      <div className="flex flex-1">
        {/* Illustration */}
        <div className="hidden flex-1 flex-col items-center justify-center bg-gradient-to-br from-verde-400 to-verde-600 p-12 lg:flex">
          <svg viewBox="0 0 320 280" className="w-72" aria-hidden="true">
            <ellipse cx="160" cy="250" rx="100" ry="16" fill="white" opacity="0.2" />
            <circle cx="160" cy="120" r="70" fill="white" opacity="0.15" />
            <ellipse cx="160" cy="155" rx="45" ry="38" fill="white" opacity="0.9" />
            <circle cx="160" cy="100" r="32" fill="white" opacity="0.9" />
            <polygon points="138,78 128,55 150,72" fill="white" opacity="0.9" />
            <polygon points="182,78 192,55 170,72" fill="white" opacity="0.9" />
            <ellipse cx="150" cy="98" rx="6" ry="7" fill="#5C8D89" />
            <ellipse cx="170" cy="98" rx="6" ry="7" fill="#5C8D89" />
            <ellipse cx="150" cy="100" rx="2.5" ry="5" fill="#2C3E50" />
            <ellipse cx="170" cy="100" rx="2.5" ry="5" fill="#2C3E50" />
            <polygon points="160,110 155,116 165,116" fill="#C8553D" />
            <path d="M200 180 Q240 150 230 110" stroke="white" strokeWidth="10" fill="none" strokeLinecap="round" opacity="0.9" />
            <polygon points="95,55 115,35 135,55" fill="white" opacity="0.7" />
            <rect x="100" y="55" width="30" height="22" rx="2" fill="white" opacity="0.7" />
          </svg>
          <h2 className="mt-8 text-2xl font-extrabold text-white">¡Únete a la comunidad!</h2>
          <p className="mt-2 text-center text-sm text-white/80">
            Miles de mascotas esperan ser reunidas con sus familias
          </p>
        </div>

        {/* Form */}
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm">
            <Link to="/" className="mb-8 block text-center text-2xl font-extrabold text-terracota-500">
              Sanos y Salvos 🐾
            </Link>

            <h1 className="mb-6 text-2xl font-extrabold text-carbon">Crear cuenta</h1>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
              <div>
                <label htmlFor="username" className="label">Usuario</label>
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  className="input"
                  placeholder="mi_usuario"
                  {...register('username')}
                />
                {errors.username && (
                  <p className="mt-1 text-xs text-red-600">{errors.username.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="label">Email</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className="input"
                  placeholder="correo@ejemplo.cl"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="label">Contraseña</label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="input pr-10"
                    placeholder="mínimo 6 caracteres"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-carbon"
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
                )}
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary mt-2 w-full">
                {isSubmitting ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : null}
                Crear cuenta
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500">
              ¿Ya tienes cuenta?{' '}
              <Link to="/login" className="font-bold text-terracota-500 hover:underline">
                Iniciar sesión →
              </Link>
            </p>
          </div>
        </div>
      </div>

      <AppFooter />
    </div>
  );
}
