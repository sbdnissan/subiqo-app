import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import type { Decision } from '../types';

interface ResultPageProps {
  onStartOver: () => void;
}

/**
 * ResultPage - Displays the subscription affordability decision
 * 
 * READS FROM ROUTER STATE: Receives decision object via useLocation()
 * NO FORM STATE: Only reads the decision passed from ReviewPage
 * 
 * Supports three statuses:
 * - recommended: Green theme with checkmark
 * - reconsider: Yellow/Orange theme with warning
 * - not-recommended: Red theme with X
 */
const ResultPage: React.FC<ResultPageProps> = ({ onStartOver }) => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Read decision from router state (passed by ReviewPage)
  const decision = location.state as Decision | null;

  // Fallback: Redirect to home if accessed directly without state
  if (!decision) {
    return <Navigate to="/" replace />;
  }

  // Handle start over - reset analysis data and navigate to landing page
  const handleStartOver = () => {
    onStartOver();
    navigate('/');
  };

  // Get styling and content based on status
  const getStatusConfig = () => {
    switch (decision.status) {
      case 'recommended':
        return {
          borderColor: 'border-t-4 border-green-500',
          bgColor: 'bg-green-100',
          titleColor: 'text-green-700',
          title: 'Recommended!',
          subtitle: 'This subscription fits comfortably within your financial plan.',
          barColor: 'bg-green-500',
          icon: (
            <svg 
              className="w-10 h-10 text-green-600" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={3} 
                d="M5 13l4 4L19 7" 
              />
            </svg>
          ),
        };
      case 'reconsider':
        return {
          borderColor: 'border-t-4 border-yellow-500',
          bgColor: 'bg-yellow-100',
          titleColor: 'text-yellow-700',
          title: 'Reconsider',
          subtitle: 'This subscription may strain your discretionary budget.',
          barColor: 'bg-yellow-500',
          icon: (
            <svg 
              className="w-10 h-10 text-yellow-600" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
              />
            </svg>
          ),
        };
      case 'not-recommended':
        return {
          borderColor: 'border-t-4 border-red-500',
          bgColor: 'bg-red-100',
          titleColor: 'text-red-700',
          title: 'Not Recommended',
          subtitle: 'This subscription exceeds your safe spending threshold.',
          barColor: 'bg-red-500',
          icon: (
            <svg 
              className="w-10 h-10 text-red-600" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={3} 
                d="M6 18L18 6M6 6l12 12" 
              />
            </svg>
          ),
        };
      default:
        return {
          borderColor: 'border-t-4 border-gray-500',
          bgColor: 'bg-gray-100',
          titleColor: 'text-gray-700',
          title: 'Unknown',
          subtitle: 'Unable to determine recommendation.',
          barColor: 'bg-gray-500',
          icon: null,
        };
    }
  };

  const statusConfig = getStatusConfig();

  // Extract financial values from message for display
  const extractFinancialInfo = () => {
    const message = decision.message;
    
    // Extract percentage
    const percentMatch = message.match(/(\d+\.?\d*)%/);
    const percentage = percentMatch ? percentMatch[1] : 'N/A';
    
    // Extract dollar amounts
    const dollarMatches = message.match(/\$(\d+\.?\d*)/g);
    const monthlyCost = dollarMatches && dollarMatches[0] ? dollarMatches[0] : 'N/A';
    const availableBudget = dollarMatches && dollarMatches[1] ? dollarMatches[1] : 'N/A';
    
    return { percentage, monthlyCost, availableBudget };
  };

  const financialInfo = extractFinancialInfo();

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl">
        {/* Result card */}
        <div 
          className={`
            bg-white rounded-3xl shadow-2xl shadow-gray-300/50 border border-gray-200 p-8 mb-6
            ${statusConfig.borderColor}
          `}
        >
          {/* Status icon */}
          <div className="flex justify-center mb-6">
            <div 
              className={`
                w-20 h-20 rounded-full flex items-center justify-center
                ${statusConfig.bgColor}
              `}
            >
              {statusConfig.icon}
            </div>
          </div>

          {/* Status title */}
          <h1 
            className={`
              text-3xl font-bold text-center mb-2
              ${statusConfig.titleColor}
            `}
          >
            {statusConfig.title}
          </h1>

          {/* Subtitle */}
          <p className="text-gray-500 text-center text-base mb-8">
            {statusConfig.subtitle}
          </p>

          {/* Visual indicator bar */}
          <div 
            className={`
              h-2 rounded-full mb-8
              ${statusConfig.barColor}
            `}
          />

          {/* Financial Summary Card */}
          <div className="bg-gray-50 rounded-xl p-6 mb-6">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">
              Financial Summary
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Subscription Cost:</span>
                <span className="font-semibold text-gray-900">{financialInfo.monthlyCost}/mo</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Available Discretionary Budget:</span>
                <span className="font-semibold text-gray-900">{financialInfo.availableBudget}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Budget Impact:</span>
                <span className={`font-bold ${statusConfig.titleColor}`}>{financialInfo.percentage}%</span>
              </div>
              
              <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                <span className="text-gray-600">Savings Goal Protected:</span>
                <span className="font-semibold text-green-600">Yes</span>
              </div>
            </div>
          </div>

          {/* Explanation Section */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
              Recommendation
            </h3>
            <p className="text-gray-600 leading-relaxed">
              {decision.message}
            </p>
          </div>
        </div>

        {/* Start Over button */}
        <div className="flex justify-center mt-10">
          <button
            onClick={handleStartOver}
            className="
              px-8 py-4 bg-blue-600 text-white font-semibold text-lg 
              rounded-xl shadow-lg hover:bg-blue-700 hover:shadow-xl 
              transform hover:-translate-y-0.5 transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
            "
          >
            Start Over
          </button>
        </div>

        {/* Footer note */}
        <p className="text-center text-gray-500 text-sm mt-8">
          Thank you for using Subiqo - Your Smart Subscription Decision Assistant
        </p>
      </div>
    </div>
  );
};

export default ResultPage;