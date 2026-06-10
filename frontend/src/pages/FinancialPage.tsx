import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormSection from '../components/ui/FormSection';
import IconButton from '../components/ui/IconButton';
import type { Financial, TouchedState } from '../types';

interface FinancialPageProps {
  financial: Financial;
  updateFinancial: (field: keyof Financial, value: number) => void;
}

/**
 * FinancialPage - Financial information input page
 * 
 * CONTROLLED INPUTS: All values come from App.tsx state (financial prop)
 * WRITES TO APP: Uses updateFinancial callback to update App state
 * LOCAL STATE: Only touched flags for validation display
 * 
 * Fields:
 * - Monthly income
 * - Monthly essential expenses
 * - Current monthly subscription spend
 * - Monthly savings goal
 */
const FinancialPage: React.FC<FinancialPageProps> = ({ 
  financial, 
  updateFinancial 
}) => {
  const navigate = useNavigate();
  
  // LOCAL STATE: Touch tracking only
  const [touched, setTouched] = useState<TouchedState>({
    income: false,
    essentialExpenses: false,
    currentSubscriptionSpend: false,
    savingsGoal: false,
  });

  // Validation functions
  const validateIncome = (income: number): boolean => {
    return income > 0;
  };

  const validateEssentialExpenses = (expenses: number): boolean => {
    return expenses >= 0;
  };

  const validateCurrentSubscriptionSpend = (spend: number): boolean => {
    return spend >= 0;
  };

  const validateSavingsGoal = (goal: number): boolean => {
    return goal >= 0;
  };

  // Compute errors
  const incomeError = touched.income && !validateIncome(financial.income)
    ? 'Please enter your monthly income'
    : '';

  const essentialExpensesError = touched.essentialExpenses && !validateEssentialExpenses(financial.essentialExpenses)
    ? 'Please enter your monthly essential expenses'
    : '';

  const currentSubscriptionSpendError = touched.currentSubscriptionSpend && !validateCurrentSubscriptionSpend(financial.currentSubscriptionSpend)
    ? 'Please enter your current subscription spend'
    : '';

  const savingsGoalError = touched.savingsGoal && !validateSavingsGoal(financial.savingsGoal)
    ? 'Please enter your monthly savings goal'
    : '';

  // Check if form is valid
  const isFormValid = 
    validateIncome(financial.income) && 
    validateEssentialExpenses(financial.essentialExpenses) &&
    validateCurrentSubscriptionSpend(financial.currentSubscriptionSpend) &&
    validateSavingsGoal(financial.savingsGoal);

  // Handle blur
  const handleBlur = (field: keyof Financial) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  // Handle number inputs
  const handleIncomeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    updateFinancial('income', value);
  };

  const handleEssentialExpensesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    updateFinancial('essentialExpenses', value);
  };

  const handleCurrentSubscriptionSpendChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    updateFinancial('currentSubscriptionSpend', value);
  };

  const handleSavingsGoalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    updateFinancial('savingsGoal', value);
  };

  // Calculate disposable income for display
  const disposableIncome = financial.income - financial.essentialExpenses;
  const disposableIncomeClass = disposableIncome >= 0 ? 'text-green-600' : 'text-red-600';

  // Navigation
  const handleNext = () => {
    if (isFormValid) {
      navigate('/review');
    }
  };

  const handleBack = () => {
    navigate('/subscription');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Page header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-2xl mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3 tracking-tight">Financial Information</h1>
          <p className="text-gray-600 text-lg">Help us understand your financial situation</p>
        </div>

        {/* Form section */}
        <FormSection
          title="Your Finances"
          subtitle="This helps us assess if the subscription is affordable for you"
        >
          {/* Monthly income */}
          <div>
            <label htmlFor="income" className="block text-sm font-medium text-gray-700 mb-1">
              Monthly Income ($)
            </label>
            <input
              type="number"
              id="income"
              value={financial.income || ''}
              onChange={handleIncomeChange}
              onBlur={() => handleBlur('income')}
              placeholder="0.00"
              min="0"
              step="1"
              className={`
                w-full px-4 py-2.5 rounded-lg border transition-colors
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${incomeError
                  ? 'border-red-500 bg-red-50' 
                  : 'border-gray-300 hover:border-gray-400'
                }
              `}
            />
            {incomeError && (
              <p className="mt-1 text-sm text-red-600">{incomeError}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Include salary, freelance, and other regular income
            </p>
          </div>

          {/* Monthly essential expenses */}
          <div>
            <label htmlFor="essentialExpenses" className="block text-sm font-medium text-gray-700 mb-1">
              Monthly Essential Expenses ($)
            </label>
            <input
              type="number"
              id="essentialExpenses"
              value={financial.essentialExpenses || ''}
              onChange={handleEssentialExpensesChange}
              onBlur={() => handleBlur('essentialExpenses')}
              placeholder="0.00"
              min="0"
              step="1"
              className={`
                w-full px-4 py-2.5 rounded-lg border transition-colors
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${essentialExpensesError
                  ? 'border-red-500 bg-red-50' 
                  : 'border-gray-300 hover:border-gray-400'
                }
              `}
            />
            {essentialExpensesError && (
              <p className="mt-1 text-sm text-red-600">{essentialExpensesError}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Include rent, utilities, groceries, transportation, and other bills
            </p>
          </div>

          {/* Disposable income display */}
          {financial.income > 0 && (
            <div className="bg-gray-100 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">
                  Disposable Income:
                </span>
                <span className={`text-lg font-bold ${disposableIncomeClass}`}>
                  ${disposableIncome.toFixed(2)}/mo
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {disposableIncome >= 0 
                  ? 'This is what you have left after essential expenses' 
                  : 'Your essential expenses exceed your income'}
              </p>
            </div>
          )}

          {/* Current monthly subscription spend */}
          <div>
            <label htmlFor="currentSubscriptionSpend" className="block text-sm font-medium text-gray-700 mb-1">
              Current Monthly Subscription Spend ($)
            </label>
            <input
              type="number"
              id="currentSubscriptionSpend"
              value={financial.currentSubscriptionSpend || ''}
              onChange={handleCurrentSubscriptionSpendChange}
              onBlur={() => handleBlur('currentSubscriptionSpend')}
              placeholder="0.00"
              min="0"
              step="1"
              className={`
                w-full px-4 py-2.5 rounded-lg border transition-colors
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${currentSubscriptionSpendError
                  ? 'border-red-500 bg-red-50' 
                  : 'border-gray-300 hover:border-gray-400'
                }
              `}
            />
            {currentSubscriptionSpendError && (
              <p className="mt-1 text-sm text-red-600">{currentSubscriptionSpendError}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              How much do you currently spend on subscriptions each month?
            </p>
          </div>

          {/* Monthly savings goal */}
          <div>
            <label htmlFor="savingsGoal" className="block text-sm font-medium text-gray-700 mb-1">
              Monthly Savings Goal ($)
            </label>
            <input
              type="number"
              id="savingsGoal"
              value={financial.savingsGoal || ''}
              onChange={handleSavingsGoalChange}
              onBlur={() => handleBlur('savingsGoal')}
              placeholder="0.00"
              min="0"
              step="1"
              className={`
                w-full px-4 py-2.5 rounded-lg border transition-colors
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${savingsGoalError
                  ? 'border-red-500 bg-red-50' 
                  : 'border-gray-300 hover:border-gray-400'
                }
              `}
            />
            {savingsGoalError && (
              <p className="mt-1 text-sm text-red-600">{savingsGoalError}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              How much do you aim to save each month?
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

export default FinancialPage;