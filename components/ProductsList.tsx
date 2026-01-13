import React, { useState, useMemo } from 'react';
import { Product, Ingredient } from '../types';
import { calculateNutrition } from '../services/calculationService';
import { Button } from './ui/Button';
import { Edit, Trash2, ChevronDown, ChevronUp, Search } from 'lucide-react';

interface Props {
  products: Product[];
  ingredients: Ingredient[];
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
}

export const ProductsList: React.FC<Props> = ({ products, ingredients, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const ingredientsMap = useMemo(() => {
    return new Map(ingredients.map(i => [i.id, i]));
  }, [ingredients]);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (products.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200 border-dashed">
        <div className="text-gray-400 mb-2">Список изделий пуст</div>
        <div className="text-sm text-gray-500">Перейдите в конструктор, чтобы создать свое первое изделие</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Сохраненные Изделия</h2>
        <div className="relative w-full sm:w-64">
          <input
            type="text"
            placeholder="Поиск..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border border-gray-300 rounded-md pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-bakery-500"
          />
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
        </div>
      </div>

      <div className="grid gap-4">
        {filteredProducts.map(product => {
          const stats = calculateNutrition(product.items, ingredientsMap);
          const isExpanded = expandedId === product.id;

          return (
            <div key={product.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden transition-all duration-200">
              <div 
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between cursor-pointer hover:bg-gray-50"
                onClick={() => toggleExpand(product.id)}
              >
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-800">{product.name}</h3>
                  <div className="text-sm text-gray-500 flex gap-4 mt-1">
                     <span>{stats.totalWeight.toFixed(0)} г</span>
                     <span>~{stats.per100g.kcal.toFixed(0)} ккал/100г</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-3 sm:mt-0">
                  <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); onEdit(product); }}>
                    <Edit className="w-4 h-4 mr-2" /> Изменить
                  </Button>
                  <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); onDelete(product.id); }} className="text-red-500 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                </div>
              </div>

              {isExpanded && (
                <div className="px-4 pb-4 bg-gray-50 border-t border-gray-100">
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Состав</h4>
                      <ul className="text-sm space-y-1">
                        {product.items.map((item, idx) => {
                          const ing = ingredientsMap.get(item.ingredientId);
                          return (
                            <li key={idx} className="flex justify-between border-b border-gray-200 last:border-0 py-1">
                              <span className="text-gray-700">{ing?.name || 'Unknown'}</span>
                              <span className="font-mono text-gray-500">{item.weight} г</span>
                            </li>
                          );
                        })}
                      </ul>
                      {product.description && (
                        <div className="mt-4">
                           <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Заметки</h4>
                           <p className="text-sm text-gray-600 italic">{product.description}</p>
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Пищевая ценность (на 100г)</h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="bg-white p-2 rounded border border-gray-200">
                           <div className="text-gray-500 text-xs">Калории</div>
                           <div className="font-bold text-bakery-700">{stats.per100g.kcal.toFixed(1)}</div>
                        </div>
                        <div className="bg-white p-2 rounded border border-gray-200">
                           <div className="text-gray-500 text-xs">Белки</div>
                           <div className="font-bold text-bakery-700">{stats.per100g.protein.toFixed(1)} г</div>
                        </div>
                        <div className="bg-white p-2 rounded border border-gray-200">
                           <div className="text-gray-500 text-xs">Жиры</div>
                           <div className="font-bold text-bakery-700">{stats.per100g.fat.toFixed(1)} г</div>
                        </div>
                        <div className="bg-white p-2 rounded border border-gray-200">
                           <div className="text-gray-500 text-xs">Углеводы</div>
                           <div className="font-bold text-bakery-700">{stats.per100g.carbs.toFixed(1)} г</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};