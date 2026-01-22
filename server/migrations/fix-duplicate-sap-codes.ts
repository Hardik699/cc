import 'dotenv/config';
import { MongoClient } from 'mongodb';
import { randomBytes } from 'crypto';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant_db';
const DB_NAME = process.env.MONGODB_DB_NAME || 'restaurant_db';

function generateUniqueSapCode(): string {
  return randomBytes(12).toString('hex');
}

async function fixDuplicateSapCodes() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');

    const db = client.db(DB_NAME);
    const variationsCollection = db.collection('variations');

    // Find all variations
    const allVariations = await variationsCollection.find({}).toArray();
    console.log(`\n📊 Total variations found: ${allVariations.length}`);

    // Group by sapCode to find duplicates
    const sapCodeMap = new Map<string, any[]>();
    
    for (const variation of allVariations) {
      const sapCode = variation.sapCode;
      if (!sapCodeMap.has(sapCode)) {
        sapCodeMap.set(sapCode, []);
      }
      sapCodeMap.get(sapCode)!.push(variation);
    }

    // Find duplicates
    const duplicates = Array.from(sapCodeMap.entries())
      .filter(([_, variations]) => variations.length > 1)
      .map(([sapCode, variations]) => ({ sapCode, variations }));

    if (duplicates.length === 0) {
      console.log('✅ No duplicate SAP codes found!');
      return;
    }

    console.log(`\n⚠️  Found ${duplicates.length} duplicate SAP codes\n`);

    // Fix duplicates by generating new SAP codes for all but the first
    let updatedCount = 0;
    
    for (const { sapCode, variations } of duplicates) {
      console.log(`🔧 Fixing SAP code "${sapCode}" (${variations.length} variations)`);
      
      // Keep the first variation as-is, generate new codes for the rest
      for (let i = 1; i < variations.length; i++) {
        const variation = variations[i];
        let newSapCode = generateUniqueSapCode();
        
        // Make sure the new code is unique
        while (sapCodeMap.has(newSapCode)) {
          newSapCode = generateUniqueSapCode();
        }
        
        await variationsCollection.updateOne(
          { _id: variation._id },
          { $set: { sapCode: newSapCode } }
        );
        
        console.log(`  └─ Updated variation ${variation.itemId} → ${newSapCode}`);
        updatedCount++;
        sapCodeMap.set(newSapCode, [{ ...variation, sapCode: newSapCode }]);
      }
    }

    console.log(`\n✅ Fixed ${updatedCount} duplicate SAP codes!`);
    console.log('🎉 All SAP codes are now unique!');
  } catch (error) {
    console.error('❌ Error fixing duplicate SAP codes:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('\n✅ Database connection closed');
  }
}

fixDuplicateSapCodes();
