import { useState, useCallback } from 'react';
import { SalesReportResponse, UploadSalesResponse, SalesReportRow } from '@shared/api';

export function useSales() {
  const [report, setReport] = useState<SalesReportRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/sales/report');
      if (!response.ok) {
        throw new Error('Failed to fetch sales report');
      }
      const data: SalesReportResponse = await response.json();
      setReport(data.report);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  const uploadSales = useCallback(
    async (file: File): Promise<UploadSalesResponse> => {
      setLoading(true);
      setError(null);
      try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/sales/upload', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to upload sales');
        }

        const result: UploadSalesResponse = await response.json();

        // Refresh report after upload
        await fetchReport();

        return result;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [fetchReport]
  );

  return {
    report,
    loading,
    error,
    fetchReport,
    uploadSales,
  };
}
