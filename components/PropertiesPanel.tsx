
import React from 'react';
import { CanvasElement } from '../types';

interface PropertiesPanelProps {
  selectedElement: CanvasElement | null;
  onUpdate: (id: string, updates: Partial<CanvasElement>) => void;
  onDelete: (id: string) => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ 
  selectedElement, 
  onUpdate,
  onDelete 
}) => {
  if (!selectedElement) {
    return (
      <aside className="w-64 bg-white border-l p-6 flex items-center justify-center text-center">
        <div className="text-gray-400 text-sm">
          Select an item to edit its properties
        </div>
      </aside>
    );
  }

  const updateStyle = (updates: any) => {
    onUpdate(selectedElement.id, {
      style: { ...selectedElement.style, ...updates }
    });
  };

  return (
    <aside className="w-64 bg-white border-l h-full flex flex-col p-6 overflow-y-auto no-scrollbar">
      <h3 className="text-sm font-bold text-gray-900 mb-6 uppercase tracking-wider">Properties</h3>
      
      <div className="space-y-6">
        {selectedElement.type === 'text' && (
          <>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">Content</label>
              <input 
                type="text" 
                value={selectedElement.content || ''}
                onChange={(e) => onUpdate(selectedElement.id, { content: e.target.value })}
                className="w-full p-2 text-sm border rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">Font Size</label>
              <input 
                type="range" 
                min="8" 
                max="120"
                value={selectedElement.style?.fontSize || 16}
                onChange={(e) => updateStyle({ fontSize: parseInt(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">Color</label>
                <div className="flex gap-2 flex-wrap">
                    {['#000000', '#ffffff', '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#6366f1'].map(c => (
                        <div 
                            key={c}
                            onClick={() => updateStyle({ color: c })}
                            className={`w-6 h-6 rounded-full cursor-pointer border ${selectedElement.style?.color === c ? 'ring-2 ring-indigo-500' : ''}`}
                            style={{ backgroundColor: c }}
                        />
                    ))}
                    <input 
                        type="color" 
                        value={selectedElement.style?.color || '#000000'}
                        onChange={(e) => updateStyle({ color: e.target.value })}
                        className="w-6 h-6 rounded-full border-0 p-0 cursor-pointer"
                    />
                </div>
            </div>
            <div className="flex gap-2">
                <button 
                  onClick={() => updateStyle({ textAlign: 'left' })}
                  className={`p-2 rounded border flex-1 ${selectedElement.style?.textAlign === 'left' ? 'bg-indigo-50 border-indigo-200' : ''}`}
                >
                  <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h10M4 18h16" strokeWidth="2" /></svg>
                </button>
                <button 
                  onClick={() => updateStyle({ textAlign: 'center' })}
                  className={`p-2 rounded border flex-1 ${selectedElement.style?.textAlign === 'center' ? 'bg-indigo-50 border-indigo-200' : ''}`}
                >
                  <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M4 18h16" strokeWidth="2" /></svg>
                </button>
                <button 
                  onClick={() => updateStyle({ textAlign: 'right' })}
                  className={`p-2 rounded border flex-1 ${selectedElement.style?.textAlign === 'right' ? 'bg-indigo-50 border-indigo-200' : ''}`}
                >
                  <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M10 12h10M4 18h16" strokeWidth="2" /></svg>
                </button>
            </div>
          </>
        )}

        {(selectedElement.type === 'image' || selectedElement.type === 'shape') && (
          <>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">Opacity</label>
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.1"
                value={selectedElement.style?.opacity ?? 1}
                onChange={(e) => updateStyle({ opacity: parseFloat(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">Rotation</label>
              <input 
                type="range" 
                min="0" 
                max="360"
                value={selectedElement.style?.rotation || 0}
                onChange={(e) => updateStyle({ rotation: parseInt(e.target.value) })}
                className="w-full"
              />
            </div>
          </>
        )}

        {selectedElement.type === 'shape' && (
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-2">Fill Color</label>
            <input 
              type="color" 
              value={selectedElement.style?.backgroundColor || '#cccccc'}
              onChange={(e) => updateStyle({ backgroundColor: e.target.value })}
              className="w-full h-8 p-0 border-0 cursor-pointer"
            />
          </div>
        )}

        <div className="pt-6 border-t">
          <button 
            onClick={() => onDelete(selectedElement.id)}
            className="w-full py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition"
          >
            Delete Element
          </button>
        </div>
      </div>
    </aside>
  );
};
