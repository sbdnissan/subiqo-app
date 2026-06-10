import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormSection from '../components/ui/FormSection';
import IconButton from '../components/ui/IconButton';
import type { Subscription, TouchedState } from '../types';

interface SubscriptionPageProps {
  subscription: Subscription;
  updateSubscription: (field: keyof Subscription, value: string | number) => void;
}

/**
 * SubscriptionPage - Subscription details input page
 * 
 * CONTROLLED INPUTS: All values come from App.tsx state (subscription prop)
 * WRITES TO APP: Uses updateSubscription callback to update App state
 * LOCAL STATE: Only touched flags for validation display
 * 
 * Fields:
 * - Subscription name (text)
 * - Category (dropdown)
 * - Cost (number)
 * - Billing cycle (monthly/yearly toggle)
 */
const SubscriptionPage: React.FC<SubscriptionPageProps> = ({ 
  subscription, 
  updateSubscription 
}) => {
  const navigate = useNavigate();
  
  // LOCAL STATE: Touch tracking only
  const [touched, setTouched] = useState<TouchedState>({
    name: false,
    cost: false,
  });

  // Category options
  const categories = [
    { value: '', label: 'Select a category' },
    { value: 'entertainment', label: 'Entertainment' },
    { value: 'productivity', label: 'Productivity' },
    { value: 'health', label: 'Health & Fitness' },
    { value: 'education', label: 'Education' },
    { value: 'news', label: 'News & Media' },
    { value: 'cloud', label: 'Cloud Storage' },
    { value: 'gaming', label: 'Gaming' },
    { value: 'other', label: 'Other' },
  ];

  // Validation functions
  const validateName = (name: string): boolean => {
    return name.trim().length > 0;
  };

  const validateCost = (cost: number): boolean => {
    return cost > 0;
  };

  const validateCategory = (category: string): boolean => {
    return category.length > 0;
  };

  // Compute errors
  const nameError = touched.name && !validateName(subscription.name)
    ? 'Please enter a subscription name'
    : '';

  const costError = touched.cost && !validateCost(subscription.cost)
    ? 'Please enter a valid cost'
    : '';

  // Check if form is valid
  const isFormValid = 
    validateName(subscription.name) && 
    validateCost(subscription.cost) && 
    validateCategory(subscription.category);

  // Handle blur
  const handleBlur = (field: keyof Subscription) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  // Handle cost input (parse as number)
  const handleCostChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    updateSubscription('cost', value);
  };

  // Navigation
  const handleNext = () => {
    if (isFormValid) {
      navigate('/financial');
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
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-2xl mb-4">
            <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
            </svg>
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3 tracking-tight">Subscription Details</h1>
          <p className="text-gray-600 text-lg">Tell us about the subscription you're considering</p>
        </div>

        {/* Form section */}
        <FormSection
          title="Subscription Information"
          subtitle="Enter the details of the subscription you want to evaluate"
        >
          {/* Subscription name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Subscription Name
            </label>
            <input
              type="text"
              id="name"
              value={subscription.name}
              onChange={(e) => updateSubscription('name', e.target.value)}
              onBlur={() => handleBlur('name')}
              placeholder="e.g., Netflix Premium, Spotify Family"
              className={`
                w-full px-4 py-2.5 rounded-lg border transition-colors
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${nameError 
                  ? 'border-red-500 bg-red-50' 
                  : 'border-gray-300 hover:border-gray-400'
                }
              `}
            />
            {nameError && (
              <p className="mt-1 text-sm text-red-600">{nameError}</p>
            )}
          </div>

          {/* Category dropdown */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              id="category"
              value={subscription.category}
              onChange={(e) => updateSubscription('category', e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 hover:border-gray-400 
                         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         bg-white transition-colors"
            >
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-gray-500">
              Helps us understand your spending patterns
            </p>
          </div>

          {/* Cost */}
          <div>
            <label htmlFor="cost" className="block text-sm font-medium text-gray-700 mb-1">
              Cost ($)
            </label>
            <input
              type="number"
              id="cost"
              value={subscription.cost || ''}
              onChange={handleCostChange}
              onBlur={() => handleBlur('cost')}
              placeholder="0.00"
              min="0"
              step="1"
              className={`
                w-full px-4 py-2.5 rounded-lg border transition-colors
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${costError
                  ? 'border-red-500 bg-red-50' 
                  : 'border-gray-300 hover:border-gray-400'
                }
              `}
            />
            {costError && (
              <p className="mt-1 text-sm text-red-600">{costError}</p>
            )}
          </div>

          {/* Billing cycle toggle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Billing Cycle
            </label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => updateSubscription('billingCycle', 'monthly')}
                className={`
                  flex-1 py-2.5 px-4 rounded-lg font-medium transition-all
                  ${subscription.billingCycle === 'monthly'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }
                `}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => updateSubscription('billingCycle', 'yearly')}
                className={`
                  flex-1 py-2.5 px-4 rounded-lg font-medium transition-all
                  ${subscription.billingCycle === 'yearly'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }
                `}
              >
                Yearly
              </button>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              {subscription.billingCycle === 'yearly' 
                ? 'Yearly costs will be converted to monthly for analysis' 
                : 'Select how often you are billed'}
            </p>
          </div>
        </FormSection>

        {/* Navigation buttons */}
        <div className="flex justify-between mt-5">
          <IconButton
            label="Back"
            onClick={handleBack}
            variant="secondary"
          />
          <IconButton
            label="Next"
            onClick={handleNext}
            disabled={!isFormValid}
            variant="primary"
          />
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPage;