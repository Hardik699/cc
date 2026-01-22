import { RequestHandler } from 'express';
import { getDatabase, getConnectionError } from '../db';
import {
  CreateItemRequest,
  CreateItemResponse,
  ItemWithVariationsResponse,
  AllItemsResponse,
} from '@shared/api';

async function getNextItemId(db: any): Promise<string> {
  const itemsCollection = db.collection('items');
  const lastItem = await itemsCollection
    .find({})
    .sort({ itemId: -1 })
    .limit(1)
    .toArray();

  if (lastItem.length === 0) {
    return '0001';
  }

  const lastId = parseInt(lastItem[0].itemId, 10);
  const nextId = lastId + 1;
  return String(nextId).padStart(4, '0');
}

export const handleGetAllItems: RequestHandler = async (_req, res) => {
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
    const variationsCollection = db.collection('variations');
    const categoriesCollection = db.collection('categories');

    const items = await itemsCollection.find({}).toArray();

    const itemsWithVariations: ItemWithVariationsResponse[] = await Promise.all(
      items.map(async (item: any) => {
        const variations = await variationsCollection
          .find({ itemId: item.itemId })
          .toArray();

        const category = await categoriesCollection.findOne({
          _id: item.categoryId,
        });

        return {
          _id: item._id.toString(),
          itemId: item.itemId,
          name: item.name,
          categoryId: item.categoryId.toString(),
          groupName: item.groupName,
          basePrice: item.basePrice,
          variations: variations.map((v: any) => ({
            _id: v._id?.toString(),
            itemId: v.itemId,
            variationName: v.variationName,
            areaType: v.areaType,
            price: v.price,
            sapCode: v.sapCode,
          })),
          sapCodeCount: variations.length,
        };
      })
    );

    const response: AllItemsResponse = {
      items: itemsWithVariations,
      total: itemsWithVariations.length,
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to fetch items',
    });
  }
};

export const handleUpdateItem: RequestHandler = async (req, res) => {
  try {
    const connectionError = getConnectionError();
    if (connectionError) {
      res.status(503).json({
        error: 'Database not connected: ' + connectionError.message,
      });
      return;
    }

    const { itemId } = req.params;
    const { name, categoryName, basePrice, variations } = req.body as CreateItemRequest;

    // Validation
    if (!name || !categoryName || basePrice === undefined || !Array.isArray(variations)) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    if (variations.length === 0) {
      res.status(400).json({ error: 'At least one variation is required' });
      return;
    }

    const db = getDatabase();
    const categoriesCollection = db.collection('categories');
    const itemsCollection = db.collection('items');
    const variationsCollection = db.collection('variations');

    // Create or get category
    let category = await categoriesCollection.findOne({ name: categoryName.trim() });
    if (!category) {
      const insertResult = await categoriesCollection.insertOne({
        name: categoryName.trim(),
      });
      category = { _id: insertResult.insertedId, name: categoryName.trim() };
    }

    // Update item
    await itemsCollection.updateOne(
      { itemId },
      {
        $set: {
          name: name.trim(),
          categoryId: category._id,
          groupName: categoryName.trim(),
          basePrice: parseFloat(String(basePrice)),
        },
      }
    );

    // Delete existing variations
    await variationsCollection.deleteMany({ itemId });

    // Create new variations
    const variationDocs = variations.map((v) => ({
      itemId,
      variationName: v.variationName.trim(),
      areaType: v.areaType,
      price: parseFloat(String(v.price)),
      sapCode: v.sapCode.trim(),
    }));

    await variationsCollection.insertMany(variationDocs);

    const response: CreateItemResponse = {
      success: true,
      itemId,
    };

    res.json(response);
  } catch (error) {
    console.error('Error updating item:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update item',
    });
  }
};

export const handleCreateItem: RequestHandler = async (req, res) => {
  try {
    const connectionError = getConnectionError();
    if (connectionError) {
      res.status(503).json({
        error: 'Database not connected: ' + connectionError.message,
      });
      return;
    }

    const { name, categoryName, basePrice, variations } = req.body as CreateItemRequest;

    // Validation
    if (!name || !categoryName || basePrice === undefined || !Array.isArray(variations)) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    if (variations.length === 0) {
      res.status(400).json({ error: 'At least one variation is required' });
      return;
    }

    const db = getDatabase();
    const categoriesCollection = db.collection('categories');
    const itemsCollection = db.collection('items');
    const variationsCollection = db.collection('variations');

    // Create or get category
    let category = await categoriesCollection.findOne({ name: categoryName.trim() });
    if (!category) {
      const insertResult = await categoriesCollection.insertOne({
        name: categoryName.trim(),
      });
      category = { _id: insertResult.insertedId, name: categoryName.trim() };
    }

    // Generate next item ID
    const nextItemId = await getNextItemId(db);


    // Create item
    const itemResult = await itemsCollection.insertOne({
      itemId: nextItemId,
      name: name.trim(),
      categoryId: category._id,
      groupName: categoryName.trim(),
      basePrice: parseFloat(String(basePrice)),
    });

    // Create variations
    const variationDocs = variations.map((v) => ({
      itemId: nextItemId,
      variationName: v.variationName.trim(),
      areaType: v.areaType,
      price: parseFloat(String(v.price)),
      sapCode: v.sapCode.trim(),
    }));

    await variationsCollection.insertMany(variationDocs);

    // Initialize sales_summary
    const salesCollection = db.collection('sales_summary');
    await salesCollection.insertOne({
      itemId: nextItemId,
      dineInQty: 0,
      onlineQty: 0,
      parcelQty: 0,
      totalQty: 0,
    });

    const response: CreateItemResponse = {
      success: true,
      itemId: nextItemId,
    };

    res.json(response);
  } catch (error) {
    console.error('Error creating item:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create item',
    });
  }
};
