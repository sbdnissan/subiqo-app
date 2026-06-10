import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormSection from '../components/ui/FormSection';
import IconButton from '../components/ui/IconButton';
import type { User, TouchedState, AuthToken } from '../types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000';

interface SignupPageProps {
  user: User;
  updateUser: (field: keyof User, value: string) => void;
  onAuthSuccess: (token: AuthToken) => void;
}

/**
 * SignupPage - User registration page
 * 
 * CONTROLLED INPUTS: All values come from App.tsx state (user prop)
 * WRITES TO APP: Uses updateUser callback to update App state
 * LOCAL STATE: Only touched flags for validation display
 * 
 * Validation Rules:
 * - Email: Must match valid email format (regex)
 * - Password: Must be at least 6 characters
 * - Button disabled until both fields are valid
 * 
 * On submit: Stores auth token and navigates to /subscription
 */
const SignupPage: React.FC<SignupPageProps> = ({ user, updateUser, onAuthSuccess }) => {
  const navigate = useNavigate();
  
  // LOCAL STATE: Touch tracking only (NOT form data)
  const [touched, setTouched] = useState<TouchedState>({
    email: false,
    password: false,
  });

  // Backend integration state
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  // Validation functions
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (pwd: string): boolean => {
    return pwd.length >= 6;
  };

  // Compute errors (only shown after touched)
  const emailError = touched.email && !validateEmail(user.email)
    ? 'Please enter a valid email address'
    : '';

  const passwordError = touched.password && !validatePassword(user.password)
    ? 'Password must be at least 6 characters'
    : '';

  // Check if form is valid for button state
  const isFormValid = validateEmail(user.email) && validatePassword(user.password);

  // Handle blur for touch tracking
  const handleBlur = (field: keyof User) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  // Handle form submission - call backend signup API
  const handleCreateAccount = async () => {
    if (isFormValid) {
      setIsLoading(true);
      setApiError('');
      
      try {
        const response = await fetch(`${API_URL}/auth/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: user.email, password: user.password }),
        });
        
        const data = await response.json();
        
        if (!response.ok) {
          setApiError(data.detail || 'Signup failed. Please try again.');
          return;
        }
        
        // Store auth token and navigate directly into the application
        onAuthSuccess(data);
        navigate('/subscription');
      } catch (error) {
        setApiError('Unable to connect to the server. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Page header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-4">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3 tracking-tight">Create Account</h1>
          <p className="text-gray-600 text-lg">Get started with Subiqo</p>
        </div>

        {/* Form section */}
        <FormSection
          title="Sign Up"
          subtitle="Create your account to begin."
        >
          {/* Email field */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={user.email}
              onChange={(e) => updateUser('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              placeholder="you@example.com"
              className={`
                w-full px-4 py-2.5 rounded-lg border transition-colors
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${emailError 
                  ? 'border-red-500 bg-red-50' 
                  : 'border-gray-300 hover:border-gray-400'
                }
              `}
            />
            {emailError && (
              <p className="mt-1 text-sm text-red-600">{emailError}</p>
            )}
          </div>

          {/* Password field */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={user.password}
              onChange={(e) => updateUser('password', e.target.value)}
              onBlur={() => handleBlur('password')}
              placeholder="••••••••"
              className={`
                w-full px-4 py-2.5 rounded-lg border transition-colors
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${passwordError 
                  ? 'border-red-500 bg-red-50' 
                  : 'border-gray-300 hover:border-gray-400'
                }
              `}
            />
            {passwordError && (
              <p className="mt-1 text-sm text-red-600">{passwordError}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Must be at least 6 characters
            </p>
          </div>
        </FormSection>

        {/* API Error display */}
        {apiError && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{apiError}</p>
          </div>
        )}

        {/* Helper text */}
        <p className="text-center text-sm text-gray-500 mb-5">
          {isLoading ? 'Creating your account...' : 'Create an account to start using Subiqo.'}
        </p>

        {/* Navigation buttons */}
        <div className="flex justify-between mt-5">
          <IconButton
            label="Back"
            onClick={handleBack}
            variant="secondary"
          />
          <IconButton
            label={isLoading ? 'Creating...' : 'Create Account'}
            onClick={handleCreateAccount}
            disabled={!isFormValid || isLoading}
            variant="primary"
          />
        </div>

        {/* Footer link */}
        <p className="text-center mt-5 text-sm text-gray-500">
          Already have an account?{' '}
          <button
            onClick={() => navigate('/login')}
            className="text-blue-600 hover:text-blue-700 font-medium transition-colors cursor-pointer"
          >
            Login
          </button>
        </p>
      </div>
    </div>
  );
};

export default SignupPage;