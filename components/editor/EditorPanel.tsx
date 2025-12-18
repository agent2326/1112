
import React, { useState } from 'react';
import { 
  Palette, Type, LayoutTemplate, Settings, Trash2, Globe, Menu, 
  Plus, X, Shuffle, Eye, EyeOff, ImageIcon, Image, Disc, Square, ChevronRight, Zap, RotateCcw,
  AlignLeft, AlignCenter, AlignRight, Circle, MoveHorizontal, Box, ArrowUp, ArrowDown,
  SlidersHorizontal, MoveRight, Grid, Columns, Maximize, Phone, Mail, MapPin, Upload,
  Clock, PlayCircle, Sparkles, MoveVertical, Link as LinkIcon, Edit3, Layout
} from 'lucide-react';
import { DebouncedInput } from '../DebouncedInput';
import StyleEditor from './StyleEditor';
import ContentEditor from './ContentEditor';
import { LandingPageConfig, Theme, BorderRadius } from '../../types';
import { AVAILABLE_LANGUAGES, AVAILABLE_FONTS, THEME_PRESETS, getSectionIcon } from '../../constants';

interface EditorPanelProps {
  activeSection: string;
  config: LandingPageConfig;
  setConfig: (value: LandingPageConfig | ((val: LandingPageConfig) => LandingPageConfig)) => void;
  blockIndex: number;
  activeTab: 'content' | 'style';
  setActiveTab: (tab: 'content' | 'style') => void;
  updateConfig: (section: string, key: string, value: any) => void;
  updateBlock: (id: string, key: string, value: any) => void;
  updateBlockItem: (blockId: string, index: number, key: string, value: any) => void;
  addBlockItem: (blockId: string) => void;
  removeBlockItem: (blockId: string, index: number) => void;
  addSingletonItem: (section: string) => void;
  removeSingletonItem: (section: string, index: number) => void;
  updateSingletonItem: (section: string, index: number, key: string, value: any) => void;
  handleImageUploadTrigger: (section: string, key: string, index?: number) => void;
  randomizeColors: () => void;
  randomizeSectionBackgrounds: () => void; 
  removeSection: (id: string) => void;
  handleStyleUpdate: (sectionId: string, blockIndex: number, key: string, value: any) => void;
  onResetBlock: (sectionId: string) => void;
  handleLanguageToggle?: () => void;
  toggleTheme?: () => void;
  onReorder: (sectionId: string, newPosition: number) => void;
}

// Helper Component for Accordion
const AccordionSection = ({ 
    title, 
    icon: Icon, 
    isOpen, 
    onToggle, 
    children,
    headerAction
}: { 
    title: string; 
    icon: any; 
    isOpen: boolean; 
    onToggle: () => void; 
    children?: React.ReactNode;
    headerAction?: React.ReactNode;
}) => (
    <div className={`bg-white rounded-xl border transition-all duration-200 overflow-hidden ${isOpen ? 'border-blue-400 shadow-md ring-1 ring-blue-100' : 'border-gray-200 shadow-sm hover:border-gray-300'}`}>
        <div 
            onClick={onToggle}
            className={`w-full flex items-center justify-between p-3 cursor-pointer select-none ${isOpen ? 'bg-blue-50/50' : 'bg-white'}`}
        >
            <h4 className={`text-xs font-bold flex items-center gap-2 uppercase tracking-wide ${isOpen ? 'text-blue-700' : 'text-gray-600'}`}>
                <Icon size={16} className={isOpen ? 'text-blue-600' : 'text-gray-400'}/> 
                {title}
            </h4>
            <div className="flex items-center gap-2">
                {headerAction && <div onClick={e => e.stopPropagation()}>{headerAction}</div>}
                <ChevronRight size={16} className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-90 text-blue-500' : ''}`} />
            </div>
        </div>
        {isOpen && (
            <div className="p-4 pt-2 border-t border-gray-100/50 bg-white">
                {children}
            </div>
        )}
    </div>
);

// Define Constants for Logic
const LAYOUTS_MULTI_IMAGE = ['grid', 'masonry', 'tripod', 'tabs'];
const LAYOUTS_NO_MEDIA = ['minimal', 'code', 'chat', 'timer', 'search', 'form', 'navbar', 'footer', 'features'];

export const EditorPanel: React.FC<EditorPanelProps> = ({
  activeSection,
  config,
  setConfig,
  blockIndex,
  activeTab: propActiveTab,
  setActiveTab: propSetActiveTab,
  updateConfig,
  updateBlock,
  updateBlockItem,
  addBlockItem,
  removeBlockItem,
  addSingletonItem,
  removeSingletonItem,
  updateSingletonItem,
  handleImageUploadTrigger,
  randomizeColors,
  removeSection,
  handleStyleUpdate,
  onResetBlock,
  onReorder
}) => {
  const [useSingleFont, setUseSingleFont] = useState(true);
  const [activeAccordion, setActiveAccordion] = useState<string | null>('layout');
  const [localActiveTab, setLocalActiveTab] = useState<'content' | 'style' | 'layout'>('content');

  React.useEffect(() => {
      setLocalActiveTab(propActiveTab);
  }, [propActiveTab]);

  const handleTabChange = (tab: 'content' | 'style' | 'layout') => {
      setLocalActiveTab(tab);
      if (tab === 'content' || tab === 'style') {
          propSetActiveTab(tab);
      }
  };

  const toggleAccordion = (id: string) => {
      setActiveAccordion(prev => prev === id ? null : id);
  };

  if (activeSection === 'global') {
      return (
          <div className="p-6 space-y-8 pb-20 overflow-y-auto h-full">
              {/* THEME */}
              <div>
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Palette size={18}/> Theme</h3>
                  <div className="mb-4">
                      <label className="block text-xs font-medium text-gray-500 mb-1">Select Preset</label>
                      <select value={config.theme} onChange={(e) => { const t = e.target.value as Theme; setConfig((prev: LandingPageConfig) => ({ ...prev, theme: t, ...(THEME_PRESETS[t] || {}) })); }} className="w-full border rounded-lg p-2 bg-white">
                          {Object.keys(THEME_PRESETS).map(t => (<option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1).replace(/-/g, ' ')}</option>))}
                      </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1">Primary Color</label>
                          <div className="flex gap-2">
                              <input type="color" value={config.primaryColor} onChange={(e) => setConfig((prev: LandingPageConfig) => ({ ...prev, primaryColor: e.target.value }))} className="h-8 w-8 rounded cursor-pointer border-0" />
                              <input type="text" value={config.primaryColor} onChange={(e) => setConfig((prev: LandingPageConfig) => ({ ...prev, primaryColor: e.target.value }))} className="flex-1 border rounded px-2 text-sm font-mono" />
                          </div>
                      </div>
                      <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1">Secondary Color</label>
                          <div className="flex gap-2">
                              <input type="color" value={config.secondaryColor} onChange={(e) => setConfig((prev: LandingPageConfig) => ({ ...prev, secondaryColor: e.target.value }))} className="h-8 w-8 rounded cursor-pointer border-0" />
                              <input type="text" value={config.secondaryColor} onChange={(e) => setConfig((prev: LandingPageConfig) => ({ ...prev, secondaryColor: e.target.value }))} className="flex-1 border rounded px-2 text-sm font-mono" />
                          </div>
                      </div>
                  </div>
                  <button onClick={randomizeColors} className="mt-3 text-xs flex items-center gap-1 text-blue-600 hover:underline"><Shuffle size={12}/> Randomize Colors</button>
              </div>

              {/* TYPOGRAPHY */}
              <div>
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Type size={18}/> Typography</h3>
                  <div className="space-y-4">
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Heading Font</label>
                          <select value={config.fontHeading} onChange={(e) => setConfig((prev: LandingPageConfig) => ({ ...prev, fontHeading: e.target.value, fontBody: useSingleFont ? e.target.value : prev.fontBody }))} className="w-full border rounded-lg p-2">
                              {AVAILABLE_FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                          </select>
                      </div>
                      <div className="flex items-center gap-2">
                          <input type="checkbox" checked={useSingleFont} onChange={(e) => setUseSingleFont(e.target.checked)} id="singleFont" className="rounded text-blue-600"/>
                          <label htmlFor="singleFont" className="text-sm text-gray-600">Use same font for body</label>
                      </div>
                      {!useSingleFont && (
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Body Font</label>
                              <select value={config.fontBody} onChange={(e) => setConfig((prev: LandingPageConfig) => ({ ...prev, fontBody: e.target.value }))} className="w-full border rounded-lg p-2">
                                  {AVAILABLE_FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                              </select>
                          </div>
                      )}
                  </div>
              </div>

              {/* GLOBAL STYLE */}
              <div>
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><LayoutTemplate size={18}/> Global Style</h3>
                  <div className="space-y-4">
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Border Radius</label>
                          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
                              {['none', 'sm', 'md', 'lg', 'full'].map((r) => (
                                  <button key={r} onClick={() => setConfig((prev: LandingPageConfig) => ({ ...prev, borderRadius: r as BorderRadius }))} className={`flex-1 py-1 text-xs font-medium rounded capitalize ${config.borderRadius === r ? 'bg-white text-blue-600 shadow' : 'text-gray-500 hover:text-gray-900'}`}>{r}</button>
                              ))}
                          </div>
                      </div>
                      <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">Enable Animations</span>
                          <input type="checkbox" checked={config.enableAnimations} onChange={(e) => setConfig((prev: LandingPageConfig) => ({ ...prev, enableAnimations: e.target.checked }))} className="rounded text-blue-600" />
                      </div>

                      {config.enableAnimations && (
                          <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                               <label className="block text-xs font-bold text-gray-500 mb-2 uppercase">
                                   Scroll Animation Style
                               </label>
                               <select 
                                   value={config.design?.animation || 'slide-up'}
                                   onChange={(e) => setConfig((prev: LandingPageConfig) => ({ 
                                       ...prev, 
                                       design: { ...(prev.design || {}), animation: e.target.value as any } 
                                   }))}
                                   className="w-full p-2 border rounded-lg bg-white text-sm mb-3"
                               >
                                   <option value="none">None (Static)</option>
                                   <option value="fade">Fade In</option>
                                   <option value="slide-up">Slide Up</option>
                                   <option value="slide-left">Slide Left</option>
                                   <option value="slide-right">Slide Right</option>
                                   <option value="zoom-in">Zoom In</option>
                                   <option value="blur-in">Blur Reveal</option>
                                   <option value="pop">Pop</option>
                                   <option value="flip">Flip</option>
                               </select>
                               
                               <div className="flex items-center justify-between">
                                   <label className="text-xs text-gray-500">Speed</label>
                                   <select 
                                       value={config.design?.animationDuration || 'normal'}
                                       onChange={(e) => setConfig((prev: LandingPageConfig) => ({ 
                                           ...prev, 
                                           design: { ...(prev.design || {}), animationDuration: e.target.value as any } 
                                       }))}
                                       className="p-1 border rounded bg-white text-xs"
                                   >
                                       <option value="fast">Fast</option>
                                       <option value="normal">Normal</option>
                                       <option value="slow">Slow</option>
                                       <option value="extra-slow">Extra Slow</option>
                                   </select>
                               </div>
                          </div>
                      )}
                  </div>
              </div>

              {/* SITE SETTINGS */}
              <div>
                  <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2 mt-6 pt-6 border-t border-gray-100">
                      <Globe size={16}/> Site Settings
                  </h3>
                  <div className="space-y-4">
                      <div className="flex flex-col gap-2">
                          <label className="flex items-center justify-between text-sm text-gray-700 cursor-pointer">
                              <span>Show Language Switcher</span>
                              <input 
                                  type="checkbox" 
                                  checked={!config.navbar.hideLangToggle} 
                                  onChange={(e) => updateConfig('navbar', 'hideLangToggle', !e.target.checked)} 
                                  className="rounded text-blue-600"
                              />
                          </label>
                          <label className="flex items-center justify-between text-sm text-gray-700 cursor-pointer">
                              <span>Show Theme Toggle</span>
                              <input 
                                  type="checkbox" 
                                  checked={!config.navbar.hideThemeToggle} 
                                  onChange={(e) => updateConfig('navbar', 'hideThemeToggle', !e.target.checked)} 
                                  className="rounded text-blue-600"
                              />
                          </label>
                      </div>

                      {!config.navbar.hideLangToggle && (
                          <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                              <label className="block text-xs font-bold text-gray-500 mb-2 uppercase">Supported Languages</label>
                              <div className="grid grid-cols-4 gap-2">
                                  {['EN', 'UA', 'RU', 'PL', 'FR', 'DE', 'IT', 'ES', 'CN', 'TR', 'JP', 'PT'].map((lang: string) => {
                                      const currentLangs = config.navbar.supportedLanguages || ['en', 'ua', 'ru'];
                                      const langCode = lang.toLowerCase();
                                      const isActive = currentLangs.includes(langCode);
                                      
                                      return (
                                          <button 
                                              key={lang}
                                              onClick={() => {
                                                  const newLangs = isActive 
                                                      ? currentLangs.filter(l => l !== langCode) 
                                                      : [...currentLangs, langCode];
                                                  updateConfig('navbar', 'supportedLanguages', newLangs);
                                              }}
                                              className={`py-1 text-[10px] font-bold rounded border transition-all ${
                                                  isActive 
                                                  ? 'bg-blue-600 text-white border-blue-600 shadow-md transform scale-105' 
                                                  : 'bg-white text-gray-400 border-gray-200 hover:border-gray-300'
                                              }`}
                                          >
                                              {lang}
                                          </button>
                                      );
                                  })}
                              </div>
                          </div>
                      )}
                  </div>
              </div>
          </div>
      );
  }

  // --- DATA RETRIEVAL ---
  let data: any;
  let type: string = activeSection;

  if (activeSection.startsWith('block-')) {
      data = config.contentBlocks[blockIndex];
      type = data?.type;
  } else {
      // @ts-ignore
      data = config[activeSection];
  }

  if (!data) return <div className="p-6 text-gray-500">Section not found or removed.</div>;

  const updateField = (key: string, value: any) => {
      if (blockIndex !== -1) {
          updateBlock(data.id, key, value);
      } else {
          updateConfig(activeSection, key, value);
      }
  };

  const getHeaderLabel = () => {
      if (type === 'hero') return 'Hero Section';
      if (type === 'navbar') return 'Navigation';
      if (type === 'footer') return 'Footer';
      if (data.title && data.title.length < 20) return data.title;
      return type ? type.charAt(0).toUpperCase() + type.slice(1) : 'Section';
  };

  // --- REPEATER HANDLERS WRAPPER ---
  const handleItemAdd = () => {
    if (blockIndex !== -1) addBlockItem(data.id);
    else addSingletonItem(activeSection);
  };

  const handleItemRemove = (idx: number) => {
    if (blockIndex !== -1) removeBlockItem(data.id, idx);
    else removeSingletonItem(activeSection, idx);
  };

  const handleItemUpdate = (idx: number, k: string, v: any) => {
    if (blockIndex !== -1) updateBlockItem(data.id, idx, k, v);
    else updateSingletonItem(activeSection, idx, k, v);
  };

  return (
      <div className="h-full flex flex-col bg-white">
          {/* STICKY HEADER */}
          <div className="sticky top-0 bg-white z-20 border-b border-gray-200 px-4 pt-4 pb-0">
              <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                      <div className="flex flex-col items-center mr-2">
                          <label className="text-[9px] font-bold text-gray-400 uppercase mb-0.5">Order</label>
                          <div className="flex items-center bg-gray-50 border border-gray-200 rounded-md overflow-hidden w-10 h-7 focus-within:ring-2 ring-blue-500/50">
                              <input 
                                  type="number" min="1" max={config.sectionOrder.length}
                                  value={config.sectionOrder.indexOf(activeSection) + 1}
                                  onChange={(e) => {
                                      const val = parseInt(e.target.value);
                                      if (!isNaN(val)) onReorder(activeSection, val);
                                  }}
                                  className="w-full h-full text-center text-sm font-bold text-gray-700 outline-none border-none p-0 bg-transparent"
                              />
                          </div>
                      </div>
                      
                      <div>
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">{type}</span>
                          <span className="font-bold text-gray-800 text-sm truncate max-w-[150px] block">{getHeaderLabel()}</span>
                      </div>
                  </div>

                  <div className="flex items-center gap-1">
                        <button 
                            onClick={() => onResetBlock(activeSection)} 
                            className="p-1.5 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded transition-colors" 
                            title="Reset to Defaults"
                        >
                            <RotateCcw size={16} />
                        </button>
                        <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-gray-50 rounded">
                            <input type="checkbox" checked={data.show} onChange={(e) => updateField('show', e.target.checked)} className="rounded text-blue-600 w-4 h-4" />
                        </label>
                        {activeSection !== 'navbar' && activeSection !== 'footer' && activeSection !== 'hero' && (
                            <button onClick={() => removeSection(activeSection)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors" title="Remove Section"><Trash2 size={16} /></button>
                        )}
                  </div>
              </div>

              <div className="flex gap-4">
                  <button onClick={() => handleTabChange('content')} className={`pb-3 text-sm font-bold border-b-2 transition-colors flex-1 ${localActiveTab === 'content' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>Content</button>
                  {type === 'hero' && (
                      <button onClick={() => handleTabChange('layout')} className={`pb-3 text-sm font-bold border-b-2 transition-colors flex-1 ${localActiveTab === 'layout' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>Layout</button>
                  )}
                  <button onClick={() => handleTabChange('style')} className={`pb-3 text-sm font-bold border-b-2 transition-colors flex-1 ${localActiveTab === 'style' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>Style</button>
              </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 pb-20">
              {localActiveTab === 'style' ? (
                    <StyleEditor 
                        sectionId={activeSection}
                        data={data}
                        blockIndex={blockIndex}
                        onUpdate={updateField}
                        onImageUploadTrigger={handleImageUploadTrigger}
                    />
              ) : localActiveTab === 'layout' && type === 'hero' ? (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Select Layout</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'split-right', label: 'Classic Right', icon: '├─┤' },
                        { id: 'split-left', label: 'Classic Left', icon: '├─┤' },
                        { id: 'centered', label: 'Centered', icon: '┴' },
                        { id: 'cover', label: 'Full Cover', icon: '□' },
                        { id: 'minimal', label: 'Minimal', icon: '─' },
                        { id: 'saas', label: 'SaaS Tilt', icon: '▞' },
                        { id: 'video', label: 'Video BG', icon: '►' },
                        { id: 'form', label: 'Lead Form', icon: '✉' },
                        { id: 'grid', label: 'Grid', icon: '▦' },
                        { id: 'overlap', label: 'Overlap', icon: '❏' },
                        { id: 'chat', label: 'Chat UI', icon: '💬' },
                        { id: 'code', label: 'Code', icon: '{ }' },
                        { id: 'video-modal', label: 'Video Modal', icon: '▶' },
                        { id: 'browser', label: 'Browser', icon: '💻' },
                        { id: 'masonry', label: 'Masonry', icon: '🧱' },
                        { id: 'comparison', label: 'Before/After', icon: '↔' },
                        { id: 'timer', label: 'Timer', icon: '⏱' },
                        { id: 'search', label: 'Search', icon: '🔍' },
                        { id: 'tripod', label: 'Tripod', icon: '|||' },
                        { id: 'tabs', label: 'Tabs', icon: '☰' },
                      ].map((opt) => (
                         <button
                           key={opt.id}
                           onClick={() => updateField('layout', opt.id)}
                           className={`p-3 rounded-lg border-2 text-left transition-all hover:scale-[1.02] ${data.layout === opt.id ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-gray-200 hover:border-blue-300 bg-white'}`}
                         >
                           <div className="text-xl mb-1 text-gray-400">{opt.icon}</div>
                           <div className="text-xs font-bold text-gray-700">{opt.label}</div>
                         </button>
                      ))}
                    </div>
                  </div>
              ) : (
                  <ContentEditor 
                      sectionId={activeSection}
                      type={type}
                      data={data}
                      collectionName={data.links ? 'links' : 'items'}
                      onUpdate={updateField}
                      onImageUpload={(key, index) => handleImageUploadTrigger(activeSection, key, index)}
                      onItemAdd={handleItemAdd}
                      onItemRemove={handleItemRemove}
                      onItemUpdate={handleItemUpdate}
                  />
              )}
          </div>
      </div>
  );
};
