import { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { CreateItemRequest, ItemWithVariationsResponse } from '@shared/api';

interface VariationInput {
  id: string;
  variationName: string;
  areaType: 'DINE_IN' | 'ONLINE' | 'PARCEL';
  price: string;
  sapCode: string;
}

interface EditItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateItemRequest) => Promise<void>;
  isLoading: boolean;
  item: ItemWithVariationsResponse;
}

export default function EditItemModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  item,
}: EditItemModalProps) {
  const { categories, fetchCategories } = useCategories();
  const [itemName, setItemName] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [variations, setVariations] = useState<VariationInput[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && item) {
      setItemName(item.name);
      setCategoryName(item.groupName);
      setBasePrice(item.basePrice.toString());
      setVariations(
        item.variations.map((v) => ({
          id: v._id || Math.random().toString(),
          variationName: v.variationName,
          areaType: v.areaType as 'DINE_IN' | 'ONLINE' | 'PARCEL',
          price: v.price.toString(),
          sapCode: v.sapCode,
        }))
      );
    }
  }, [isOpen, item]);

  if (!isOpen) return null;

  const addVariation = () => {
    setVariations([
      ...variations,
      {
        id: Date.now().toString(),
        variationName: '',
        areaType: 'DINE_IN',
        price: '',
        sapCode: '',
      },
    ]);
  };

  const removeVariation = (id: string) => {
    if (variations.length > 1) {
      setVariations(variations.filter((v) => v.id !== id));
    }
  };

  const updateVariation = (id: string, field: keyof VariationInput, value: string) => {
    setVariations(
      variations.map((v) => (v.id === id ? { ...v, [field]: value } : v))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!itemName.trim()) {
      setError('Item name is required');
      return;
    }
    if (!categoryName.trim()) {
      setError('Category is required');
      return;
    }
    if (!basePrice || parseFloat(basePrice) <= 0) {
      setError('Base price must be greater than 0');
      return;
    }

    // Validate variations
    for (const variation of variations) {
      if (!variation.variationName.trim()) {
        setError('All variation names are required');
        return;
      }
      if (!variation.price || parseFloat(variation.price) <= 0) {
        setError('All variation prices must be greater than 0');
        return;
      }
      if (!variation.sapCode.trim()) {
        setError('All SAP codes are required');
        return;
      }
    }


    try {
      const requestData: CreateItemRequest = {
        name: itemName.trim(),
        categoryName: categoryName.trim(),
        basePrice: parseFloat(basePrice),
        variations: variations.map((v) => ({
          variationName: v.variationName.trim(),
          areaType: v.areaType,
          price: parseFloat(v.price),
          sapCode: v.sapCode.trim(),
        })),
      };

      await onSubmit(requestData);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update item');
    }
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={handleClose}></div>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-screen overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Edit Item</h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Item Name
              </label>
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g., Biryani"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <div className="flex gap-2">
                <select
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select or create category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="New category..."
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Base Price
              </label>
              <input
                type="number"
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                placeholder="0.00"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Variations
                </label>
                <button
                  type="button"
                  onClick={addVariation}
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  <Plus size={16} /> Add Variation
                </button>
              </div>

              <div className="space-y-4">
                {variations.map((variation, index) => (
                  <div
                    key={variation.id}
                    className="border border-gray-200 rounded-lg p-4 space-y-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-600">
                        Variation {index + 1}
                      </span>
                      {variations.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVariation(variation.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Variation name (e.g., Regular)"
                        value={variation.variationName}
                        onChange={(e) =>
                          updateVariation(variation.id, 'variationName', e.target.value)
                        }
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />

                      <select
                        value={variation.areaType}
                        onChange={(e) =>
                          updateVariation(
                            variation.id,
                            'areaType',
                            e.target.value as any
                          )
                        }
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="DINE_IN">Dining</option>
                        <option value="ONLINE">Online</option>
                        <option value="PARCEL">Parcel</option>
                      </select>

                      <input
                        type="number"
                        placeholder="Price"
                        value={variation.price}
                        onChange={(e) =>
                          updateVariation(variation.id, 'price', e.target.value)
                        }
                        step="0.01"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />

                      <input
                        type="text"
                        placeholder="SAP Code"
                        value={variation.sapCode}
                        onChange={(e) =>
                          updateVariation(variation.id, 'sapCode', e.target.value)
                        }
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50"
              >
                {isLoading ? 'Updating...' : 'Update Item'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
