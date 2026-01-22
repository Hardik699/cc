import { Link } from 'react-router-dom';
import { Package, TrendingUp, Zap, Lock } from 'lucide-react';

export default function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-2xl">RS</span>
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
            RestaurantSync
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Manage your restaurant inventory and track sales across all platforms with accuracy and ease.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/items"
              className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all"
            >
              <Package size={20} /> Manage Items
            </Link>
            <Link
              to="/sales"
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-blue-600 px-8 py-3 rounded-lg font-semibold border-2 border-blue-600 transition-all"
            >
              <TrendingUp size={20} /> Track Sales
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow">
            <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Package className="text-blue-600" size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Item Master</h3>
            <p className="text-gray-600">
              Create and manage items with multiple variations. Assign SAP codes for tracking and auto-generate item IDs.
            </p>
            <Link
              to="/items"
              className="text-blue-600 hover:text-blue-700 font-semibold mt-4 inline-block"
            >
              Go to Items →
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow">
            <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <TrendingUp className="text-green-600" size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Sales Upload</h3>
            <p className="text-gray-600">
              Upload Excel/CSV files with sales data. Automatically matches SAP codes and tracks quantities by area type.
            </p>
            <Link
              to="/sales"
              className="text-green-600 hover:text-green-700 font-semibold mt-4 inline-block"
            >
              Go to Sales →
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow">
            <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Lock className="text-purple-600" size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Safe & Atomic</h3>
            <p className="text-gray-600">
              MongoDB Atlas integration with atomic operations. Zero calculation errors, no duplicates, and full audit logs.
            </p>
          </div>
        </div>

        {/* Key Features */}
        <div className="bg-white rounded-xl shadow-lg p-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Key Features</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <Zap className="text-blue-600 flex-shrink-0 mt-1" size={20} />
                  <span className="text-gray-700">
                    <strong>Auto Item IDs:</strong> Automatically generated and unique item identifiers
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Zap className="text-blue-600 flex-shrink-0 mt-1" size={20} />
                  <span className="text-gray-700">
                    <strong>Variations:</strong> Multiple variations per item with area-specific pricing
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Zap className="text-blue-600 flex-shrink-0 mt-1" size={20} />
                  <span className="text-gray-700">
                    <strong>SAP Code Mapping:</strong> Unique codes for matching sales data
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Zap className="text-blue-600 flex-shrink-0 mt-1" size={20} />
                  <span className="text-gray-700">
                    <strong>Area Tracking:</strong> Track sales by Dine In, Parcel, Swiggy, and Zomato
                  </span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Supported Area Types</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-600">
                  <p className="font-semibold text-blue-900">Dine In</p>
                  <p className="text-sm text-blue-700">Restaurant tables</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4 border-l-4 border-purple-600">
                  <p className="font-semibold text-purple-900">Parcel</p>
                  <p className="text-sm text-purple-700">Takeaway orders</p>
                </div>
                <div className="bg-orange-50 rounded-lg p-4 border-l-4 border-orange-600">
                  <p className="font-semibold text-orange-900">Swiggy</p>
                  <p className="text-sm text-orange-700">Food delivery</p>
                </div>
                <div className="bg-red-50 rounded-lg p-4 border-l-4 border-red-600">
                  <p className="font-semibold text-red-900">Zomato</p>
                  <p className="text-sm text-red-700">Food delivery</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-16 text-gray-600">
          <p>
            Built with MongoDB Atlas for secure, reliable data management
          </p>
        </div>
      </div>
    </div>
  );
}
