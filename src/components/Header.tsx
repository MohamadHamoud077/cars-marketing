import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Car, User, Menu, X, LogOut, Heart } from "lucide-react";
import { useUser } from "../context/UserContext";

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <Car className="h-8 w-8 text-blue-600 group-hover:text-blue-700 transition-colors" />
            <span className="text-xl font-bold text-gray-900">CarMarket</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
            >
              Home
            </Link>
            <Link
              to="/cars"
              className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
            >
              Browse Cars
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  to="/add-car"
                  className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
                >
                  Sell Car
                </Link>
                <Link
                  to="/messages"
                  className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
                >
                  Messages
                </Link>
              </>
            )}
          </nav>

          {/* User Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <Link
                  to="/dashboard?tab=favorites"
                  className="relative p-2 text-gray-700 hover:text-red-600 transition-colors"
                  title="My Favorites"
                >
                  <Heart className="h-6 w-6" />
                  {user?.favorites && user.favorites.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {user.favorites.length}
                    </span>
                  )}
                </Link>
                <Link
                  to="/dashboard"
                  className="p-2 text-gray-700 hover:text-blue-600 transition-colors"
                  title="My Profile"
                >
                  <User className="h-6 w-6" />
                </Link>
                {user?.role === "admin" && (
                  <Link
                    to="/admin"
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium"
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 text-gray-700 hover:text-red-600 transition-colors"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-md text-gray-700 hover:text-[#2EC4B6] transition-colors"
          >
            {isMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <div className="flex flex-col space-y-4">
              <Link
                to="/"
                className="text-gray-700 hover:text-[#2EC4B6] transition-colors font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/cars"
                className="text-gray-700 hover:text-[#2EC4B6] transition-colors font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Browse Cars
              </Link>
              {isAuthenticated ? (
                <>
                  <Link
                    to="/add-car"
                    className="text-gray-700 hover:text-[#2EC4B6] transition-colors font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sell Car
                  </Link>
                  <Link
                    to="/messages"
                    className="text-gray-700 hover:text-[#2EC4B6] transition-colors font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Messages
                  </Link>
                  <Link
                    to="/dashboard?tab=favorites"
                    className="text-gray-700 hover:text-red-600 transition-colors font-medium flex items-center space-x-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Heart className="h-5 w-5" />
                    <span>Favorites ({user?.favorites?.length || 0})</span>
                  </Link>
                  <Link
                    to="/dashboard"
                    className="text-gray-700 hover:text-[#2EC4B6] transition-colors font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  {user?.role === "admin" && (
                    <Link
                      to="/admin"
                      className="text-[#FE9F1C] hover:text-[#FE9F1C]/80 transition-colors font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="text-left text-gray-700 hover:text-red-600 transition-colors font-medium"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-gray-700 hover:text-[#2EC4B6] transition-colors font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="text-gray-700 hover:text-[#2EC4B6] transition-colors font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
