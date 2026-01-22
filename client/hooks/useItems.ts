import { useState, useCallback } from 'react';
import {
  ItemWithVariationsResponse,
  CreateItemRequest,
  AllItemsResponse,
} from '@shared/api';

export function useItems() {
  const [items, setItems] = useState<ItemWithVariationsResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/items');
      if (!response.ok) {
        throw new Error('Failed to fetch items');
      }
      const data: AllItemsResponse = await response.json();
      setItems(data.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  const createItem = useCallback(
    async (itemData: CreateItemRequest) => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(itemData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to create item');
        }

        const result = await response.json();
        if (result.success) {
          await fetchItems();
          return result;
        } else {
          throw new Error(result.error || 'Failed to create item');
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [fetchItems]
  );

  const updateItem = useCallback(
    async (itemId: string, itemData: CreateItemRequest) => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/items/${itemId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(itemData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update item');
        }

        const result = await response.json();
        if (result.success) {
          await fetchItems();
          return result;
        } else {
          throw new Error(result.error || 'Failed to update item');
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [fetchItems]
  );

  return {
    items,
    loading,
    error,
    fetchItems,
    createItem,
    updateItem,
  };
}
