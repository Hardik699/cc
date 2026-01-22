import { Link, useLocation } from 'react-router-dom';
import { useDatabaseStatus } from '@/hooks/useDatabaseStatus';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function Navigation() {
  const location = useLocation();
  const { connected, error } = useDatabaseStatus();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo & Brand */}
          <Link
            to="/"
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">RS</span>
            </div>
            <span className="font-bold text-gray-900 hidden sm:inline">
              RestaurantSync
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-8">
            <Link
              to="/items"
              className={`text-sm font-medium transition-colors ${
                isActive('/items')
                  ? 'text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Item Master
            </Link>
            <Link
              to="/sales"
              className={`text-sm font-medium transition-colors ${
                isActive('/sales')
                  ? 'text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Sales Upload
            </Link>
          </div>

          {/* Database Status */}
          <div
            className={`flex items-center gap-2 text-sm font-medium ${
              connected ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {connected ? (
              <>
                <CheckCircle2 size={16} />
                <span className="hidden sm:inline">Connected</span>
              </>
            ) : (
              <>
                <AlertCircle size={16} />
                <span className="hidden sm:inline">Disconnected</span>
              </>
            )}
          </div>
        </div>

        {/* Connection Error */}
        {!connected && error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm flex items-start gap-2">
            <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Database Connection Error</p>
              <p className="text-xs opacity-90">{error}</p>
              <p className="text-xs mt-1 opacity-75">
                Please check your internet connection and credentials, then refresh the page.
              </p>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
