import { MongoClient, Db } from 'mongodb';

let client: MongoClient | null = null;
let db: Db | null = null;
let connectionError: Error | null = null;

export async function initializeDatabase(): Promise<{
  db: Db | null;
  error: Error | null;
}> {
  if (db && !connectionError) {
    return { db, error: null };
  }

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant_db';

    console.log('🔗 Attempting to connect to MongoDB...');

    client = new MongoClient(mongoUri, {
      maxPoolSize: 10,
      minPoolSize: 1,
      socketTimeoutMS: 10000,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      retryWrites: true,
    });

    await client.connect();
    const adminDb = client.db('admin');
    await adminDb.command({ ping: 1 });

    const dbName = process.env.MONGODB_DB_NAME || 'restaurant_db';
    db = client.db(dbName);

    // Initialize collections and indexes
    await initializeCollections(db);

    connectionError = null;
    console.log('✅ MongoDB connected successfully to:', mongoUri.split('@')[0] + '@***');

    return { db, error: null };
  } catch (error) {
    connectionError = error instanceof Error ? error : new Error(String(error));
    console.error('❌ MongoDB connection failed:', connectionError.message);
    console.error('📍 Make sure MongoDB is running at:', process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant_db');
    return { db: null, error: connectionError };
  }
}

async function initializeCollections(database: Db) {
  const collections = ['categories', 'items', 'variations', 'sales_summary', 'sales_logs'];

  for (const collectionName of collections) {
    try {
      await database.createCollection(collectionName);
    } catch (error) {
      // Collection might already exist, that's fine
    }
  }

  // Create indexes for faster queries
  try {
    const variationsCollection = database.collection('variations');
    // Allow same SAP code across different area types
    await variationsCollection.createIndex({ sapCode: 1, areaType: 1 }, { unique: true, sparse: true });
    await variationsCollection.createIndex({ itemId: 1 });

    const categoriesCollection = database.collection('categories');
    await categoriesCollection.createIndex({ name: 1 }, { unique: true });

    const salesLogsCollection = database.collection('sales_logs');
    await salesLogsCollection.createIndex({ uploadedAt: 1 });
    await salesLogsCollection.createIndex({ sapCode: 1 });

    const itemsCollection = database.collection('items');
    await itemsCollection.createIndex({ itemId: 1 }, { unique: true });
  } catch (error) {
    // Indexes might already exist, that's fine
    console.log('Note: Some indexes may already exist');
  }
}

export function getDatabase(): Db {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
}

export function getConnectionError(): Error | null {
  return connectionError;
}

export async function closeDatabase() {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}
