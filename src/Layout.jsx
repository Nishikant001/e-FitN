import { Outlet } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

export default function Layout() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <a href="/" className="flex-shrink-0 flex items-center">
                <Briefcase className="h-8 w-8 text-teal-600" />
                <span className="ml-2 text-xl font-bold text-gray-800">
                  IssueTrack
                </span>
              </a>
            </div>
            <div className="flex items-center space-x-4">
              {/* You can add navigation links here */}
            </div>
          </div>
        </div>
      </nav>

      {/* Main content - this is where child routes will be rendered */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <Briefcase className="h-6 w-6 text-gray-400" />
              <span className="ml-2 text-sm font-semibold text-gray-500">
                IssueTrack
              </span>
            </div>
            <div className="flex items-center space-x-6">
              <a href="#" className="text-sm text-gray-500 hover:text-gray-700">
                Privacy
              </a>
              <a href="#" className="text-sm text-gray-500 hover:text-gray-700">
                Terms
              </a>
              <a href="#" className="text-sm text-gray-500 hover:text-gray-700">
                Contact
              </a>
            </div>
            <div className="mt-4 md:mt-0 text-gray-400 text-xs">
              © 2025 IssueTrack. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}