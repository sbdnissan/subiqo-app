import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState } from 'react';
import type { User, Subscription, Financial, AuthToken } from './types';

// Import page components
import LandingPage from './pages/LandingPage';
import SignupPage from './pages/SignupPage';
import LoginPage from './pages/LoginPage';
import SubscriptionPage from './pages/SubscriptionPage';
import FinancialPage from './pages/FinancialPage';
import ReviewPage from './pages/ReviewPage';
import ResultPage from './pages/ResultPage';

/**
 * App.tsx - CENTRALIZED STATE OWNER
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 * DATA FLOW PATTERN DEMONSTRATION
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * 1. PROPS DOWN: App.tsx owns ALL form state and passes it down to pages
 * 2. CALLBACKS UP: Pages receive update functions to modify App state
 * 3. ROUTER STATE: Final decision passed to ResultPage via navigate state
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 * CENTRALIZED STATE (Single Source of Truth)
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * All form data lives HERE and ONLY here:
 * - user: { email, password }
 * - subscription: { name, category, cost, billingCycle }
 * - financial: { income, essentialExpenses, currentSubscriptionSpend, savingsGoal }
 * 
 * Pages DO NOT duplicate this state. They only:
 * - READ via props
 * - WRITE via callback functions
 * - Use LOCAL state only for UI concerns (touched flags, etc.)
 */
function App() {
  // ═══════════════════════════════════════════════════════════════════════════
  // CENTRALIZED STATE - All form data stored here
  // ═══════════════════════════════════════════════════════════════════════════
  
  const [user, setUser] = useState<User>({
    email: '',
    password: '',
  });

  const [subscription, setSubscription] = useState<Subscription>({
    name: '',
    category: '',
    cost: 0,
    billingCycle: 'monthly',
  });

  const [financial, setFinancial] = useState<Financial>({
    income: 0,
    essentialExpenses: 0,
    currentSubscriptionSpend: 0,
    savingsGoal: 0,
  });

  // Auth token state - stores JWT from backend authentication
  const [authToken, setAuthToken] = useState<AuthToken | null>(null);

  // ═══════════════════════════════════════════════════════════════════════════
  // CALLBACK FUNCTIONS - Passed down to pages for state updates
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Start Over handler - resets analysis data only (subscription + financial)
   * Keeps user logged in. Used by ResultPage.
   */
  const handleStartOver = () => {
    setSubscription({ name: '', category: '', cost: 0, billingCycle: 'monthly' });
    setFinancial({ income: 0, essentialExpenses: 0, currentSubscriptionSpend: 0, savingsGoal: 0 });
  };

  /**
   * Logout handler - clears auth token and resets ALL user session data
   * Used by Navbar on the Landing Page
   */
  const handleLogout = () => {
    setAuthToken(null);
    setUser({ email: '', password: '' });
    setSubscription({ name: '', category: '', cost: 0, billingCycle: 'monthly' });
    setFinancial({ income: 0, essentialExpenses: 0, currentSubscriptionSpend: 0, savingsGoal: 0 });
  };

  /**
   * Update user state (used by LoginPage)
   * @param field - Which field to update ('email' | 'password')
   * @param value - New value for the field
   */
  const updateUser = (field: keyof User, value: string) => {
    setUser(prev => ({ ...prev, [field]: value }));
  };

  /**
   * Update subscription state (used by SubscriptionPage)
   * @param field - Which field to update ('name' | 'category' | 'cost' | 'billingCycle')
   * @param value - New value for the field
   */
  const updateSubscription = (field: keyof Subscription, value: string | number) => {
    setSubscription(prev => ({ ...prev, [field]: value }));
  };

  /**
   * Update financial state (used by FinancialPage)
   * @param field - Which field to update ('income' | 'essentialExpenses' | 'currentSubscriptionSpend' | 'savingsGoal')
   * @param value - New value for the field
   */
  const updateFinancial = (field: keyof Financial, value: number) => {
    setFinancial(prev => ({ ...prev, [field]: value }));
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // ROUTING - React Router v6 with Routes
  // ═══════════════════════════════════════════════════════════════════════════
  
  return (
    <Router>
      <Routes>
        {/* Landing Page - Receives auth state + logout callback for navbar */}
        <Route path="/" element={<LandingPage authToken={authToken} onLogout={handleLogout} />} />
        
        {/* Sign Up Page - Receives user state + update callback */}
        <Route 
          path="/signup" 
          element={
            <SignupPage 
              user={user} 
              updateUser={updateUser}
              onAuthSuccess={setAuthToken}
            />
          } 
        />
        
        {/* Login Page - Receives user state + update callback */}
        <Route 
          path="/login" 
          element={
            <LoginPage 
              user={user} 
              updateUser={updateUser}
              onAuthSuccess={setAuthToken}
            />
          } 
        />
        
        {/* Subscription Page - Receives subscription state + update callback */}
        <Route 
          path="/subscription" 
          element={
            <SubscriptionPage 
              subscription={subscription} 
              updateSubscription={updateSubscription} 
            />
          } 
        />
        
        {/* Financial Page - Receives financial state + update callback */}
        <Route 
          path="/financial" 
          element={
            <FinancialPage 
              financial={financial} 
              updateFinancial={updateFinancial} 
            />
          } 
        />
        
        {/* Review Page - Receives ALL state (read-only, for display) + auth token for API call */}
        <Route 
          path="/review" 
          element={
            <ReviewPage 
              user={user}
              subscription={subscription}
              financial={financial}
              authToken={authToken}
            />
          } 
        />
        
        {/* Result Page - Receives decision via Router State + start over callback */}
        <Route path="/result" element={<ResultPage onStartOver={handleStartOver} />} />
      </Routes>
    </Router>
  );
}

export default App;