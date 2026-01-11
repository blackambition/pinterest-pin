
import React, { useState } from 'react';
import { ToolType, AspectRatio, ImageSize, CanvasElement, DesignProject } from '../types';
import { Button } from './Button';
import { generateImage, editImageWithAI, analyzeImage } from '../services/geminiService';

interface ToolsPanelProps {
  activeTool: ToolType;
  selectedElement: CanvasElement | null;
  onAddElement: (el: Omit<CanvasElement, 'id'>) => void;
  onUpdateElement: (id: string, updates: Partial<CanvasElement>) => void;
  onLoadTemplate: (project: DesignProject) => void;
}

const PIN_TEMPLATES: Record<string, DesignProject> = {
  'Instagram Vibrant': {
    name: "Instagram Lifestyle",
    aspectRatio: '1:1',
    elements: [
      { id: '1', type: 'image', content: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80', x: 0, y: 0, width: 100, height: 100 },
      { id: '2', type: 'shape', x: 0, y: 70, width: 100, height: 30, style: { backgroundColor: 'rgba(255,255,255,0.8)', zIndex: 5 } },
      { id: '3', type: 'text', content: 'SUMMER VIBES 2025', x: 10, y: 75, width: 80, height: 10, style: { fontSize: 24, fontWeight: '900', textAlign: 'center', color: '#db2777' } },
      { id: '4', type: 'text', content: '#LifeInStyle', x: 10, y: 88, width: 80, height: 5, style: { fontSize: 14, textAlign: 'center', color: '#4b5563' } }
    ]
  },
  'TikTok Story': {
    name: "TikTok Vertical Ad",
    aspectRatio: '9:16',
    elements: [
      { id: '1', type: 'shape', x: 0, y: 0, width: 100, height: 100, style: { backgroundColor: '#000000' } },
      { id: '2', type: 'image', content: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80', x: 0, y: 0, width: 100, height: 100, style: { opacity: 0.7 } },
      { id: '3', type: 'text', content: 'NEW DROP', x: 10, y: 40, width: 80, height: 15, style: { fontSize: 60, fontWeight: '900', textAlign: 'center', color: '#00f2ea', zIndex: 10 } },
      { id: '4', type: 'text', content: 'LIMITED EDITION', x: 10, y: 55, width: 80, height: 8, style: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: '#ff0050', zIndex: 10 } },
      { id: '5', type: 'shape', x: 25, y: 85, width: 50, height: 8, style: { backgroundColor: '#ffffff', borderRadius: 99, zIndex: 10 } },
      { id: '6', type: 'text', content: 'SHOP NOW', x: 25, y: 87, width: 50, height: 4, style: { fontSize: 16, fontWeight: '900', textAlign: 'center', color: '#000000', zIndex: 11 } }
    ]
  },
  'Click Worthy Pin': {
    name: "Pinterest Design",
    aspectRatio: '2:3',
    elements: [
      { id: '1', type: 'shape', x: 0, y: 0, width: 100, height: 100, style: { backgroundColor: '#ffffff' } },
      { id: '2', type: 'text', content: 'HOW TO DESIGN', x: 10, y: 5, width: 80, height: 10, style: { fontSize: 36, fontWeight: '900', textAlign: 'center', color: '#000000' } },
      { id: '3', type: 'text', content: 'CLICK-WORTHY', x: 5, y: 15, width: 90, height: 12, style: { fontSize: 42, fontWeight: '800', textAlign: 'center', color: '#f59e0b' } },
      { id: '4', type: 'text', content: 'PINTEREST PINS', x: 0, y: 28, width: 100, height: 15, style: { fontSize: 48, fontWeight: '900', textAlign: 'center', color: '#ffffff', backgroundColor: '#6d28d9' } },
      { id: '5', type: 'image', content: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80', x: 10, y: 45, width: 80, height: 45, style: { borderRadius: 12, zIndex: 2 } }
    ]
  },
  'Twitter/X Promo': {
    name: "Twitter Landscape",
    aspectRatio: '16:9',
    elements: [
      { id: '1', type: 'shape', x: 0, y: 0, width: 100, height: 100, style: { backgroundColor: '#f3f4f6' } },
      { id: '2', type: 'image', content: 'https://images.unsplash.com/photo-1551288049-bbbda536339a?auto=format&fit=crop&w=800&q=80', x: 50, y: 0, width: 50, height: 100 },
      { id: '3', type: 'text', content: 'WE ARE HIRING!', x: 5, y: 30, width: 40, height: 15, style: { fontSize: 40, fontWeight: '900', color: '#111827' } },
      { id: '4', type: 'text', content: 'Join our creative team today.', x: 5, y: 55, width: 40, height: 10, style: { fontSize: 20, color: '#4b5563' } }
    ]
  },
  'Digital Product': {
    name: "Product Showcase",
    aspectRatio: '2:3',
    elements: [
      { id: '1', type: 'shape', x: 0, y: 0, width: 100, height: 100, style: { backgroundColor: '#fdf2f8' } },
      { id: '2', type: 'text', content: '50', x: 40, y: 5, width: 20, height: 10, style: { fontSize: 60, fontWeight: '900', color: '#be185d', textAlign: 'center' } },
      { id: '3', type: 'text', content: 'DIGITAL PRODUCT IDEAS', x: 10, y: 20, width: 80, height: 20, style: { fontSize: 48, fontWeight: '900', color: '#1e293b', textAlign: 'center' } },
      { id: '4', type: 'image', content: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=800&q=80', x: 10, y: 50, width: 80, height: 40, style: { borderRadius: 16 } }
    ]
  }
};

export const ToolsPanel: React.FC<ToolsPanelProps> = ({ 
  activeTool, 
  selectedElement, 
  onAddElement,
  onUpdateElement,
  onLoadTemplate
}) => {
  const [genPrompt, setGenPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState('');
  const [editPrompt, setEditPrompt] = useState('');

  const handleGenerate = async () => {
    if (!genPrompt) return;
    setLoading(true);
    try {
      const imageUrl = await generateImage(genPrompt, aspectRatio, imageSize);
      onAddElement({
        type: 'image',
        content: imageUrl,
        x: 10,
        y: 10,
        width: 80,
        height: 80,
        style: { zIndex: 5 }
      });
    } catch (err) {
      console.error(err);
      alert("Generation failed. Check your API key.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditAI = async () => {
    if (!selectedElement || selectedElement.type !== 'image' || !editPrompt) return;
    setLoading(true);
    try {
      const editedUrl = await editImageWithAI(selectedElement.content!, editPrompt);
      onUpdateElement(selectedElement.id, { content: editedUrl });
    } catch (err) {
      alert("AI Editing failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedElement || selectedElement.type !== 'image') {
        alert("Please select an image element to analyze.");
        return;
    }
    setLoading(true);
    try {
      const result = await analyzeImage(selectedElement.content!);
      setAnalysisResult(result);
    } catch (err) {
      alert("Analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onAddElement({
          type: 'image',
          content: event.target?.result as string,
          x: 20,
          y: 20,
          width: 50,
          height: 50,
          style: { zIndex: 10 }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-80 bg-white border-r h-full flex flex-col p-6 overflow-y-auto no-scrollbar">
      <h2 className="text-xl font-bold mb-6 text-gray-800 capitalize">
        {activeTool.replace('_', ' ')}
      </h2>

      {activeTool === ToolType.Generator && (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Prompt</label>
            <textarea
              value={genPrompt}
              onChange={(e) => setGenPrompt(e.target.value)}
              placeholder="A futuristic synthwave landscape with palm trees..."
              className="w-full h-32 p-3 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Aspect Ratio</label>
              <select 
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                className="w-full p-2 text-sm border border-gray-200 rounded-lg bg-white"
              >
                {['1:1', '9:16', '16:9', '4:3', '3:4', '2:3', '3:2', '21:9', '1.91:1'].map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Quality</label>
              <select 
                value={imageSize}
                onChange={(e) => setImageSize(e.target.value as ImageSize)}
                className="w-full p-2 text-sm border border-gray-200 rounded-lg bg-white"
              >
                <option value="1K">1K (Standard)</option>
                <option value="2K">2K (High)</option>
                <option value="4K">4K (Premium)</option>
              </select>
            </div>
          </div>
          <Button 
            className="w-full" 
            loading={loading}
            onClick={handleGenerate}
          >
            Generate Image
          </Button>
        </div>
      )}

      {activeTool === ToolType.Text && (
        <div className="space-y-4">
          <Button 
            variant="outline" 
            className="w-full justify-start py-4"
            onClick={() => onAddElement({ type: 'text', content: 'Add a Heading', x: 25, y: 10, width: 50, height: 10, style: { fontSize: 32, fontWeight: '800', textAlign: 'center' } })}
          >
            <span className="text-2xl font-bold mr-3">T</span> Add Heading
          </Button>
          <Button 
            variant="outline" 
            className="w-full justify-start py-4"
            onClick={() => onAddElement({ type: 'text', content: 'Add a Subheading', x: 25, y: 25, width: 50, height: 8, style: { fontSize: 20, fontWeight: '600', textAlign: 'center' } })}
          >
            <span className="text-lg font-semibold mr-3">T</span> Add Subheading
          </Button>
          <Button 
            variant="outline" 
            className="w-full justify-start py-4"
            onClick={() => onAddElement({ type: 'text', content: 'Add body text...', x: 25, y: 40, width: 50, height: 15, style: { fontSize: 14, textAlign: 'center' } })}
          >
            <span className="text-sm mr-3">T</span> Add Body Text
          </Button>
        </div>
      )}

      {activeTool === ToolType.Elements && (
        <div className="space-y-6">
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-2">Upload Asset</label>
             <input type="file" onChange={handleFileUpload} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
           </div>
           <div className="grid grid-cols-2 gap-3">
              <div 
                onClick={() => onAddElement({ type: 'shape', x: 10, y: 10, width: 20, height: 20, style: { backgroundColor: '#6366f1', borderRadius: 4 } })}
                className="aspect-square bg-indigo-500 rounded-lg cursor-pointer hover:opacity-80 transition"
              />
              <div 
                onClick={() => onAddElement({ type: 'shape', x: 10, y: 10, width: 20, height: 20, style: { backgroundColor: '#10b981', borderRadius: 999 } })}
                className="aspect-square bg-emerald-500 rounded-full cursor-pointer hover:opacity-80 transition"
              />
              <div 
                onClick={() => onAddElement({ type: 'shape', x: 10, y: 10, width: 40, height: 5, style: { backgroundColor: '#374151' } })}
                className="h-10 col-span-2 bg-gray-700 rounded-md cursor-pointer hover:opacity-80 transition"
              />
           </div>
        </div>
      )}

      {activeTool === ToolType.EditAI && (
        <div className="space-y-6">
          {!selectedElement || selectedElement.type !== 'image' ? (
            <p className="text-sm text-gray-500 bg-gray-50 p-4 rounded-lg">
              Select an image on the canvas to use AI Editing.
            </p>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Instructions</label>
                <textarea
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  placeholder="Add a retro filter and make the sky pink..."
                  className="w-full h-32 p-3 text-sm border border-gray-200 rounded-lg outline-none resize-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <Button className="w-full" loading={loading} onClick={handleEditAI}>
                Apply AI Edit
              </Button>
              <div className="text-xs text-gray-400 italic">
                Powered by Gemini 2.5 Flash
              </div>
            </>
          )}
        </div>
      )}

      {activeTool === ToolType.Analyze && (
        <div className="space-y-6">
          <Button className="w-full" onClick={handleAnalyze} loading={loading}>
            Analyze Selected Image
          </Button>
          {analysisResult && (
            <div className="p-4 bg-gray-50 rounded-lg text-sm text-gray-700 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto border border-gray-100">
              {analysisResult}
            </div>
          )}
        </div>
      )}

      {activeTool === ToolType.Templates && (
        <div className="grid grid-cols-1 gap-6">
           {Object.entries(PIN_TEMPLATES).map(([name, template]) => {
             const previewEl = template.elements.find(e => e.type === 'image') || template.elements[0];
             return (
               <div 
                 key={name}
                 className="group relative rounded-xl overflow-hidden cursor-pointer shadow-sm hover:shadow-lg transition-all border border-gray-100"
                 onClick={() => onLoadTemplate(template)}
               >
                  <div className="h-48 w-full bg-gray-100 overflow-hidden relative">
                    {previewEl.type === 'image' ? (
                        <img src={previewEl.content} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-80" />
                    ) : (
                        <div className="w-full h-full" style={{ backgroundColor: previewEl.style?.backgroundColor || '#eee' }} />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/5 group-hover:bg-black/0 transition-colors">
                         <span className="bg-white/90 px-3 py-1 rounded-full text-[10px] font-bold text-gray-900 shadow-sm border border-gray-200 uppercase">LOAD {template.aspectRatio}</span>
                    </div>
                  </div>
                  <div className="p-3 bg-white">
                    <h4 className="text-xs font-bold text-gray-800">{name}</h4>
                    <p className="text-[10px] text-gray-400 uppercase">{template.aspectRatio}</p>
                  </div>
               </div>
             )
           })}
        </div>
      )}
    </div>
  );
};
