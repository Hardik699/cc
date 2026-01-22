import { AlertTriangle } from 'lucide-react';

interface DatabaseErrorScreenProps {
  error?: string;
}

export default function DatabaseErrorScreen({ error }: DatabaseErrorScreenProps) {
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="bg-red-100 p-4 rounded-full">
            <AlertTriangle className="text-red-600" size={48} />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          ❌ Database Connection Failed
        </h1>

        <p className="text-lg font-semibold text-red-600 mb-4">
          MongoDB Atlas is not connected
        </p>

        <p className="text-gray-600 mb-6">
          {error ||
            'Please check your internet connection or database credentials.'}
        </p>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
          <p className="text-sm font-semibold text-blue-900 mb-2">
            What you can do:
          </p>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li>Check your internet connection</li>
            <li>Verify MongoDB Atlas credentials</li>
            <li>Ensure MONGODB_URI environment variable is set</li>
            <li>Verify database cluster is running</li>
          </ul>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
        >
          Refresh & Retry
        </button>

        <p className="text-xs text-gray-500 mt-4">
          No retry silently. Please fix the connection and refresh after fixing.
        </p>
      </div>
    </div>
  );
}
