import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AuthSplitLayout from '../components/auth/AuthSplitLayout';
import AlertBanner from '../components/ui/AlertBanner';
import Button from '../components/ui/Button';
import InputField from '../components/ui/InputField';
import { useAuth } from '../contexts';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    username: location.state?.registeredUsername || '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [flashMessage, setFlashMessage] = useState(location.state?.flashMessage || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
    if (flashMessage) setFlashMessage('');
  };

  const validate = () => {
    const errors = {};
    if (!form.username.trim()) {
      errors.username = 'Please enter your username.';
    }
    if (!form.password) {
      errors.password = 'Please enter your password.';
    }
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    setFlashMessage('');

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      await login({
        username: form.username,
        password: form.password,
      });
      const redirectTo = location.state?.from?.pathname || '/profile';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setServerError(error?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Welcome back"
      subtitle="Sign in to view your gallery and connect with friends."
      footerText="New to MyPicture?"
      footerLinkText="Create an account"
      footerLinkTo="/register"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AlertBanner variant="success" message={flashMessage} />
        <AlertBanner variant="error" message={serverError} />

        <InputField
          label="Username"
          name="username"
          autoComplete="username"
          placeholder="e.g. alice_nguyen"
          value={form.username}
          onChange={handleChange}
          error={fieldErrors.username}
          disabled={isSubmitting}
        />

        <InputField
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          error={fieldErrors.password}
          disabled={isSubmitting}
        />

        <div className="pt-2">
          <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
            Sign in
          </Button>
        </div>
      </form>
    </AuthSplitLayout>
  );
}
