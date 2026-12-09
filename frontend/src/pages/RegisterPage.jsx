import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthSplitLayout from '../components/auth/AuthSplitLayout';
import AlertBanner from '../components/ui/AlertBanner';
import Button from '../components/ui/Button';
import InputField from '../components/ui/InputField';
import { useAuth } from '../contexts';

const USERNAME_REGEX = /^[a-zA-Z0-9._]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    displayName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const validate = () => {
    const errors = {};
    const trimmedName = form.displayName.trim();
    const trimmedUsername = form.username.trim();
    const trimmedEmail = form.email.trim();

    if (!trimmedName) {
      errors.displayName = 'Display name is required.';
    } else if (trimmedName.length > 100) {
      errors.displayName = 'Display name must be at most 100 characters.';
    }

    if (!trimmedUsername) {
      errors.username = 'Username is required.';
    } else if (trimmedUsername.length < 3 || trimmedUsername.length > 50) {
      errors.username = 'Username must be between 3 and 50 characters.';
    } else if (!USERNAME_REGEX.test(trimmedUsername)) {
      errors.username = 'Use only letters, numbers, dots (.), or underscores (_).';
    }

    if (trimmedEmail) {
      if (trimmedEmail.length > 255 || !EMAIL_REGEX.test(trimmedEmail)) {
        errors.email = 'Please enter a valid email address.';
      }
    }

    if (!form.password) {
      errors.password = 'Password is required.';
    } else if (form.password.length < 6 || form.password.length > 72) {
      errors.password = 'Password must be between 6 and 72 characters.';
    }

    if (!form.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (form.password !== form.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const createdUser = await register(form);
      navigate('/login', {
        replace: true,
        state: {
          registeredUsername: createdUser?.username || form.username.trim(),
          flashMessage: 'Account created! Please sign in with your new credentials.',
        },
      });
    } catch (error) {
      if (error?.status === 409) {
        setFieldErrors((prev) => ({
          ...prev,
          username: error.message || 'This username is already taken.',
        }));
      } else {
        setServerError(error?.message || 'Registration failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Create your gallery"
      subtitle="Set up your personal profile in less than a minute."
      footerText="Already have an account?"
      footerLinkText="Sign in"
      footerLinkTo="/login"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AlertBanner variant="error" message={serverError} />

        <InputField
          label="Display Name"
          name="displayName"
          autoComplete="name"
          placeholder="e.g. Alice Nguyen"
          value={form.displayName}
          onChange={handleChange}
          error={fieldErrors.displayName}
          disabled={isSubmitting}
        />

        <InputField
          label="Username"
          name="username"
          autoComplete="username"
          placeholder="e.g. alice_nguyen"
          hint="3–50 characters: letters, numbers, dots, or underscores."
          value={form.username}
          onChange={handleChange}
          error={fieldErrors.username}
          disabled={isSubmitting}
        />

        <InputField
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          optional
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          error={fieldErrors.email}
          disabled={isSubmitting}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Password"
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="At least 6 chars"
            value={form.password}
            onChange={handleChange}
            error={fieldErrors.password}
            disabled={isSubmitting}
          />

          <InputField
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat password"
            value={form.confirmPassword}
            onChange={handleChange}
            error={fieldErrors.confirmPassword}
            disabled={isSubmitting}
          />
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="accent"
            size="lg"
            isLoading={isSubmitting}
            className="w-full"
          >
            Create account
          </Button>
        </div>
      </form>
    </AuthSplitLayout>
  );
}
