import { useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import type { AuthToken } from '../types';

interface LandingPageProps {
  authToken: AuthToken | null;
  onLogout: () => void;
}

/**
 * LandingPage - Marketing landing page for Subiqo
 * 
 * Features:
 * - Navbar with smooth scroll navigation + auth-aware Login/Logout
 * - Hero section with value proposition (preserved)
 * - Feature highlights - 3 cards (preserved)
 * - Benefits section - 4 cards
 * - How It Works section - 3 steps
 * - Call-to-action section
 * - Professional footer
 */
const LandingPage: React.FC<LandingPageProps> = ({ authToken, onLogout }) => {
  const navigate = useNavigate();
  const isLoggedIn = authToken !== null;

  const handleGetStarted = () => {
    if (isLoggedIn) {
      navigate('/subscription');
    } else {
      navigate('/signup');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation Bar */}
      <Navbar authToken={authToken} onLogout={onLogout} />

      {/* Main content */}
      <main className="flex-1">
        {/* ═══════════════════════════════════════════════════════════ */}
        {/* HERO SECTION (PRESERVED EXACTLY)                          */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section className="flex flex-col items-center justify-center px-4 py-20">
          {/* Hero section */}
          <div className="text-center max-w-3xl mb-16">
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Smart Financial Decisions
            </div>
            <h1 className="text-6xl font-extrabold text-gray-900 mb-6 tracking-tight">
              Welcome to <span className="text-blue-600">Subiqo</span>
            </h1>
            <p className="text-2xl text-gray-600 mb-3 font-medium">
              Your Smart Subscription Decision Assistant
            </p>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              Make informed decisions about your subscriptions based on your financial situation.
              No more guesswork - just clear, data-driven recommendations.
            </p>
          </div>

          {/* Feature cards */}
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mb-12">
            {/* Feature 1 */}
            <div className="bg-white rounded-2xl shadow-lg shadow-gray-900/10 border border-gray-200 p-6 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Financial Analysis</h3>
              <p className="text-gray-600 text-sm">
                Enter your income, expenses, and we'll calculate if you can comfortably afford that subscription.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white rounded-2xl shadow-lg shadow-gray-900/10 border border-gray-200 p-6 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Smart Recommendations</h3>
              <p className="text-gray-600 text-sm">
                Get clear approve or reject recommendations based on industry-standard affordability metrics.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white rounded-2xl shadow-lg shadow-gray-900/10 border border-gray-200 p-6 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Instant Results</h3>
              <p className="text-gray-600 text-sm">
                No waiting - get your personalized subscription assessment in seconds with detailed explanations.
              </p>
            </div>
          </div>

          {/* CTA Button */}
          <button
            onClick={handleGetStarted}
            className="px-8 py-4 bg-blue-600 text-white font-semibold text-lg rounded-xl 
                       shadow-lg hover:bg-blue-700 hover:shadow-xl 
                       transform hover:-translate-y-0.5 transition-all duration-200
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Get Started
          </button>
        </section>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* BENEFITS SECTION                                          */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section id="benefits" className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            {/* Section Header */}
            <div className="text-center mb-14">
              <h2 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
                Why Choose <span className="text-blue-600">Subiqo</span>?
              </h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                Empowering you to make smarter financial decisions about your recurring subscriptions.
              </p>
            </div>

            {/* Benefits Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Benefit 1: Budget Awareness */}
              <div className="bg-white rounded-2xl shadow-lg shadow-gray-900/10 border border-gray-200 p-6 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Budget Awareness</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Help users understand how a subscription fits within their monthly budget.
                </p>
              </div>

              {/* Benefit 2: Instant Analysis */}
              <div className="bg-white rounded-2xl shadow-lg shadow-gray-900/10 border border-gray-200 p-6 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Instant Analysis</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Receive affordability recommendations immediately.
                </p>
              </div>

              {/* Benefit 3: Better Spending Habits */}
              <div className="bg-white rounded-2xl shadow-lg shadow-gray-900/10 border border-gray-200 p-6 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Better Spending Habits</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Encourage smarter recurring spending decisions.
                </p>
              </div>

              {/* Benefit 4: Simple and Easy */}
              <div className="bg-white rounded-2xl shadow-lg shadow-gray-900/10 border border-gray-200 p-6 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Simple and Easy</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Complete the assessment process in only a few steps.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* HOW IT WORKS SECTION                                      */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section id="how-it-works" className="py-20 px-4 bg-white/50">
          <div className="max-w-5xl mx-auto">
            {/* Section Header */}
            <div className="text-center mb-14">
              <h2 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
                How It Works
              </h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                Get your subscription affordability recommendation in three simple steps.
              </p>
            </div>

            {/* Steps */}
            <div className="grid md:grid-cols-3 gap-8 relative">
              {/* Step 1 */}
              <div className="relative">
                <div className="bg-white rounded-2xl shadow-lg shadow-gray-900/10 border border-gray-200 p-8 text-center hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                  <div className="w-14 h-14 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-5 shadow-md">
                    1
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">Enter Subscription Details</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Provide the name, cost, and billing cycle of the subscription you're considering.
                  </p>
                </div>
                {/* Arrow connector (hidden on mobile) */}
                <div className="hidden md:flex absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                  <svg className="w-8 h-8 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>

              {/* Step 2 */}
              <div className="relative">
                <div className="bg-white rounded-2xl shadow-lg shadow-gray-900/10 border border-gray-200 p-8 text-center hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                  <div className="w-14 h-14 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-5 shadow-md">
                    2
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">Provide Financial Information</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Share your income, essential expenses, and current subscription spending for accurate analysis.
                  </p>
                </div>
                {/* Arrow connector (hidden on mobile) */}
                <div className="hidden md:flex absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                  <svg className="w-8 h-8 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>

              {/* Step 3 */}
              <div>
                <div className="bg-white rounded-2xl shadow-lg shadow-gray-900/10 border border-gray-200 p-8 text-center hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                  <div className="w-14 h-14 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-5 shadow-md">
                    3
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">Receive Your Recommendation</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Get a clear approve or reject recommendation with a detailed financial breakdown.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* CALL-TO-ACTION SECTION                                    */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <section className="py-20 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl shadow-xl px-8 py-14">
              <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4 tracking-tight">
                Ready to evaluate your next subscription?
              </h2>
              <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">
                Start making smarter subscription decisions today. It only takes a few minutes to get your personalized recommendation.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={handleGetStarted}
                  className="px-8 py-3.5 bg-white text-blue-600 font-semibold rounded-xl 
                             shadow-lg hover:bg-blue-50 hover:shadow-xl 
                             transform hover:-translate-y-0.5 transition-all duration-200
                             focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-600"
                >
                  Get Started
                </button>
                <button
                  onClick={() => navigate('/signup')}
                  className="px-8 py-3.5 bg-transparent text-white font-semibold rounded-xl 
                             border-2 border-white/40 hover:border-white hover:bg-white/10
                             transition-all duration-200
                             focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-600"
                >
                  Create Account
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default LandingPage;