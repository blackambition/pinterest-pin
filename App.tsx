
import React, { useState, useCallback, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { CanvasArea } from './components/CanvasArea';
import { ToolsPanel } from './components/ToolsPanel';
import { PropertiesPanel } from './components/PropertiesPanel';
import { ToolType, DesignProject, CanvasElement, AspectRatio } from './types';
import { Button } from './components/Button';

// Extend Window interface for aistudio global functions
declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

const INITIAL_PROJECT: DesignProject = {
  name: "My Social Media Design",
  aspectRatio: '1:1',
  elements: [
    {
      id: 'bg-1',
      type: 'image',
      content: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=800&q=80',
      x: 0,
      y: 0,
      width: 100,
      height: 100,
      style: { zIndex: 0, opacity: 1 }
    },
    {
      id: 'text-1',
      type: 'text',
      content: 'CREATE SOMETHING AMAZING',
      x: 10,
      y: 40,
      width: 80,
      height: 20,
      style: { 
        fontSize: 32, 
        color: '#ffffff', 
        fontWeight: 'bold', 
        textAlign: 'center', 
        zIndex: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 8
      }
    }
  ]
};

const App: React.FC = () => {
  const [project, setProject] = useState<DesignProject>(INITIAL_PROJECT);
  const [activeTool, setActiveTool] = useState<ToolType>(ToolType.Templates);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);

  // Check for selected API key on mount, as required for gemini-3 models
  useEffect(() => {
    const checkKey = async () => {
      try {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(selected);
      } catch (e) {
        setHasApiKey(false);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    await window.aistudio.openSelectKey();
    // Guideline: Assume the key selection was successful after triggering openSelectKey()
    setHasApiKey(true);
  };

  const handleUpdateElement = useCallback((id: string, updates: Partial<CanvasElement>) => {
    setProject(prev => ({
      ...prev,
      elements: prev.elements.map(el => el.id === id ? { ...el, ...updates } : el)
    }));
  }, []);

  const handleAddElement = useCallback((newEl: Omit<CanvasElement, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const element: CanvasElement = { ...newEl, id };
    setProject(prev => ({
      ...prev,
      elements: [...prev.elements, element]
    }));
    setSelectedId(id);
  }, []);

  const handleDeleteElement = useCallback((id: string) => {
    setProject(prev => ({
      ...prev,
      elements: prev.elements.filter(el => el.id !== id)
    }));
    setSelectedId(null);
  }, []);

  const handleLoadTemplate = useCallback((template: DesignProject) => {
    const newProject = JSON.parse(JSON.stringify(template));
    newProject.elements = newProject.elements.map((el: any) => ({
      ...el,
      id: Math.random().toString(36).substr(2, 9)
    }));
    setProject(newProject);
    setSelectedId(null);
  }, []);

  const changeAspectRatio = (ratio: AspectRatio) => {
    setProject(prev => ({ ...prev, aspectRatio: ratio }));
  };

  const selectedElement = project.elements.find(el => el.id === selectedId) || null;

  const presets: { label: string; ratio: AspectRatio }[] = [
    { label: 'Insta Post', ratio: '1:1' },
    { label: 'Story/TikTok', ratio: '9:16' },
    { label: 'Pinterest Pin', ratio: '2:3' },
    { label: 'Facebook Cover', ratio: '16:9' },
    { label: 'Twitter/X Post', ratio: '1.91:1' },
  ];

  // Mandatory key selection view for Gemini 3 series models
  if (hasApiKey === false) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl text-center">
          <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">API Key Required</h1>
          <p className="text-gray-600 mb-8 leading-relaxed">
            This application uses Gemini 3 models for high-quality generation. Please select a paid API key from your Google Cloud project.
          </p>
          <div className="mb-8 p-4 bg-gray-50 rounded-xl text-sm text-gray-700 text-left border border-gray-100">
            <p className="font-bold text-indigo-600 mb-2">Requirements:</p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Must be from a paid GCP project</li>
              <li>Billing must be enabled at <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">ai.google.dev/gemini-api/docs/billing</a></li>
            </ul>
          </div>
          <Button onClick={handleSelectKey} className="w-full py-4 text-lg">
            Select API Key
          </Button>
        </div>
      </div>
    );
  }

  if (hasApiKey === null) return null;

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeTool={activeTool} onToolSelect={setActiveTool} />
      
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header Bar */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-6 z-10 shrink-0">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
                <svg className="w-6 h-6 text-indigo-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                <input 
                  type="text" 
                  value={project.name}
                  onChange={(e) => setProject(prev => ({ ...prev, name: e.target.value }))}
                  className="text-lg font-bold bg-transparent border-b border-transparent hover:border-gray-200 focus:border-indigo-500 focus:outline-none transition px-1"
                />
            </div>
            <div className="h-6 w-px bg-gray-200" />
            <div className="flex items-center space-x-1">
              {presets.map((p) => (
                <button
                  key={p.label}
                  onClick={() => changeAspectRatio(p.ratio)}
                  className={`px-3 py-1.5 text-[10px] font-bold rounded transition-all ${
                    project.aspectRatio === p.ratio 
                      ? 'bg-indigo-600 text-white shadow-sm' 
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center space-x-3">
             <Button variant="outline" size="sm">Export SVG</Button>
             <Button variant="primary" size="sm" onClick={() => alert("Rendering high-res output...")}>Download PNG</Button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          <ToolsPanel 
            activeTool={activeTool} 
            selectedElement={selectedElement}
            onAddElement={handleAddElement}
            onUpdateElement={handleUpdateElement}
            onLoadTemplate={handleLoadTemplate}
          />
          
          <CanvasArea 
            project={project}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onUpdateElement={handleUpdateElement}
          />
          
          <PropertiesPanel 
            selectedElement={selectedElement}
            onUpdate={handleUpdateElement}
            onDelete={handleDeleteElement}
          />
        </div>
      </main>
    </div>
  );
};

export default App;
