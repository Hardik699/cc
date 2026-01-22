/**
 * Shared types between client and server
 * Database models and API response types
 */

// Database Collection Types
export interface Category {
  _id?: string;
  name: string;
}

export interface Item {
  _id?: string;
  itemId: string;
  name: string;
  categoryId: string;
  groupName: string;
  basePrice: number;
}

export interface Variation {
  _id?: string;
  itemId: string;
  variationName: string;
  areaType: 'DINE_IN' | 'ONLINE' | 'PARCEL';
  price: number;
  sapCode: string;
}

export interface SalesSummary {
  _id?: string;
  itemId: string;
  dineInQty: number;
  onlineQty: number;
  parcelQty: number;
  totalQty: number;
}

export interface SalesLog {
  _id?: string;
  sapCode: string;
  qty: number;
  areaType: 'DINE_IN' | 'ONLINE' | 'PARCEL';
  uploadedAt: Date;
}

// API Response Types
export interface DatabaseStatusResponse {
  connected: boolean;
  error?: string;
}

export interface CategoryResponse {
  _id: string;
  name: string;
}

export interface ItemWithVariationsResponse {
  _id: string;
  itemId: string;
  name: string;
  categoryId: string;
  groupName: string;
  basePrice: number;
  variations: Variation[];
  sapCodeCount: number;
}

export interface CreateItemRequest {
  name: string;
  categoryName: string;
  basePrice: number;
  variations: {
    variationName: string;
    areaType: 'DINE_IN' | 'ONLINE' | 'PARCEL';
    price: number;
    sapCode: string;
  }[];
}

export interface CreateItemResponse {
  success: boolean;
  itemId?: string;
  error?: string;
}

export interface AllItemsResponse {
  items: ItemWithVariationsResponse[];
  total: number;
}

export interface SalesReportRow {
  itemName: string;
  groupName: string;
  categoryName: string;
  dineInQty: number;
  onlineQty: number;
  parcelQty: number;
  totalQty: number;
}

export interface SalesReportResponse {
  report: SalesReportRow[];
  totalItems: number;
  totalQty: number;
}

export interface UploadSalesRequest {
  file: File;
}

export interface UploadSalesResponse {
  success: boolean;
  processedRows: number;
  skippedRows: number;
  errors: {
    row: number;
    sapCode: string;
    reason: string;
  }[];
}

export interface DemoResponse {
  message: string;
}
