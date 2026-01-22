import { RequestHandler } from 'express';
import { getDatabase, getConnectionError } from '../db';
import { UploadSalesResponse, SalesReportResponse, SalesReportRow } from '@shared/api';
import * as XLSX from 'xlsx';

export const handleUploadSales: RequestHandler = async (req, res) => {
  try {
    const connectionError = getConnectionError();
    if (connectionError) {
      res.status(503).json({
        error: 'Database not connected: ' + connectionError.message,
      });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const db = getDatabase();
    const fileBuffer = req.file.buffer;

    // Parse Excel/CSV file
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(worksheet) as Record<string, any>[];

    const variationsCollection = db.collection('variations');
    const salesCollection = db.collection('sales_summary');
    const logsCollection = db.collection('sales_logs');

    // Helper function to find a column value by key (case-insensitive, handles various formats)
    const findColumnValue = (row: Record<string, any>, ...possibleKeys: string[]): string => {
      // First, try exact matches
      for (const key of possibleKeys) {
        if (key in row && row[key] !== null && row[key] !== undefined) {
          return String(row[key]).trim();
        }
      }

      // Then try case-insensitive match
      const lowerKeys = possibleKeys.map(k => k.toLowerCase());
      for (const key in row) {
        if (lowerKeys.includes(key.toLowerCase()) && row[key] !== null && row[key] !== undefined) {
          return String(row[key]).trim();
        }
      }

      // Try removing spaces and special characters
      const normalizedKeys = possibleKeys.map(k => k.toLowerCase().replace(/[\s_-]/g, ''));
      for (const key in row) {
        const normalized = key.toLowerCase().replace(/[\s_-]/g, '');
        if (normalizedKeys.includes(normalized) && row[key] !== null && row[key] !== undefined) {
          return String(row[key]).trim();
        }
      }

      return '';
    };

    const errors: Array<{ row: number; sapCode: string; reason: string }> = [];
    let processedRows = 0;

    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      const row = rows[rowIndex];

      // Skip completely empty rows
      if (!row || Object.keys(row).length === 0) {
        continue;
      }

      const sapCode = findColumnValue(row, 'SAP Code', 'sapCode', 'SAPCode', 'sap_code', 'SAP_Code');
      const qtyStr = findColumnValue(row, 'Quantity', 'qty', 'Qty', 'quantity', 'item_quantity', 'itemQuantity', 'item quantity');

      // Parse quantity - handle decimals and convert to int
      const qtyValue = qtyStr ? parseFloat(qtyStr) : null;
      const qty = qtyValue !== null && !isNaN(qtyValue) ? Math.floor(qtyValue) : null;

      if (!sapCode) {
        errors.push({
          row: rowIndex + 1,
          sapCode: '',
          reason: 'SAP Code is missing',
        });
        continue;
      }

      if (qty === null || isNaN(qty)) {
        errors.push({
          row: rowIndex + 1,
          sapCode,
          reason: 'Quantity must be a valid number',
        });
        continue;
      }

      if (qty < 0) {
        errors.push({
          row: rowIndex + 1,
          sapCode,
          reason: 'Quantity cannot be negative',
        });
        continue;
      }

      // Find variation by SAP code
      const variation = await variationsCollection.findOne({ sapCode });

      if (!variation) {
        errors.push({
          row: rowIndex + 1,
          sapCode,
          reason: 'SAP Code not found in system',
        });
        continue;
      }

      // Determine which field to increment based on areaType
      const areaType = variation.areaType;
      let updateField = '';

      switch (areaType) {
        case 'DINE_IN':
          updateField = 'dineInQty';
          break;
        case 'ONLINE':
          updateField = 'onlineQty';
          break;
        case 'PARCEL':
          updateField = 'parcelQty';
          break;
        case 'SWIGGY':
        case 'ZOMATO':
          updateField = 'onlineQty';
          break;
        default:
          errors.push({
            row: rowIndex + 1,
            sapCode,
            reason: `Unknown area type: ${areaType}`,
          });
          continue;
      }

      // Update sales_summary using atomic increment
      const updateResult = await salesCollection.findOneAndUpdate(
        { itemId: variation.itemId },
        {
          $inc: {
            [updateField]: qty,
            totalQty: qty,
          },
        },
        { returnDocument: 'after' }
      );

      if (!updateResult.value) {
        errors.push({
          row: rowIndex + 1,
          sapCode,
          reason: 'Failed to update sales quantity',
        });
        continue;
      }

      // Log the sales entry
      await logsCollection.insertOne({
        sapCode,
        qty,
        areaType,
        uploadedAt: new Date(),
      });

      processedRows++;
    }

    const response: UploadSalesResponse = {
      success: errors.length === 0 || processedRows > 0,
      processedRows,
      skippedRows: errors.length,
      errors,
    };

    res.json(response);
  } catch (error) {
    console.error('Error uploading sales:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to upload sales',
    });
  }
};

export const handleGetSalesReport: RequestHandler = async (_req, res) => {
  try {
    const connectionError = getConnectionError();
    if (connectionError) {
      res.status(503).json({
        error: 'Database not connected: ' + connectionError.message,
      });
      return;
    }

    const db = getDatabase();
    const itemsCollection = db.collection('items');
    const categoriesCollection = db.collection('categories');
    const salesCollection = db.collection('sales_summary');

    const salesSummaries = await salesCollection.find({}).toArray();

    const report: SalesReportRow[] = await Promise.all(
      salesSummaries.map(async (sales: any) => {
        const item = await itemsCollection.findOne({ itemId: sales.itemId });
        const category = await categoriesCollection.findOne({ _id: item?.categoryId });

        return {
          itemName: item?.name || 'Unknown',
          groupName: item?.groupName || 'Unknown',
          categoryName: category?.name || 'Unknown',
          dineInQty: sales.dineInQty || 0,
          onlineQty: sales.onlineQty || 0,
          parcelQty: sales.parcelQty || 0,
          totalQty: sales.totalQty || 0,
        };
      })
    );

    // Sort by item name
    report.sort((a, b) => a.itemName.localeCompare(b.itemName));

    const totalQty = report.reduce((sum, row) => sum + row.totalQty, 0);

    const response: SalesReportResponse = {
      report,
      totalItems: report.length,
      totalQty,
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to fetch sales report',
    });
  }
};
