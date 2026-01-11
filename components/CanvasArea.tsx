
import React from 'react';
import { DesignProject, CanvasElement, AspectRatio } from '../types';

interface CanvasAreaProps {
  project: DesignProject;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdateElement: (id: string, updates: Partial<CanvasElement>) => void;
}

const getAspectRatioValue = (ratio: AspectRatio): string => {
  // Fix: Added missing '1.91:1' aspect ratio mapping to match the AspectRatio union type
  const map: Record<AspectRatio, string> = {
    '1:1': 'aspect-square',
    '9:16': 'aspect-[9/16]',
    '16:9': 'aspect-[16/9]',
    '4:3': 'aspect-[4/3]',
    '3:4': 'aspect-[3/4]',
    '2:3': 'aspect-[2/3]',
    '3:2': 'aspect-[3/2]',
    '21:9': 'aspect-[21/9]',
    '1.91:1': 'aspect-[1.91/1]'
  };
  return map[ratio] || 'aspect-square';
};

export const CanvasArea: React.FC<CanvasAreaProps> = ({ 
  project, 
  selectedId, 
  onSelect,
  onUpdateElement 
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);

  const handleDragStart = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    onSelect(id);
    
    const element = project.elements.find(el => el.id === id);
    if (!element) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const initialX = element.x;
    const initialY = element.y;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = ((moveEvent.clientX - startX) / (containerRef.current?.offsetWidth || 1)) * 100;
      const dy = ((moveEvent.clientY - startY) / (containerRef.current?.offsetHeight || 1)) * 100;
      
      onUpdateElement(id, {
        x: initialX + dx,
        y: initialY + dy
      });
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div className="flex-1 overflow-auto p-12 flex justify-center items-center canvas-container no-scrollbar bg-gray-100">
      <div 
        ref={containerRef}
        onClick={() => onSelect(null)}
        className={`relative bg-white shadow-2xl overflow-hidden transition-all duration-300 w-full max-w-xl ${getAspectRatioValue(project.aspectRatio)}`}
        style={{ width: 'min(90%, 600px)' }}
      >
        {project.elements.map((el) => (
          <div
            key={el.id}
            onMouseDown={(e) => handleDragStart(e, el.id)}
            className={`absolute cursor-move group ${selectedId === el.id ? 'ring-2 ring-indigo-500' : 'hover:ring-1 hover:ring-indigo-300'}`}
            style={{
              left: `${el.x}%`,
              top: `${el.y}%`,
              width: `${el.width}%`,
              height: `${el.height}%`,
              zIndex: el.style?.zIndex || 1,
              transform: `rotate(${el.style?.rotation || 0}deg)`,
              opacity: el.style?.opacity ?? 1,
            }}
          >
            {el.type === 'text' && (
              <div 
                className="w-full h-full outline-none p-1 break-words"
                style={{
                  fontSize: `${(el.style?.fontSize || 16) * 2}px`,
                  color: el.style?.color || '#000',
                  fontWeight: el.style?.fontWeight || 'normal',
                  fontFamily: el.style?.fontFamily || 'Inter',
                  textAlign: el.style?.textAlign || 'left',
                }}
              >
                {el.content}
              </div>
            )}
            {el.type === 'image' && (
              <img 
                src={el.content} 
                className="w-full h-full object-cover select-none pointer-events-none" 
                alt="Element" 
              />
            )}
            {el.type === 'shape' && (
              <div 
                className="w-full h-full"
                style={{
                  backgroundColor: el.style?.backgroundColor || '#ccc',
                  borderRadius: `${el.style?.borderRadius || 0}px`
                }}
              />
            )}

            {selectedId === el.id && (
                <>
                    <div className="absolute -top-1 -left-1 w-3 h-3 bg-white border-2 border-indigo-500 rounded-full cursor-nw-resize" />
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-white border-2 border-indigo-500 rounded-full cursor-ne-resize" />
                    <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-white border-2 border-indigo-500 rounded-full cursor-sw-resize" />
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-white border-2 border-indigo-500 rounded-full cursor-se-resize" />
                </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
