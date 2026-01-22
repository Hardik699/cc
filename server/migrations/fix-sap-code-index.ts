import 'dotenv/config';
import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant_db';
const DB_NAME = process.env.MONGODB_DB_NAME || 'restaurant_db';

async function fixSapCodeIndex() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');

    const db = client.db(DB_NAME);
    const variationsCollection = db.collection('variations');

    // Get all existing indexes
    const indexesList = await variationsCollection.listIndexes().toArray();
    console.log('\n📋 Current indexes:');
    indexesList.forEach(index => {
      console.log(`  - ${index.name}:`, index.key);
    });

    // Drop the old sapCode unique index if it exists
    const indexNames = indexesList.map(i => i.name);

    if (indexNames.includes('sapCode_1')) {
      console.log('\n🔧 Dropping old unique sapCode index...');
      await variationsCollection.dropIndex('sapCode_1');
      console.log('✅ Dropped sapCode_1 index');
    }

    // Drop the composite index if it exists (to recreate fresh)
    if (indexNames.includes('sapCode_1_areaType_1')) {
      console.log('🔧 Dropping old composite index...');
      await variationsCollection.dropIndex('sapCode_1_areaType_1');
      console.log('✅ Dropped sapCode_1_areaType_1 index');
    }

    // Create new composite index (sapCode + areaType)
    // This allows same SAP code across different area types
    console.log('\n🔨 Creating new composite index...');
    await variationsCollection.createIndex(
      { sapCode: 1, areaType: 1 },
      { unique: true, sparse: true }
    );
    console.log('✅ Created composite index: sapCode + areaType');

    // Create index on itemId for faster queries
    if (!indexNames.includes('itemId_1')) {
      console.log('🔨 Creating itemId index...');
      await variationsCollection.createIndex({ itemId: 1 });
      console.log('✅ Created itemId index');
    }

    // Show final indexes
    const finalIndexesList = await variationsCollection.listIndexes().toArray();
    console.log('\n📋 Final indexes:');
    finalIndexesList.forEach(index => {
      console.log(`  - ${index.name}:`, index.key);
    });

    console.log('\n🎉 SAP Code index fixed! You can now use the same SAP code across different area types.');
  } catch (error) {
    console.error('❌ Error fixing SAP Code index:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('\n✅ Database connection closed');
  }
}

fixSapCodeIndex();
