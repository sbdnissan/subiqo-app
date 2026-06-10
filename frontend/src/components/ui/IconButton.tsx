import type { IconButtonProps } from '../../types';

/**
 * IconButton - Navigation button component with arrow icon
 * 
 * Used for Next/Back navigation throughout the form flow:
 * - Blue theme for primary actions
 * - Gray theme for secondary actions (back buttons)
 * - Hover and active animations
 * - Disabled state handling
 * - Arrow icon for visual clarity
 */
const IconButton: React.FC<IconButtonProps> = ({ 
  label, 
  onClick, 
  disabled = false,
  variant = 'primary' 
}) => {
  const baseStyles = `
    inline-flex items-center justify-center gap-2 px-6 py-3 
    rounded-xl font-medium transition-all duration-300 
    focus:outline-none focus:ring-2 focus:ring-offset-2
    shadow-md hover:shadow-lg
  `;

  const variantStyles = {
    primary: `
      bg-blue-600 text-white 
      hover:bg-blue-700 hover:-translate-y-0.5
      active:bg-blue-800 active:translate-y-0
      focus:ring-blue-500
      disabled:bg-blue-300 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:translate-y-0
    `,
    secondary: `
      bg-white text-gray-700 border border-gray-200
      hover:bg-gray-50 hover:border-gray-300 hover:-translate-y-0.5
      active:bg-gray-100 active:translate-y-0
      focus:ring-gray-400
      disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:translate-y-0
    `
  };

  // Arrow icon direction based on label
  const ArrowIcon = () => {
    if (label.toLowerCase().includes('back')) {
      // Left arrow for back buttons
      return (
        <svg 
          className="w-5 h-5" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M15 19l-7-7 7-7" 
          />
        </svg>
      );
    }
    // Right arrow for next buttons
    return (
      <svg 
        className="w-5 h-5" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M9 5l7 7-7 7" 
        />
      </svg>
    );
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variantStyles[variant]}`}
    >
      {label.toLowerCase().includes('back') && <ArrowIcon />}
      <span>{label}</span>
      {!label.toLowerCase().includes('back') && <ArrowIcon />}
    </button>
  );
};

export default IconButton;