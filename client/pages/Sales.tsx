import { useEffect, useRef, useState } from 'react';
import { Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useSales } from '@/hooks/useSales';
import { UploadSalesResponse } from '@shared/api';

export default function Sales() {
  const { report, loading, error, fetchReport, uploadSales } = useSales();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadSalesResponse | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [selectedArea, setSelectedArea] = useState<'all' | 'dineIn' | 'online' | 'parcel'>('all');

  useEffect(() => {
    fetchReport();
  }, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);
    setUploadResult(null);

    try {
      const result = await uploadSales(file);
      setUploadResult(result);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to upload file');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const getFilteredData = () => {
    return report.map((row) => {
      if (selectedArea === 'dineIn') {
        return { ...row, totalQty: row.dineInQty };
      } else if (selectedArea === 'online') {
        return { ...row, totalQty: row.onlineQty || 0 };
      } else if (selectedArea === 'parcel') {
        return { ...row, totalQty: row.parcelQty };
      }
      return row;
    });
  };

  const filteredReport = getFilteredData();
  const totalQty = filteredReport.reduce((sum, row) => sum + row.totalQty, 0);
  const totalDineIn = report.reduce((sum, row) => sum + row.dineInQty, 0);
  const totalOnline = report.reduce((sum, row) => sum + (row.onlineQty || 0), 0);
  const totalParcel = report.reduce((sum, row) => sum + row.parcelQty, 0);

  if (error && !report.length) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-800">
            <h3 className="text-lg font-semibold mb-2">Error</h3>
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Sales Upload & Report</h1>
            <p className="text-gray-600 mt-1">Upload Excel or CSV files to track sales</p>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg font-medium"
          >
            <Upload size={20} />
            {isUploading ? 'Uploading...' : 'Upload File'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        {/* Upload Status Messages */}
        {uploadResult && (
          <div
            className={`mb-6 p-4 rounded-lg border ${
              uploadResult.success
                ? 'bg-green-50 border-green-200'
                : 'bg-yellow-50 border-yellow-200'
            }`}
          >
            <div className="flex items-start gap-3">
              {uploadResult.success ? (
                <CheckCircle2 className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
              ) : (
                <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={20} />
              )}
              <div>
                <p
                  className={`font-semibold ${
                    uploadResult.success ? 'text-green-800' : 'text-yellow-800'
                  }`}
                >
                  {uploadResult.success ? 'Upload Successful' : 'Upload Completed with Issues'}
                </p>
                <p className={uploadResult.success ? 'text-green-700' : 'text-yellow-700'}>
                  Processed: {uploadResult.processedRows} rows
                  {uploadResult.skippedRows > 0 && ` • Skipped: ${uploadResult.skippedRows} rows`}
                </p>
                {uploadResult.errors.length > 0 && (
                  <details className="mt-3 text-sm">
                    <summary className="cursor-pointer font-medium underline">
                      View {uploadResult.errors.length} error
                      {uploadResult.errors.length !== 1 ? 's' : ''}
                    </summary>
                    <ul className="mt-2 space-y-1 ml-4 list-disc">
                      {uploadResult.errors.map((err, idx) => (
                        <li key={idx}>
                          Row {err.row}: {err.reason}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            </div>
          </div>
        )}

        {uploadError && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="font-semibold text-red-800">Upload Failed</p>
              <p className="text-red-700">{uploadError}</p>
            </div>
          </div>
        )}

        {/* Area Tabs */}
        {report.length > 0 && (
          <div className="mb-8">
            <div className="flex gap-2 mb-6 border-b border-gray-200">
              <button
                onClick={() => setSelectedArea('all')}
                className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                  selectedArea === 'all'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                All Areas
              </button>
              <button
                onClick={() => setSelectedArea('dineIn')}
                className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                  selectedArea === 'dineIn'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Dining
              </button>
              <button
                onClick={() => setSelectedArea('online')}
                className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                  selectedArea === 'online'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Online
              </button>
              <button
                onClick={() => setSelectedArea('parcel')}
                className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                  selectedArea === 'parcel'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Parcel
              </button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm text-gray-600">
                  {selectedArea === 'all' ? 'Total Quantity' : `${selectedArea === 'dineIn' ? 'Dining' : selectedArea === 'online' ? 'Online' : 'Parcel'} Quantity`}
                </p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{totalQty}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm text-gray-600">Dining</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">{totalDineIn}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm text-gray-600">Online</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{totalOnline}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm text-gray-600">Parcel</p>
                <p className="text-3xl font-bold text-purple-600 mt-2">{totalParcel}</p>
              </div>
            </div>
          </div>
        )}

        {/* Report Table */}
        <div className="bg-white rounded-lg shadow">
          {loading && !report.length ? (
            <div className="flex items-center justify-center p-12">
              <p className="text-gray-500">Loading sales report...</p>
            </div>
          ) : report.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12">
              <p className="text-gray-500">No sales data yet</p>
              <p className="text-sm text-gray-600 mt-2">
                Upload an Excel or CSV file to get started
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Item Name
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Group
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Category
                    </th>
                    {selectedArea === 'all' && (
                      <>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">
                          Dining
                        </th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">
                          Online
                        </th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">
                          Parcel
                        </th>
                      </>
                    )}
                    <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredReport.map((row, idx) => (
                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {row.itemName}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{row.groupName}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {row.categoryName}
                      </td>
                      {selectedArea === 'all' && (
                        <>
                          <td className="px-6 py-4 text-sm text-center text-gray-900 font-medium">
                            {row.dineInQty}
                          </td>
                          <td className="px-6 py-4 text-sm text-center text-gray-900 font-medium">
                            {row.onlineQty || 0}
                          </td>
                          <td className="px-6 py-4 text-sm text-center text-gray-900 font-medium">
                            {row.parcelQty}
                          </td>
                        </>
                      )}
                      <td className="px-6 py-4 text-sm text-center text-gray-900 font-bold bg-gray-50">
                        {row.totalQty}
                      </td>
                    </tr>
                  ))}
                </tbody>
                {filteredReport.length > 0 && (
                  <tfoot className="bg-gray-100 font-semibold text-gray-900 border-t border-gray-200">
                    <tr>
                      <td colSpan={3} className="px-6 py-3 text-sm">
                        TOTAL
                      </td>
                      {selectedArea === 'all' && (
                        <>
                          <td className="px-6 py-3 text-sm text-center">{totalDineIn}</td>
                          <td className="px-6 py-3 text-sm text-center">{totalOnline}</td>
                          <td className="px-6 py-3 text-sm text-center">{totalParcel}</td>
                        </>
                      )}
                      <td className="px-6 py-3 text-sm text-center">{totalQty}</td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
