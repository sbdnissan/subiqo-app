import type { ThreeDButtonProps } from '../../types';

/**
 * ThreeDButton - Prominent 3D button for final actions
 * 
 * Special button used ONLY on Review page for the "Analyse Subscription" action:
 * - 3D shadow effect for depth
 * - Press animation (translateY) for tactile feedback
 * - Bold, prominent styling
 * - Green theme for action/go button
 */
const ThreeDButton: React.FC<ThreeDButtonProps> = ({ 
  label, 
  onClick, 
  disabled = false 
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative px-10 py-4 
        bg-gradient-to-r from-green-600 to-green-700 text-white 
        font-bold text-lg 
        rounded-2xl 
        shadow-[0_6px_0_#15803d,0_12px_24px_rgba(0,0,0,0.25)]
        transform transition-all duration-200
        hover:shadow-[0_4px_0_#15803d,0_10px_20px_rgba(0,0,0,0.25)]
        hover:translate-y-0.5
        hover:from-green-700 hover:to-green-800
        active:shadow-[0_2px_0_#15803d,0_6px_12px_rgba(0,0,0,0.25)]
        active:translate-y-1
        disabled:from-green-400 disabled:to-green-500
        disabled:shadow-[0_6px_0_#22c55e,0_10px_20px_rgba(0,0,0,0.1)]
        disabled:cursor-not-allowed
        focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2
        tracking-wide
      `}
    >
      {label}
    </button>
  );
};

export default ThreeDButton;