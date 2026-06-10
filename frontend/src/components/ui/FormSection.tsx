import type { FormSectionProps } from '../../types';

/**
 * FormSection - Card container component for form pages
 * 
 * Provides a consistent, professional wrapper for form content with:
 * - Clean white background
 * - Rounded corners and shadow
 * - Title and optional subtitle
 * - Proper spacing for form elements
 */
const FormSection: React.FC<FormSectionProps> = ({ title, subtitle, children }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg shadow-gray-900/10 border border-gray-200 p-6 mb-5">
      {/* Section header */}
      <div className="mb-5">
        <h2 className="text-2xl font-bold text-gray-900 mb-1 tracking-tight">{title}</h2>
        {subtitle && (
          <p className="text-gray-500 text-sm mt-1">{subtitle}</p>
        )}
      </div>
      
      {/* Form content */}
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
};

export default FormSection;