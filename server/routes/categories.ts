import { RequestHandler } from 'express';
import { getDatabase, getConnectionError } from '../db';
import { CategoryResponse, DatabaseStatusResponse } from '@shared/api';

export const handleCheckDatabaseStatus: RequestHandler = async (_req, res) => {
  try {
    const error = getConnectionError();
    const response: DatabaseStatusResponse = {
      connected: !error,
      error: error ? error.message : undefined,
    };
    res.json(response);
  } catch (error) {
    console.error('Error in handleCheckDatabaseStatus:', error);
    res.status(500).json({
      connected: false,
      error: error instanceof Error ? error.message : 'Unknown error checking database status',
    });
  }
};

export const handleGetCategories: RequestHandler = async (_req, res) => {
  try {
    const connectionError = getConnectionError();
    if (connectionError) {
      res.status(503).json({
        error: 'Database not connected: ' + connectionError.message,
      });
      return;
    }

    const db = getDatabase();
    const collection = db.collection('categories');
    const categories = await collection.find({}).toArray();
    const response: CategoryResponse[] = categories.map((cat: any) => ({
      _id: cat._id.toString(),
      name: cat.name,
    }));
    res.json(response);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to fetch categories',
    });
  }
};

export const handleCreateCategory: RequestHandler = async (req, res) => {
  try {
    const connectionError = getConnectionError();
    if (connectionError) {
      res.status(503).json({
        error: 'Database not connected: ' + connectionError.message,
      });
      return;
    }

    const { name } = req.body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      res.status(400).json({ error: 'Category name is required' });
      return;
    }

    const db = getDatabase();
    const collection = db.collection('categories');

    // Check if category already exists
    const existing = await collection.findOne({ name: name.trim() });
    if (existing) {
      res.json({
        _id: existing._id.toString(),
        name: existing.name,
      });
      return;
    }

    const result = await collection.insertOne({ name: name.trim() });
    res.json({
      _id: result.insertedId.toString(),
      name: name.trim(),
    });
  } catch (error) {
    console.error('Error creating category:', error);
    if ((error as any).code === 11000) {
      res.status(400).json({ error: 'Category already exists' });
    } else {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to create category',
      });
    }
  }
};
