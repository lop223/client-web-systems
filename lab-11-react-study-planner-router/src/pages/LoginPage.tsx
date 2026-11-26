import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { loginSchema, type LoginFormValues } from '../schemas/authSchema';
import './LoginPage.scss';

const getSafeRedirectPath = (rawRedirect: string | null): string => {
  if (rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')) {
    return rawRedirect;
  }

  return '/profile';
};

export default function LoginPage() {
  const { isAuthenticated, isLoading, error, login, clearError } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const targetPath = getSafeRedirectPath(searchParams.get('redirectTo'));

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate(targetPath, { replace: true });
    }
  }, [isAuthenticated, navigate, targetPath]);

  const onSubmit = async (values: LoginFormValues) => {
    clearError();
    const authenticatedUser = await login(values);

    if (authenticatedUser) {
      navigate(targetPath, { replace: true });
    }
  };

  const isPending = isSubmitting || isLoading;

  return (
    <section className="login-page" aria-labelledby="login-heading">
      <h2 id="login-heading" className="login-page__title">
        Вхід у Study Planner
      </h2>
      <p className="login-page__subtitle">
        Авторизуйтеся, щоб створювати, редагувати та видаляти завдання
      </p>

      <p className="login-page__hint">
        Тестовий акаунт DummyJSON: <strong>emilys</strong> / <strong>emilyspass</strong>
      </p>

      {error && (
        <div role="alert" className="login-page__error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="login-page__form" noValidate>
        <div className="login-page__field">
          <label htmlFor="login-username" className="login-page__label">
            Username
          </label>
          <input
            id="login-username"
            type="text"
            autoComplete="username"
            placeholder="emilys"
            className={`login-page__input ${errors.username ? 'login-page__input--invalid' : ''}`}
            aria-invalid={Boolean(errors.username)}
            {...register('username', {
              onChange: () => {
                if (error) clearError();
              },
            })}
          />
          {errors.username && (
            <p role="alert" className="login-page__field-error">
              {errors.username.message}
            </p>
          )}
        </div>

        <div className="login-page__field">
          <label htmlFor="login-password" className="login-page__label">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••"
            className={`login-page__input ${errors.password ? 'login-page__input--invalid' : ''}`}
            aria-invalid={Boolean(errors.password)}
            {...register('password', {
              onChange: () => {
                if (error) clearError();
              },
            })}
          />
          {errors.password && (
            <p role="alert" className="login-page__field-error">
              {errors.password.message}
            </p>
          )}
        </div>

        <button type="submit" disabled={isPending} className="login-page__submit">
          {isPending ? 'Вхід...' : 'Увійти'}
        </button>
      </form>
    </section>
  );
}
