// User authentication data
export interface User {
  email: string;
  password: string;
}

// Subscription information
export interface Subscription {
  name: string;
  category: string;
  cost: number;
  billingCycle: 'monthly' | 'yearly';
}

// Financial situation data
export interface Financial {
  income: number;
  essentialExpenses: number;
  currentSubscriptionSpend: number;
  savingsGoal: number;
}

// Combined form data (centralized in App.tsx)
export interface FormData {
  user: User;
  subscription: Subscription;
  financial: Financial;
}

// Touch state for validation (used locally in each page)
export interface TouchedState {
  [key: string]: boolean;
}

// Auth token from backend authentication
export interface AuthToken {
  access_token: string;
  token_type: string;
  user_id: string;
  email: string;
}

// Decision result from analysis
export interface Decision {
  status: 'recommended' | 'reconsider' | 'not-recommended';
  message: string;
}

// Props interface for UI components
export interface FormSectionProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export interface IconButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}

export interface ThreeDButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}