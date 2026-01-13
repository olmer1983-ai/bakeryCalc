import React, { useState } from 'react';
import { Ingredient } from '../types';
import { Button } from './ui/Button';
import { Trash2, Edit2, Plus, Save, X } from 'lucide-react';

interface Props {
  ingredients: Ingredient[];
  onAdd: (ing: Ingredient) => void;
  onUpdate: (ing: Ingredient) => void;
  onDelete: (id: string) => void;
}

export const IngredientsManager: React.FC<Props> = ({ ingredients, onAdd, onUpdate, onDelete }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Ingredient>>({});
  const [isCreating, setIsCreating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleEditClick = (ing: Ingredient) => {
    setEditingId(ing.id);
    setEditForm({ ...ing });
    setIsCreating(false);
  };

  const handleCreateClick = () => {
    setIsCreating(true);
    setEditingId(null);
    setEditForm({
      name: '',
      kcal: 0,
      protein: 0,
      fat: 0,
      carbs: 0
    });
  };

  const handleSave = () => {
    if (!editForm.name) return;

    const ingData = {
      id: editForm.id || crypto.randomUUID(),
      name: editForm.name,
      kcal: Number(editForm.kcal) || 0,
      protein: Number(editForm.protein) || 0,
      fat: Number(editForm.fat) || 0,
      carbs: Number(editForm.carbs) || 0,
    };

    if (isCreating) {
      onAdd(ingData);
      setIsCreating(false);
    } else {
      onUpdate(ingData);
      setEditingId(null);
    }
    setEditForm({});
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsCreating(false);
    setEditForm({});
  };

  const filteredIngredients = ingredients.filter(i => 
    i.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">База Ингредиентов</h2>
        <div className="flex gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Поиск..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-bakery-500"
          />
          <Button onClick={handleCreateClick} disabled={isCreating || editingId !== null}>
            <Plus className="w-4 h-4 mr-2" />
            Добавить
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-700 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-3">Название</th>
                <th className="px-6 py-3 text-right">Ккал</th>
                <th className="px-6 py-3 text-right">Белки</th>
                <th className="px-6 py-3 text-right">Жиры</th>
                <th className="px-6 py-3 text-right">Углеводы</th>
                <th className="px-6 py-3 text-center">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isCreating && (
                <tr className="bg-bakery-50">
                  <td className="px-6 py-4">
                    <input
                      autoFocus
                      className="w-full border p-1 rounded"
                      placeholder="Название"
                      value={editForm.name || ''}
                      onChange={e => setEditForm({...editForm, name: e.target.value})}
                    />
                  </td>
                  <td className="px-6 py-4"><input type="number" className="w-20 text-right border p-1 rounded" value={editForm.kcal} onChange={e => setEditForm({...editForm, kcal: Number(e.target.value)})} /></td>
                  <td className="px-6 py-4"><input type="number" className="w-20 text-right border p-1 rounded" value={editForm.protein} onChange={e => setEditForm({...editForm, protein: Number(e.target.value)})} /></td>
                  <td className="px-6 py-4"><input type="number" className="w-20 text-right border p-1 rounded" value={editForm.fat} onChange={e => setEditForm({...editForm, fat: Number(e.target.value)})} /></td>
                  <td className="px-6 py-4"><input type="number" className="w-20 text-right border p-1 rounded" value={editForm.carbs} onChange={e => setEditForm({...editForm, carbs: Number(e.target.value)})} /></td>
                  <td className="px-6 py-4 text-center flex justify-center gap-2">
                    <Button size="sm" onClick={handleSave}><Save className="w-4 h-4" /></Button>
                    <Button size="sm" variant="secondary" onClick={handleCancel}><X className="w-4 h-4" /></Button>
                  </td>
                </tr>
              )}
              {filteredIngredients.map(ing => {
                const isEditing = editingId === ing.id;
                return (
                  <tr key={ing.id} className="hover:bg-gray-50">
                    {isEditing ? (
                      <>
                        <td className="px-6 py-4">
                          <input
                            className="w-full border p-1 rounded"
                            value={editForm.name || ''}
                            onChange={e => setEditForm({...editForm, name: e.target.value})}
                          />
                        </td>
                        <td className="px-6 py-4"><input type="number" className="w-20 text-right border p-1 rounded" value={editForm.kcal} onChange={e => setEditForm({...editForm, kcal: Number(e.target.value)})} /></td>
                        <td className="px-6 py-4"><input type="number" className="w-20 text-right border p-1 rounded" value={editForm.protein} onChange={e => setEditForm({...editForm, protein: Number(e.target.value)})} /></td>
                        <td className="px-6 py-4"><input type="number" className="w-20 text-right border p-1 rounded" value={editForm.fat} onChange={e => setEditForm({...editForm, fat: Number(e.target.value)})} /></td>
                        <td className="px-6 py-4"><input type="number" className="w-20 text-right border p-1 rounded" value={editForm.carbs} onChange={e => setEditForm({...editForm, carbs: Number(e.target.value)})} /></td>
                        <td className="px-6 py-4 text-center flex justify-center gap-2">
                          <Button size="sm" onClick={handleSave}><Save className="w-4 h-4" /></Button>
                          <Button size="sm" variant="secondary" onClick={handleCancel}><X className="w-4 h-4" /></Button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-6 py-4 font-medium text-gray-900">{ing.name}</td>
                        <td className="px-6 py-4 text-right">{ing.kcal}</td>
                        <td className="px-6 py-4 text-right">{ing.protein}</td>
                        <td className="px-6 py-4 text-right">{ing.fat}</td>
                        <td className="px-6 py-4 text-right">{ing.carbs}</td>
                        <td className="px-6 py-4 text-center flex justify-center gap-2">
                          <Button size="sm" variant="ghost" onClick={() => handleEditClick(ing)}><Edit2 className="w-4 h-4 text-blue-600" /></Button>
                          <Button size="sm" variant="ghost" onClick={() => onDelete(ing.id)}><Trash2 className="w-4 h-4 text-red-600" /></Button>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};