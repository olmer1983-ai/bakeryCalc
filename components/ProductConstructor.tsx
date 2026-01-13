import React, { useState, useEffect, useMemo } from 'react';
import { Ingredient, Product, ProductItem, CalculatedNutrition } from '../types';
import { calculateNutrition } from '../services/calculationService';
import { Button } from './ui/Button';
import { Trash2, Save, Plus, ArrowLeft } from 'lucide-react';

interface Props {
  ingredients: Ingredient[];
  existingProduct?: Product | null;
  onSave: (product: Product) => void;
  onCancel: () => void;
}

export const ProductConstructor: React.FC<Props> = ({ ingredients, existingProduct, onSave, onCancel }) => {
  const [name, setName] = useState(existingProduct?.name || '');
  const [description, setDescription] = useState(existingProduct?.description || '');
  const [items, setItems] = useState<ProductItem[]>(existingProduct?.items || []);
  
  // Controls for adding new item
  const [selectedIngredientId, setSelectedIngredientId] = useState<string>('');
  const [weightInput, setWeightInput] = useState<string>('');

  const ingredientsMap = useMemo(() => {
    return new Map(ingredients.map(i => [i.id, i]));
  }, [ingredients]);

  const stats: CalculatedNutrition = useMemo(() => {
    return calculateNutrition(items, ingredientsMap);
  }, [items, ingredientsMap]);

  useEffect(() => {
    if (existingProduct) {
      setName(existingProduct.name);
      setDescription(existingProduct.description);
      setItems(existingProduct.items);
    } else {
      setName('');
      setDescription('');
      setItems([]);
    }
  }, [existingProduct]);

  const handleAddItem = () => {
    if (!selectedIngredientId || !weightInput) return;
    const weight = parseFloat(weightInput);
    if (isNaN(weight) || weight <= 0) return;

    setItems(prev => {
      // Check if ingredient exists, add to weight if so
      const existingIndex = prev.findIndex(p => p.ingredientId === selectedIngredientId);
      if (existingIndex >= 0) {
        const newItems = [...prev];
        newItems[existingIndex] = {
          ...newItems[existingIndex],
          weight: newItems[existingIndex].weight + weight
        };
        return newItems;
      }
      return [...prev, { ingredientId: selectedIngredientId, weight }];
    });
    
    setWeightInput('');
    // Keep ingredient selected for ease of use
  };

  const handleRemoveItem = (index: number) => {
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpdateItemWeight = (index: number, newWeight: number) => {
    setItems(prev => {
      const newItems = [...prev];
      newItems[index] = { ...newItems[index], weight: newWeight };
      return newItems;
    });
  };

  const handleSaveProduct = () => {
    if (!name.trim()) {
      alert('Введите название изделия');
      return;
    }
    if (items.length === 0) {
      alert('Добавьте хотя бы один ингредиент');
      return;
    }

    const product: Product = {
      id: existingProduct?.id || crypto.randomUUID(),
      name,
      description,
      items,
      createdAt: existingProduct?.createdAt || Date.now(),
      lastModified: Date.now(),
    };

    onSave(product);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <div className="flex items-center gap-4">
             {existingProduct && <Button variant="ghost" onClick={onCancel}><ArrowLeft className="w-5 h-5"/></Button>}
             <h2 className="text-2xl font-bold text-gray-800">
               {existingProduct ? 'Редактирование Изделия' : 'Новое Изделие'}
             </h2>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Product Info & Add Ingredients */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Название изделия</label>
              <input
                type="text"
                className="w-full bg-gray-700 text-white border border-gray-600 rounded-md px-3 py-2 focus:ring-bakery-500 focus:border-bakery-500 placeholder-gray-400"
                placeholder="Например: Бородинский хлеб"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Описание / Заметки</label>
              <textarea
                className="w-full bg-gray-700 text-white border border-gray-600 rounded-md px-3 py-2 focus:ring-bakery-500 focus:border-bakery-500 placeholder-gray-400"
                rows={2}
                placeholder="Технология приготовления..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <h3 className="text-lg font-medium text-gray-800 mb-4">Добавить ингредиент</h3>
            <div className="flex flex-col sm:flex-row gap-3 items-end">
              <div className="flex-1 w-full">
                <label className="block text-xs font-medium text-gray-500 mb-1">Ингредиент</label>
                <select
                  className="w-full bg-gray-700 text-white border border-gray-600 rounded-md px-3 py-2 focus:ring-bakery-500 focus:border-bakery-500"
                  value={selectedIngredientId}
                  onChange={(e) => setSelectedIngredientId(e.target.value)}
                >
                  <option value="" className="text-gray-400">-- Выберите ингредиент --</option>
                  {ingredients.sort((a,b) => a.name.localeCompare(b.name)).map(ing => (
                    <option key={ing.id} value={ing.id} className="text-gray-900 bg-white">{ing.name}</option>
                  ))}
                </select>
              </div>
              <div className="w-full sm:w-32">
                <label className="block text-xs font-medium text-gray-500 mb-1">Вес (г)</label>
                <input
                  type="number"
                  min="0"
                  className="w-full bg-gray-700 text-white border border-gray-600 rounded-md px-3 py-2 focus:ring-bakery-500 focus:border-bakery-500 placeholder-gray-400"
                  placeholder="0"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  onKeyDown={(e) => { if(e.key === 'Enter') handleAddItem(); }}
                />
              </div>
              <Button onClick={handleAddItem} disabled={!selectedIngredientId}>
                <Plus className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Добавить</span>
              </Button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
               <h3 className="font-medium text-gray-700">Состав</h3>
            </div>
            {items.length === 0 ? (
              <div className="p-8 text-center text-gray-500">Нет добавленных ингредиентов</div>
            ) : (
              <div className="divide-y divide-gray-100">
                {items.map((item, index) => {
                  const ing = ingredientsMap.get(item.ingredientId);
                  return (
                    <div key={index} className="flex items-center justify-between p-4 hover:bg-gray-50">
                       <div className="flex-1">
                         <div className="font-medium text-gray-800">{ing?.name || 'Удаленный ингредиент'}</div>
                         <div className="text-xs text-gray-500">
                           {ing?.kcal} ккал / 100г
                         </div>
                       </div>
                       <div className="flex items-center gap-4">
                         <div className="flex items-center gap-2">
                           <input 
                             type="number" 
                             className="w-20 text-right bg-gray-700 text-white border border-gray-600 rounded px-2 py-1 text-sm focus:ring-bakery-500 focus:border-bakery-500"
                             value={item.weight}
                             onChange={(e) => handleUpdateItemWeight(index, Number(e.target.value))}
                           />
                           <span className="text-sm text-gray-600">г</span>
                         </div>
                         <button 
                           onClick={() => handleRemoveItem(index)}
                           className="text-gray-400 hover:text-red-600 p-1"
                         >
                           <Trash2 className="w-4 h-4" />
                         </button>
                       </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Statistics */}
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-bakery-50 p-6 rounded-lg shadow border border-bakery-200 sticky top-6">
             <h3 className="text-xl font-bold text-bakery-900 mb-6">Результат</h3>
             
             <div className="space-y-6">
               <div>
                  <div className="text-sm text-bakery-700 uppercase font-semibold mb-2">На всю партию ({stats.totalWeight.toFixed(0)} г)</div>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="bg-white p-3 rounded shadow-sm border border-bakery-100">
                       <div className="text-2xl font-bold text-gray-800">{stats.totalKcal.toFixed(0)}</div>
                       <div className="text-xs text-gray-500">Ккал</div>
                     </div>
                     <div className="bg-white p-3 rounded shadow-sm border border-bakery-100">
                       <div className="text-xl font-semibold text-gray-800">{stats.totalProtein.toFixed(1)}</div>
                       <div className="text-xs text-gray-500">Белки</div>
                     </div>
                     <div className="bg-white p-3 rounded shadow-sm border border-bakery-100">
                       <div className="text-xl font-semibold text-gray-800">{stats.totalFat.toFixed(1)}</div>
                       <div className="text-xs text-gray-500">Жиры</div>
                     </div>
                     <div className="bg-white p-3 rounded shadow-sm border border-bakery-100">
                       <div className="text-xl font-semibold text-gray-800">{stats.totalCarbs.toFixed(1)}</div>
                       <div className="text-xs text-gray-500">Углеводы</div>
                     </div>
                  </div>
               </div>

               <div className="border-t border-bakery-200 pt-4">
                  <div className="text-sm text-bakery-700 uppercase font-semibold mb-2">На 100 г готового изделия</div>
                  <div className="space-y-3">
                     <div className="flex justify-between items-center">
                        <span className="text-gray-600">Калорийность</span>
                        <span className="font-bold text-gray-900 text-lg">{stats.per100g.kcal.toFixed(1)} ккал</span>
                     </div>
                     <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div className="bg-orange-500 h-2.5 rounded-full" style={{ width: '100%' }}></div>
                     </div>

                     <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">Белки</span>
                        <span className="font-semibold">{stats.per100g.protein.toFixed(1)} г</span>
                     </div>
                     <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${(stats.per100g.protein / (stats.per100g.protein+stats.per100g.fat+stats.per100g.carbs || 1)) * 100}%` }}></div>
                     </div>

                     <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">Жиры</span>
                        <span className="font-semibold">{stats.per100g.fat.toFixed(1)} г</span>
                     </div>
                     <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div className="bg-yellow-500 h-1.5 rounded-full" style={{ width: `${(stats.per100g.fat / (stats.per100g.protein+stats.per100g.fat+stats.per100g.carbs || 1)) * 100}%` }}></div>
                     </div>

                     <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">Углеводы</span>
                        <span className="font-semibold">{stats.per100g.carbs.toFixed(1)} г</span>
                     </div>
                     <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${(stats.per100g.carbs / (stats.per100g.protein+stats.per100g.fat+stats.per100g.carbs || 1)) * 100}%` }}></div>
                     </div>
                  </div>
               </div>

               <div className="pt-4 flex gap-3">
                 <Button className="w-full" onClick={handleSaveProduct}>
                   <Save className="w-4 h-4 mr-2" /> Сохранить
                 </Button>
                 {existingProduct && (
                   <Button variant="secondary" onClick={onCancel}>
                     Отмена
                   </Button>
                 )}
               </div>

             </div>
           </div>
        </div>
      </div>
    </div>
  );
};