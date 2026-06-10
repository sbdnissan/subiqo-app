/**
 * Footer - Professional footer for the landing page
 * 
 * Features:
 * - Subiqo brand name and tagline
 * - Quick Links column
 * - Copyright notice
 * - Responsive grid layout
 */
const Footer: React.FC = () => {
  const handleScrollLink = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Brand Column */}
          <div>
            <h3 className="text-2xl font-extrabold text-white mb-2">Subiqo</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Smart Subscription Decision Assistant
            </p>
            <p className="text-gray-500 text-sm mt-4 leading-relaxed">
              Make informed decisions about your subscriptions based on your financial situation.
            </p>
          </div>

          {/* Spacer for center alignment on desktop */}
          <div className="hidden md:block" />

          {/* Quick Links Column */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-3">
              <li>
                <button
                  onClick={() => handleScrollLink('benefits')}
                  className="text-gray-400 hover:text-blue-400 transition-colors text-sm cursor-pointer"
                >
                  Benefits
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleScrollLink('how-it-works')}
                  className="text-gray-400 hover:text-blue-400 transition-colors text-sm cursor-pointer"
                >
                  How It Works
                </button>
              </li>
              <li>
                <a
                  href="/login"
                  className="text-gray-400 hover:text-blue-400 transition-colors text-sm"
                >
                  Login
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-blue-400 transition-colors text-sm"
                >
                  Sign Up
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 mt-10 pt-6">
          <p className="text-center text-gray-500 text-sm">
            &copy; 2026 Subiqo. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;