import React from 'react';
import { Ingredient, Product } from '../types';
import { Button } from './ui/Button';
import { Download, Upload, FileJson, AlertCircle } from 'lucide-react';

interface Props {
  ingredients: Ingredient[];
  products: Product[];
  onImport: (data: { ingredients: Ingredient[], products: Product[] }) => void;
}

export const DataManager: React.FC<Props> = ({ ingredients, products, onImport }) => {

  const handleSaveToPC = async () => {
    const data = {
      version: "1.0",
      exportDate: new Date().toISOString(),
      ingredients,
      products
    };

    const jsonString = JSON.stringify(data, null, 2);
    const fileName = `bakery_calc_data_${new Date().toISOString().slice(0,10)}.json`;

    const downloadViaBlob = () => {
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    };

    // Modern API: File System Access API
    if ('showSaveFilePicker' in window) {
      try {
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: fileName,
          types: [{
            description: 'JSON Data',
            accept: { 'application/json': ['.json'] },
          }],
        });
        const writable = await handle.createWritable();
        await writable.write(jsonString);
        await writable.close();
        alert('Данные успешно сохранены!');
      } catch (err: any) {
        // If user explicitly cancelled, do nothing
        if (err.name === 'AbortError') {
          return;
        }
        // If it failed (e.g. cross-origin iframe security error), fallback to blob
        console.warn("File System Access API failed, falling back to blob download:", err);
        downloadViaBlob();
      }
    } else {
      // Fallback for older browsers
      downloadViaBlob();
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.ingredients && json.products) {
          // Confirmation is now handled by the parent component (App.tsx) via the modal
          onImport({
            ingredients: json.ingredients,
            products: json.products
          });
        } else {
            alert('Неверный формат файла: отсутствуют необходимые данные');
        }
      } catch (err) {
        alert('Ошибка чтения файла: ' + err);
      }
    };
    reader.readAsText(file);
    // Reset value to allow selecting same file again
    e.target.value = '';
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Управление Данными</h2>
        <p className="text-gray-600">Сохраните базу ингредиентов и рецепты на ваш компьютер или загрузите ранее сохраненный файл.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200 flex flex-col items-center text-center">
            <div className="bg-blue-50 p-4 rounded-full mb-4">
               <Download className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="font-bold text-lg mb-2">Экспорт</h3>
            <p className="text-sm text-gray-500 mb-6">Скачать базу ингредиентов и изделия в формате JSON. Вы сможете выбрать папку для сохранения.</p>
            <Button onClick={handleSaveToPC} className="w-full">
               <FileJson className="w-4 h-4 mr-2" /> Сохранить на ПК
            </Button>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border border-gray-200 flex flex-col items-center text-center">
            <div className="bg-emerald-50 p-4 rounded-full mb-4">
               <Upload className="w-8 h-8 text-emerald-600" />
            </div>
            <h3 className="font-bold text-lg mb-2">Импорт</h3>
            <p className="text-sm text-gray-500 mb-6">Загрузить данные из файла JSON. Текущие данные будут заменены.</p>
            <label className="w-full">
                <div className="bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 font-medium py-2 px-4 rounded-md shadow-sm inline-flex items-center justify-center w-full cursor-pointer transition-colors">
                    <Upload className="w-4 h-4 mr-2" /> Выбрать файл
                </div>
                <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 flex gap-3 items-start">
        <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-yellow-800">
           <span className="font-bold">Внимание:</span> Ваши данные также автоматически сохраняются в браузере. Функция "Сохранить на ПК" рекомендуется для создания резервных копий или переноса данных на другое устройство.
        </div>
      </div>
    </div>
  );
};