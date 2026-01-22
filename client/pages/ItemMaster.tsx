import { useEffect, useState } from 'react';
import { Plus, ChevronDown, Edit } from 'lucide-react';
import { useItems } from '@/hooks/useItems';
import { useCategories } from '@/hooks/useCategories';
import AddItemModal from '@/components/AddItemModal';
import EditItemModal from '@/components/EditItemModal';
import { CreateItemRequest, ItemWithVariationsResponse } from '@shared/api';

export default function ItemMaster() {
  const { items, loading, error, fetchItems, createItem, updateItem } = useItems();
  const { fetchCategories } = useCategories();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ItemWithVariationsResponse | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
    fetchItems();
  }, []);

  const handleCreateItem = async (itemData: CreateItemRequest) => {
    setIsCreating(true);
    try {
      await createItem(itemData);
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditItem = (item: ItemWithVariationsResponse) => {
    setEditingItem(item);
    setIsEditModalOpen(true);
  };

  const handleUpdateItem = async (itemData: CreateItemRequest) => {
    setIsCreating(true);
    try {
      if (editingItem) {
        await updateItem(editingItem.itemId, itemData);
        setIsEditModalOpen(false);
        setEditingItem(null);
      }
    } finally {
      setIsCreating(false);
    }
  };

  if (error && !items.length) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-800">
            <h3 className="text-lg font-semibold mb-2">Error</h3>
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Item Master</h1>
            <p className="text-gray-600 mt-1">Manage items and variations</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
          >
            <Plus size={20} /> Add Item
          </button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow">
          {loading && !items.length ? (
            <div className="flex items-center justify-center p-12">
              <p className="text-gray-500">Loading items...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12">
              <p className="text-gray-500 mb-4">No items yet</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Create your first item
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Item ID
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Item Name
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Group
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Base Price
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      SAP Code Count
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {items.map((item) => (
                    <ItemRow
                      key={item._id}
                      item={item}
                      isExpanded={expandedItemId === item._id}
                      onToggleExpand={() =>
                        setExpandedItemId(
                          expandedItemId === item._id ? null : item._id
                        )
                      }
                      onEdit={handleEditItem}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Stats */}
        {items.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">Total Items</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{items.length}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">Total Variations</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {items.reduce((sum, item) => sum + (item.sapCodeCount || 0), 0)}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">Categories</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {new Set(items.map((item) => item.categoryId)).size}
              </p>
            </div>
          </div>
        )}
      </div>

      <AddItemModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateItem}
        isLoading={isCreating}
      />

      {editingItem && (
        <EditItemModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingItem(null);
          }}
          onSubmit={handleUpdateItem}
          isLoading={isCreating}
          item={editingItem}
        />
      )}
    </div>
  );
}

interface ItemRowProps {
  item: ItemWithVariationsResponse;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onEdit: (item: ItemWithVariationsResponse) => void;
}

function ItemRow({ item, isExpanded, onToggleExpand, onEdit }: ItemRowProps) {
  return (
    <>
      <tr className="hover:bg-gray-50 transition-colors">
        <td className="px-6 py-4 text-sm font-semibold text-gray-900">
          {item.itemId}
        </td>
        <td className="px-6 py-4 text-sm text-gray-900">{item.name}</td>
        <td className="px-6 py-4 text-sm text-gray-600">{item.groupName}</td>
        <td className="px-6 py-4 text-sm text-gray-600">
          {item.categoryId || '-'}
        </td>
        <td className="px-6 py-4 text-sm text-gray-900 font-medium">
          ₹{item.basePrice.toFixed(2)}
        </td>
        <td className="px-6 py-4 text-sm text-gray-900 font-semibold">
          {item.sapCodeCount}
        </td>
        <td className="px-6 py-4 text-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onEdit(item)}
              className="inline-flex items-center gap-1 text-green-600 hover:text-green-700 font-medium"
            >
              <Edit size={16} /> Edit
            </button>
            <button
              onClick={onToggleExpand}
              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
            >
              <ChevronDown
                size={16}
                className={`transform transition-transform ${
                  isExpanded ? 'rotate-180' : ''
                }`}
              />
              {isExpanded ? 'Hide' : 'Show'}
            </button>
          </div>
        </td>
      </tr>
      {isExpanded && (
        <tr className="bg-gray-50">
          <td colSpan={7} className="px-6 py-4">
            <div className="space-y-3">
              <p className="font-semibold text-sm text-gray-900">Variations:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {item.variations.map((variation, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-gray-200 rounded-lg p-4"
                  >
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-gray-600">Variation</p>
                        <p className="font-medium text-gray-900">
                          {variation.variationName}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Area</p>
                        <p className="font-medium text-gray-900">
                          {variation.areaType.replace('_', ' ')}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Price</p>
                        <p className="font-medium text-gray-900">
                          ₹{variation.price.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">SAP Code</p>
                        <p className="font-mono font-medium text-gray-900">
                          {variation.sapCode}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
