import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormSection from '../components/ui/FormSection';
import IconButton from '../components/ui/IconButton';
import ThreeDButton from '../components/ui/ThreeDButton';
import type { User, Subscription, Financial, Decision, AuthToken } from '../types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000';

interface ReviewPageProps {
  user: User;
  subscription: Subscription;
  financial: Financial;
  authToken: AuthToken | null;
}

/**
 * ReviewPage - Data summary and decision trigger page
 * 
 * READ ONLY: Displays all data from App.tsx state
 * NO WRITES: Does not modify any state
 * 
 * Features:
 * - Summary of all entered data in organized sections
 * - Calculated metrics display
 * - Decision logic execution on button click
 * - Navigation to result page with decision via router state
 */
const ReviewPage: React.FC<ReviewPageProps> = ({ 
  user, 
  subscription, 
  financial,
  authToken,
}) => {
  const navigate = useNavigate();

  // Backend integration state
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  // Handle analyse button click - sends data to backend API
  const handleAnalyse = async () => {
    setIsLoading(true);
    setApiError('');

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      // Add Bearer token if available
      if (authToken?.access_token) {
        headers['Authorization'] = `Bearer ${authToken.access_token}`;
      }

      const response = await fetch(`${API_URL}/assessments`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          subscription_name: subscription.name,
          category: subscription.category,
          cost: subscription.cost,
          billing_cycle: subscription.billingCycle,
          income: financial.income,
          essential_expenses: financial.essentialExpenses,
          current_subscription_spend: financial.currentSubscriptionSpend,
          savings_goal: financial.savingsGoal,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setApiError(data.detail || 'Assessment failed. Please try again.');
        return;
      }

      // Map backend response to frontend Decision type
      const decision: Decision = {
        status: data.recommendation_status as Decision['status'],
        message: data.recommendation_message,
      };

      // Pass decision to ResultPage via router state
      navigate('/result', { state: decision });
    } catch (error) {
      setApiError('Unable to connect to the server. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Navigation
  const handleBack = () => {
    navigate('/financial');
  };

  // Calculations for display
  const availableBudget = 
    financial.income 
    - financial.essentialExpenses 
    - financial.currentSubscriptionSpend 
    - financial.savingsGoal;
  
  const monthlyCost = subscription.billingCycle === 'yearly' 
    ? subscription.cost / 12 
    : subscription.cost;
  
  const subscriptionImpact = availableBudget > 0 
    ? (monthlyCost / availableBudget) * 100 
    : 0;

  // Determine budget status (matches backend assessment logic)
  const getBudgetStatus = () => {
    if (availableBudget <= 0) {
      return { label: 'Budget Deficit', color: 'text-red-600', bgColor: 'bg-red-100' };
    }
    if (subscriptionImpact < 10) {
      return { label: 'Healthy Budget', color: 'text-green-600', bgColor: 'bg-green-100' };
    } else if (subscriptionImpact <= 25) {
      return { label: 'Tight Budget', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    } else {
      return { label: 'Budget Deficit', color: 'text-red-600', bgColor: 'bg-red-100' };
    }
  };

  const budgetStatus = getBudgetStatus();

  // Get color for available budget based on impact (matches backend assessment logic)
  const getBudgetColor = () => {
    if (availableBudget <= 0) return 'text-red-600';
    if (subscriptionImpact < 10) return 'text-green-600';
    if (subscriptionImpact <= 25) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Format category for display
  const formatCategory = (cat: string): string => {
    const categoryMap: { [key: string]: string } = {
      entertainment: 'Entertainment',
      productivity: 'Productivity',
      health: 'Health & Fitness',
      education: 'Education',
      news: 'News & Media',
      cloud: 'Cloud Storage',
      gaming: 'Gaming',
      other: 'Other',
    };
    return categoryMap[cat] || cat;
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl">
        {/* Page header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-2xl mb-4">
            <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3 tracking-tight">Review Your Information</h1>
          <p className="text-gray-600 text-lg">Please confirm all details before analysis</p>
        </div>

        {/* Two-column grid: stacks on mobile, side-by-side on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5">
          {/* Left column: Account + Subscription */}
          <div>
            <FormSection title="Account" subtitle="Your login credentials">
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">Email:</span>
                <span className="font-medium text-gray-900">{user.email}</span>
              </div>
            </FormSection>

            <FormSection title="Subscription" subtitle="The subscription you're evaluating">
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">Name:</span>
                  <span className="font-medium text-gray-900">{subscription.name}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">Category:</span>
                  <span className="font-medium text-gray-900">{formatCategory(subscription.category)}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">Cost:</span>
                  <span className="font-medium text-gray-900">
                    ${subscription.cost.toFixed(2)}/{subscription.billingCycle === 'monthly' ? 'mo' : 'yr'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">Monthly Cost:</span>
                  <span className="font-medium text-gray-900">${monthlyCost.toFixed(2)}/mo</span>
                </div>
              </div>
            </FormSection>
          </div>

          {/* Right column: Financial Overview */}
          <div>
            <FormSection title="Financial Overview" subtitle="Your financial situation">
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">Monthly Income:</span>
                  <span className="font-medium text-gray-900">${financial.income.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">Monthly Essential Expenses:</span>
                  <span className="font-medium text-gray-900">${financial.essentialExpenses.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">Current Monthly Subscription Spend:</span>
                  <span className="font-medium text-gray-900">${financial.currentSubscriptionSpend.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">Monthly Savings Goal:</span>
                  <span className="font-medium text-gray-900">${financial.savingsGoal.toFixed(2)}</span>
                </div>
                
                {/* Available Discretionary Budget - Prominent Card */}
                <div className={`mt-4 p-4 rounded-lg ${budgetStatus.bgColor}`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Available Discretionary Budget:</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${budgetStatus.bgColor} ${budgetStatus.color} font-medium`}>
                      {budgetStatus.label}
                    </span>
                  </div>
                  <div className={`text-2xl font-bold ${getBudgetColor()}`}>
                    ${availableBudget.toFixed(2)}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Income - Essential Expenses - Subscriptions - Savings Goal
                  </p>
                </div>

                {/* Subscription Impact */}
                <div className="flex justify-between items-center py-2 mt-2">
                  <span className="text-gray-600">Subscription Impact on Available Budget:</span>
                  <span className={`font-bold ${getBudgetColor()}`}>
                    {availableBudget > 0 ? `${subscriptionImpact.toFixed(1)}%` : 'N/A'}
                  </span>
                </div>
              </div>
            </FormSection>
          </div>
        </div>

        {/* API Error display */}
        {apiError && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{apiError}</p>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex justify-between items-center mt-5">
          <IconButton
            label="Back"
            onClick={handleBack}
            variant="secondary"
          />
          <ThreeDButton
            label={isLoading ? 'Analysing...' : 'Analyse Subscription'}
            onClick={handleAnalyse}
            disabled={isLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default ReviewPage;