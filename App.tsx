import React, { useState, useEffect } from 'react';
import { Ingredient, Product, ViewState } from './types';
import { DEFAULT_INGREDIENTS } from './constants';
import { IngredientsManager } from './components/IngredientsManager';
import { ProductConstructor } from './components/ProductConstructor';
import { ProductsList } from './components/ProductsList';
import { DataManager } from './components/DataManager';
import { Button } from './components/ui/Button';
import { Calculator, Database, List, Save as SaveIcon, Menu, X, AlertTriangle } from 'lucide-react';

const App: React.FC = () => {
  // --- State ---
  const [view, setView] = useState<ViewState>('constructor');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    message: '',
    onConfirm: () => {},
  });

  // --- Persistence ---
  useEffect(() => {
    const loadedIng = localStorage.getItem('bakery_ingredients');
    const loadedProd = localStorage.getItem('bakery_products');

    if (loadedIng) {
      setIngredients(JSON.parse(loadedIng));
    } else {
      setIngredients(DEFAULT_INGREDIENTS);
    }

    if (loadedProd) {
      setProducts(JSON.parse(loadedProd));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('bakery_ingredients', JSON.stringify(ingredients));
  }, [ingredients]);

  useEffect(() => {
    localStorage.setItem('bakery_products', JSON.stringify(products));
  }, [products]);

  // --- Handlers ---

  const handleAddIngredient = (ing: Ingredient) => {
    setIngredients([...ingredients, ing]);
  };

  const handleUpdateIngredient = (ing: Ingredient) => {
    setIngredients(prev => prev.map(i => i.id === ing.id ? ing : i));
  };

  const handleDeleteIngredient = (id: string) => {
    setConfirmModal({
      isOpen: true,
      message: 'Удалить ингредиент? Он пропадет из расчетов существующих изделий.',
      onConfirm: () => {
        setIngredients(prev => prev.filter(i => i.id !== id));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleSaveProduct = (product: Product) => {
    setProducts(prev => {
      const exists = prev.find(p => p.id === product.id);
      if (exists) {
        return prev.map(p => p.id === product.id ? product : p);
      }
      return [...prev, product];
    });
    setProductToEdit(null);
    setView('products'); // Go to list after save
  };

  const handleEditProduct = (product: Product) => {
    setProductToEdit(product);
    setView('constructor');
  };

  const handleDeleteProduct = (id: string) => {
    setConfirmModal({
      isOpen: true,
      message: 'Вы уверены, что хотите удалить это изделие?',
      onConfirm: () => {
        setProducts(prev => prev.filter(p => p.id !== id));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleImportData = (data: { ingredients: Ingredient[], products: Product[] }) => {
    setConfirmModal({
      isOpen: true,
      message: 'Внимание! Загрузка файла полностью заменит текущую базу ингредиентов и список изделий. Это действие нельзя отменить.',
      onConfirm: () => {
        setIngredients(data.ingredients);
        setProducts(data.products);
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        // Optional: switch to products view or just stay here
      }
    });
  };

  const navItemClass = (active: boolean) => 
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${
      active 
      ? 'bg-bakery-100 text-bakery-800' 
      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
    }`;

  const MobileNav = () => (
      <div className={`fixed inset-0 z-50 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 md:hidden`}>
         <div className="absolute inset-0 bg-gray-600 bg-opacity-75" onClick={() => setIsMobileMenuOpen(false)}></div>
         <nav className="relative bg-white h-full w-64 shadow-xl p-4 flex flex-col gap-2">
            <div className="flex justify-between items-center mb-6">
                <span className="text-xl font-bold text-bakery-800">Меню</span>
                <button onClick={() => setIsMobileMenuOpen(false)}><X className="w-6 h-6 text-gray-500"/></button>
            </div>
            <button onClick={() => { setView('constructor'); setProductToEdit(null); setIsMobileMenuOpen(false); }} className={navItemClass(view === 'constructor')}>
              <Calculator className="w-5 h-5" /> Конструктор
            </button>
            <button onClick={() => { setView('products'); setIsMobileMenuOpen(false); }} className={navItemClass(view === 'products')}>
              <List className="w-5 h-5" /> Изделия
            </button>
            <button onClick={() => { setView('ingredients'); setIsMobileMenuOpen(false); }} className={navItemClass(view === 'ingredients')}>
              <Database className="w-5 h-5" /> Ингредиенты
            </button>
            <button onClick={() => { setView('data'); setIsMobileMenuOpen(false); }} className={navItemClass(view === 'data')}>
              <SaveIcon className="w-5 h-5" /> Сохранение
            </button>
         </nav>
      </div>
  );

  return (
    <div className="min-h-screen flex bg-gray-50">
      <MobileNav />

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 h-screen sticky top-0">
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-2xl font-bold text-bakery-800 flex items-center gap-2">
             <span>🥐</span> BakeryCalc
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button onClick={() => { setView('constructor'); setProductToEdit(null); }} className={navItemClass(view === 'constructor')}>
            <Calculator className="w-5 h-5" /> Конструктор
          </button>
          <button onClick={() => setView('products')} className={navItemClass(view === 'products')}>
            <List className="w-5 h-5" /> Изделия <span className="ml-auto bg-gray-100 text-gray-600 text-xs py-0.5 px-2 rounded-full">{products.length}</span>
          </button>
          <button onClick={() => setView('ingredients')} className={navItemClass(view === 'ingredients')}>
            <Database className="w-5 h-5" /> Ингредиенты
          </button>
          <button onClick={() => setView('data')} className={navItemClass(view === 'data')}>
            <SaveIcon className="w-5 h-5" /> Данные
          </button>
        </nav>
        <div className="p-4 border-t border-gray-100 text-xs text-gray-400 text-center">
           v1.0.0 Static Build
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        {/* Mobile Header */}
        <div className="md:hidden bg-white border-b border-gray-200 p-4 flex items-center justify-between sticky top-0 z-30">
           <h1 className="font-bold text-bakery-800 text-lg">BakeryCalc</h1>
           <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 rounded-md hover:bg-gray-100">
             <Menu className="w-6 h-6 text-gray-600" />
           </button>
        </div>

        <div className="p-4 md:p-8 max-w-6xl mx-auto">
          {view === 'constructor' && (
            <ProductConstructor
              ingredients={ingredients}
              existingProduct={productToEdit}
              onSave={handleSaveProduct}
              onCancel={() => {
                setProductToEdit(null);
                if (productToEdit) setView('products');
              }}
            />
          )}

          {view === 'ingredients' && (
            <IngredientsManager
              ingredients={ingredients}
              onAdd={handleAddIngredient}
              onUpdate={handleUpdateIngredient}
              onDelete={handleDeleteIngredient}
            />
          )}

          {view === 'products' && (
            <ProductsList
              products={products}
              ingredients={ingredients}
              onEdit={handleEditProduct}
              onDelete={handleDeleteProduct}
            />
          )}

          {view === 'data' && (
            <DataManager
              ingredients={ingredients}
              products={products}
              onImport={handleImportData}
            />
          )}
        </div>
      </main>

      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black bg-opacity-50 animate-in fade-in duration-200">
           <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 space-y-4 transform transition-all scale-100">
              <div className="flex items-center gap-3 text-red-600">
                 <AlertTriangle className="w-6 h-6" />
                 <h3 className="text-lg font-bold text-gray-900">Подтверждение</h3>
              </div>
              <p className="text-gray-600">
                {confirmModal.message}
              </p>
              <div className="flex justify-end gap-3 pt-2">
                 <Button variant="secondary" onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}>
                    Отмена
                 </Button>
                 <Button variant="danger" onClick={confirmModal.onConfirm}>
                    Продолжить
                 </Button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;