import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AuthToken } from '../../types';

interface NavbarProps {
  authToken: AuthToken | null;
  onLogout: () => void;
}

/**
 * Navbar - Professional navigation bar for the landing page
 * 
 * Features:
 * - Subiqo logo on the left
 * - Navigation links on the right (Benefits, How It Works, Login/Logout, Sign Up)
 * - Smooth scroll for in-page sections (Benefits, How It Works)
 * - Router navigation for Login
 * - Auth-aware: shows Logout when logged in, Login when logged out
 * - Responsive hamburger menu on mobile
 */
const Navbar: React.FC<NavbarProps> = ({ authToken, onLogout }) => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isLoggedIn = authToken !== null;

  const handleLogin = () => {
    navigate('/login');
    setMobileMenuOpen(false);
  };

  const handleSignUp = () => {
    navigate('/signup');
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    onLogout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const handleScrollLink = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-2xl font-extrabold text-blue-600 tracking-tight hover:text-blue-700 transition-colors cursor-pointer"
          >
            Subiqo
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <button
              onClick={() => handleScrollLink('benefits')}
              className="text-gray-600 hover:text-blue-600 font-medium transition-colors cursor-pointer"
            >
              Benefits
            </button>
            <button
              onClick={() => handleScrollLink('how-it-works')}
              className="text-gray-600 hover:text-blue-600 font-medium transition-colors cursor-pointer"
            >
              How It Works
            </button>
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="text-gray-600 hover:text-blue-600 font-medium transition-colors cursor-pointer"
              >
                Logout
              </button>
            ) : (
              <>
                <button
                  onClick={handleLogin}
                  className="text-gray-600 hover:text-blue-600 font-medium transition-colors cursor-pointer"
                >
                  Login
                </button>
                <button
                  onClick={handleSignUp}
                  className="px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg 
                             hover:bg-blue-700 shadow-md hover:shadow-lg 
                             transition-all duration-200 cursor-pointer"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white shadow-lg">
          <div className="px-4 py-4 space-y-3">
            <button
              onClick={() => handleScrollLink('benefits')}
              className="block w-full text-left px-4 py-2.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg font-medium transition-colors cursor-pointer"
            >
              Benefits
            </button>
            <button
              onClick={() => handleScrollLink('how-it-works')}
              className="block w-full text-left px-4 py-2.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg font-medium transition-colors cursor-pointer"
            >
              How It Works
            </button>
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="block w-full text-left px-4 py-2.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg font-medium transition-colors cursor-pointer"
              >
                Logout
              </button>
            ) : (
              <>
                <button
                  onClick={handleLogin}
                  className="block w-full text-left px-4 py-2.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg font-medium transition-colors cursor-pointer"
                >
                  Login
                </button>
                <button
                  onClick={handleSignUp}
                  className="block w-full text-center px-4 py-2.5 bg-blue-600 text-white font-semibold rounded-lg 
                             hover:bg-blue-700 shadow-md transition-all duration-200 cursor-pointer"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;