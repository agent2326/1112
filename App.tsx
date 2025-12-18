
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Download, LayoutTemplate, Menu, Eye, Code, ChevronRight, Plus, 
  Settings, Trash2, Globe, Shuffle, RefreshCw, X, AlignJustify, 
  RotateCcw, RotateCw, FileText, Folder, Save, Upload, FileJson, Package,
  Sparkles
} from 'lucide-react';
import JSZip from 'jszip';

import { LandingPageConfig, DEFAULT_CONFIG, ContentBlock, Theme, BlockItem } from './types';
import { translateLandingPageConfig, generateFullPageConfig } from './services/geminiService';
import { generateHtml, generateWordPressTheme, generateCss, generateJs } from './services/exportService';
import { exportProjectToZip } from './utils/projectExport';

import Navbar from './components/landing/Navbar';
import Hero from './components/landing/Hero';
import Features from './components/landing/Features';
import Gallery from './components/landing/Gallery';
import Testimonials from './components/landing/Testimonials';
import CTA from './components/landing/CTA';
import ContactForm from './components/landing/ContactForm';
import Footer from './components/landing/Footer';
import Timeline from './components/landing/Timeline';
import Team from './components/landing/Team';
import TwoColumnInfo from './components/landing/TwoColumnInfo';
import Steps from './components/landing/Steps';
import Process from './components/landing/Process';
import Manifesto from './components/landing/Manifesto';
import ValueProposition from './components/landing/ValueProposition';
import Philosophy from './components/landing/Philosophy';
import PullQuotes from './components/landing/PullQuotes';
import ContentBlockRenderer from './components/landing/ContentBlock';
import Ticker from './components/landing/Ticker';
import PreviewFrame from './components/PreviewFrame';
import { EditorPanel } from './components/editor/EditorPanel';
import AIAssistantModal from './components/modals/AIAssistantModal';

import { 
  PREFILLED_DATA, 
  AI_AVAILABLE_BLOCKS, 
  THEME_PRESETS,
  getSectionIcon
} from './constants';

interface SavedProject {
    id: string;
    name: string;
    date: string;
    config: LandingPageConfig;
}

// --- HISTORY HOOK ---
function useHistory<T extends object>(initialState: T): [T, (value: T | ((val: T) => T)) => void, () => void, () => void, boolean, boolean] {
  const [state, setStateInternal] = useState<{
    past: T[];
    present: T;
    future: T[];
  }>({
    past: [],
    present: initialState,
    future: [],
  });

  const canUndo = state.past.length > 0;
  const canRedo = state.future.length > 0;

  const undo = useCallback(() => {
    setStateInternal((currentState) => {
      if (currentState.past.length === 0) return currentState;
      const previous = currentState.past[currentState.past.length - 1];
      const newPast = currentState.past.slice(0, currentState.past.length - 1);
      return {
        past: newPast,
        present: previous,
        future: [currentState.present, ...currentState.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setStateInternal((currentState) => {
      if (currentState.future.length === 0) return currentState;
      const next = currentState.future[0];
      const newFuture = currentState.future.slice(1);
      return {
        past: [...currentState.past, currentState.present],
        present: next,
        future: newFuture,
      };
    });
  }, []);

  const setState = useCallback((newState: T | ((prev: T) => T)) => {
    setStateInternal((currentState) => {
      const resolvedState = typeof newState === 'function' 
        ? (newState as (prev: T) => T)(currentState.present) 
        : newState;
      
      if (resolvedState === currentState.present) return currentState;

      return {
        past: [...currentState.past, currentState.present],
        present: resolvedState,
        future: [],
      };
    });
  }, []);

  return [state.present, setState, undo, redo, canUndo, canRedo];
}

function App() {
  // State
  const [config, setConfig, undo, redo, canUndo, canRedo] = useHistory<LandingPageConfig>(DEFAULT_CONFIG);
  const [activeSection, setActiveSection] = useState<string>('global');
  const [activeTab, setActiveTab] = useState<'content' | 'style'>('content');
  const [currentLang, setCurrentLang] = useState('en');
  const [isTranslating, setIsTranslating] = useState(false);
  const [viewMode, setViewMode] = useState<'editor' | 'preview' | 'split'>('split');
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>([]);
  const [activeImageField, setActiveImageField] = useState<{section: string, index?: number, key: string} | null>(null);
  
  // --- RESIZE LOGIC ---
  const [sidebarWidth, setSidebarWidth] = useState(450);
  const [isResizing, setIsResizing] = useState(false);

  const startResizing = useCallback(() => setIsResizing(true), []);
  const stopResizing = useCallback(() => setIsResizing(false), []);

  const resize = useCallback((mouseMoveEvent: MouseEvent) => {
    if (isResizing) {
      // Clamp width between 300px and 800px
      const newWidth = Math.max(300, Math.min(800, mouseMoveEvent.clientX));
      setSidebarWidth(newWidth);
    }
  }, [isResizing]);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener("mousemove", resize);
      window.addEventListener("mouseup", stopResizing);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    } else {
      document.body.style.cursor = 'default';
      document.body.style.userSelect = 'auto';
    }
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
      document.body.style.cursor = 'default';
      document.body.style.userSelect = 'auto';
    };
  }, [isResizing, resize, stopResizing]);
    
  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const projectImportInputRef = useRef<HTMLInputElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  // Load Saved Projects from LocalStorage on mount
  useEffect(() => {
      const saved = localStorage.getItem('landing-gen-projects');
      if (saved) {
          try {
              setSavedProjects(JSON.parse(saved));
          } catch (e) {
              console.error("Failed to load projects", e);
          }
      }
  }, []);

  // Ensure config has design object
  useEffect(() => {
     if (!config.design) {
         setConfig(prev => ({
             ...prev,
             design: { animation: 'slide-up', buttonStyle: 'rounded', animationDuration: 'normal' }
         }));
     } else if (!config.design.animationDuration) {
         setConfig(prev => ({
             ...prev,
             design: { ...(prev.design || {}), animationDuration: 'normal' }
         }));
     }
  }, [config.design, setConfig]);

  const handleReloadPreview = () => {
    setPreviewKey(prev => prev + 1);
  };

  // --- Project Management ---
  const saveProject = () => {
      const name = prompt("Enter project name:", config.navbar.logoText || "My Landing Page");
      if (!name) return;

      const newProject: SavedProject = {
          id: Date.now().toString(),
          name,
          date: new Date().toLocaleDateString(),
          config: config
      };

      const updatedProjects = [newProject, ...savedProjects];
      setSavedProjects(updatedProjects);
      localStorage.setItem('landing-gen-projects', JSON.stringify(updatedProjects));
      alert("Project saved successfully!");
  };

  const loadProject = (project: SavedProject) => {
      if (window.confirm(`Load project "${project.name}"? Unsaved changes will be lost.`)) {
          setConfig(project.config);
          setShowProjectModal(false);
          handleReloadPreview();
      }
  };

  const deleteProject = (id: string) => {
      if (window.confirm("Are you sure you want to delete this project?")) {
          const updatedProjects = savedProjects.filter(p => p.id !== id);
          setSavedProjects(updatedProjects);
          localStorage.setItem('landing-gen-projects', JSON.stringify(updatedProjects));
      }
  };

  const exportProjectJson = () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(config, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", `project-${config.navbar.logoText.replace(/\s+/g, '-').toLowerCase()}.json`);
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
  };

  const handleImportProjectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
          try {
              const json = JSON.parse(event.target?.result as string);
              if (json.hero && json.navbar) {
                  setConfig(json);
                  setShowProjectModal(false);
                  handleReloadPreview();
              } else {
                  alert("Invalid project file.");
              }
          } catch (e) {
              alert("Error parsing JSON file.");
          }
      };
      reader.readAsText(file);
      e.target.value = '';
  };

  const handleAIGeneratedConfig = async (topic: string, length: string, fileContent: string, styleVibe: string, customPalette?: string[]) => {
      const newConfig = await generateFullPageConfig(topic, length, fileContent, styleVibe, customPalette);
      if (newConfig) {
          // --- FORCE CUSTOM PALETTE APPLICATION ---
          if (customPalette && customPalette.length === 5) {
              const [primary, secondary, darkBg, lightBg, text] = customPalette;
              
              newConfig.primaryColor = primary;
              newConfig.secondaryColor = secondary;
              newConfig.buttonTextColor = '#ffffff'; // Default contrast for buttons
              newConfig.backgroundColor = lightBg;
              newConfig.surfaceColor = lightBg;
              
              // Force Static Sections Colors
              if (newConfig.hero) {
                  newConfig.hero.backgroundColor = darkBg;
                  newConfig.hero.textColor = '#ffffff'; // Contrast for dark BG
              }
              if (newConfig.footer) {
                  newConfig.footer.backgroundColor = darkBg;
                  newConfig.footer.textColor = '#ffffff'; // Contrast for dark BG
              }
              if (newConfig.navbar) {
                  newConfig.navbar.backgroundColor = 'transparent'; // Often looks best
              }

              // Apply alternating colors to standard content sections and dynamic blocks
              const contentSections = newConfig.sectionOrder.filter(id => id !== 'navbar' && id !== 'hero' && id !== 'footer');

              contentSections.forEach((sectionId, index) => {
                  const useDark = index % 2 !== 0; 
                  const bg = useDark ? darkBg : lightBg;
                  const txt = useDark ? '#ffffff' : text;

                  if (sectionId.startsWith('block-')) {
                      const blockId = sectionId.replace('block-', '');
                      const blockIndex = newConfig.contentBlocks.findIndex(b => b.id === blockId);
                      if (blockIndex !== -1) {
                          newConfig.contentBlocks[blockIndex].backgroundColor = bg;
                          newConfig.contentBlocks[blockIndex].textColor = txt;
                      }
                  } else {
                      // Static section
                      // @ts-ignore
                      if (newConfig[sectionId]) {
                          // @ts-ignore
                          newConfig[sectionId].backgroundColor = bg;
                          // @ts-ignore
                          newConfig[sectionId].textColor = txt;
                      }
                  }
              });
          }

          setConfig(newConfig);
          handleReloadPreview();
          alert("Website generated successfully!");
      } else {
          alert("Failed to generate configuration. Please try again.");
      }
  };

  // --- Configuration Updaters ---
  const updateConfig = (section: string, key: string, value: any) => { 
      setConfig((prev: LandingPageConfig) => ({ 
          ...prev, 
          [section]: { ...(prev[section as keyof LandingPageConfig] as any), [key]: value } 
      })); 
  };

  const updateNestedArray = (arrayName: 'contentBlocks', index: number, key: string, value: any) => { 
      setConfig((prev: LandingPageConfig) => { 
          const newArray = [...prev[arrayName]]; 
          newArray[index] = { ...newArray[index], [key]: value }; 
          return { ...prev, [arrayName]: newArray }; 
      }); 
  };

  const updateBlock = (id: string, key: string, value: any) => { 
      setConfig((prev: LandingPageConfig) => ({ 
          ...prev, 
          contentBlocks: prev.contentBlocks.map(b => b.id === id ? { ...b, [key]: value } : b) 
      })); 
  };

  const updateBlockItem = (blockId: string, index: number, key: string, value: any) => { 
      setConfig((prev: LandingPageConfig) => ({ 
          ...prev, 
          contentBlocks: prev.contentBlocks.map(b => { 
              if (b.id !== blockId) return b; 
              const newItems = [...(b.items || [])]; 
              newItems[index] = { ...newItems[index], [key]: value }; 
              return { ...b, items: newItems }; 
          }) 
      })); 
  };

  const removeBlockItem = (blockId: string, index: number) => { 
      setConfig((prev: LandingPageConfig) => ({ 
          ...prev, 
          contentBlocks: prev.contentBlocks.map(b => { 
              if (b.id !== blockId) return b; 
              const newItems = [...(b.items || [])]; 
              newItems.splice(index, 1); 
              return { ...b, items: newItems }; 
          }) 
      })); 
  };

  const addBlockItem = (blockId: string) => { 
      setConfig((prev: LandingPageConfig) => ({ 
          ...prev, 
          contentBlocks: prev.contentBlocks.map(b => { 
              if (b.id !== blockId) return b; 
              const items = b.items || [];
              let newItem: BlockItem = { title: 'New Item', description: 'Description' };
              
              // Smart defaults based on block type
              if (b.type === 'features') newItem = { title: 'Feature', description: 'Description', icon: 'Zap' };
              else if (b.type === 'gallery') newItem = { title: 'Image', url: 'https://placehold.co/600x400' };
              else if (b.type === 'testimonials') newItem = { name: 'Name', role: 'Role', content: 'Testimonial text', avatar: 'https://placehold.co/100x100' };
              else if (b.type === 'team') newItem = { name: 'Name', role: 'Role', bio: 'Bio...', avatar: 'https://placehold.co/100x100' };
              else if (b.type === 'timeline') newItem = { title: 'Milestone', date: '2024', description: 'Event description' };
              else if (b.type === 'steps') newItem = { title: 'Step', description: 'Step description' };
              else if (b.type === 'process') newItem = { title: 'Phase', description: 'Phase description', icon: 'Circle' };
              
              return { ...b, items: [...items, newItem] }; 
          }) 
      })); 
  };

  const updateSingletonItem = useCallback((section: string, index: number, key: string, value: any) => { 
    setConfig((prev: any) => { 
      const collectionKey = prev[section].links ? 'links' : 'items';
      const newItems = [...prev[section][collectionKey]]; 
      newItems[index] = { ...newItems[index], [key]: value }; 
      return { ...prev, [section]: { ...prev[section], [collectionKey]: newItems } }; 
    }); 
  }, []);

  const removeSingletonItem = useCallback((section: string, index: number) => { 
    setConfig((prev: any) => { 
      const collectionKey = prev[section].links ? 'links' : 'items';
      const newItems = [...prev[section][collectionKey]]; 
      newItems.splice(index, 1); 
      return { ...prev, [section]: { ...prev[section], [collectionKey]: newItems } }; 
    }); 
  }, []);

  const addSingletonItem = useCallback((section: string) => { 
      setConfig((prev: any) => { 
          const collectionKey = prev[section].links ? 'links' : 'items';
          let newItem: any = { title: 'New Item', description: 'Description' };

          // Context-aware defaults
          if (section === 'navbar' || section === 'footer') {
              newItem = { label: 'New Link', href: '#' };
          } else if (section === 'gallery') {
              newItem = { url: 'https://via.placeholder.com/400', title: 'New Image' };
          } else if (section === 'features') {
              newItem = { title: 'Feature', description: 'Description', icon: 'Zap' };
          } else if (section === 'testimonials') {
              newItem = { name: 'Name', role: 'Role', content: 'Feedback...', avatar: '' };
          } else if (section === 'team') {
              newItem = { name: 'Member', role: 'Role', bio: 'Bio...', avatar: '' };
          } else if (section === 'philosophy') {
               newItem = { title: 'Principle', content: 'Content', icon: '1', backgroundColor: '#f3f4f6', titleColor: '#000000', textColor: '#4b5563', titleFontSize: '24' };
          }
          
          return { ...prev, [section]: { ...prev[section], [collectionKey]: [...(prev[section][collectionKey] || []), newItem] } }; 
      }); 
  }, []);

  // --- Handlers ---
  const handleImageUploadTrigger = (section: string, key: string, index?: number) => { 
      setActiveImageField({ section, key, index }); 
      fileInputRef.current?.click(); 
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => { 
      const file = e.target.files?.[0]; 
      if (!file || !activeImageField) return; 
      
      const reader = new FileReader(); 
      reader.onloadend = () => { 
          const base64 = reader.result as string; 
          const { section, key, index } = activeImageField; 
          
          if (section.startsWith('block-')) { 
              const blockId = section.replace('block-', ''); 
              if (index !== undefined) { 
                  updateBlockItem(blockId, index, key, base64); 
              } else { 
                  updateBlock(blockId, key, base64); 
              } 
          } else if (index !== undefined) { 
              updateSingletonItem(section, index, key, base64); 
          } else { 
              updateConfig(section, key, base64); 
          } 
      }; 
      reader.readAsDataURL(file); 
      e.target.value = ''; 
  };

  const randomizeColors = () => { 
      const colors = ['#2563eb', '#4f46e5', '#db2777', '#dc2626', '#d97706', '#059669', '#0891b2', '#7c3aed']; 
      const primary = colors[Math.floor(Math.random() * colors.length)]; 
      let secondary = colors[Math.floor(Math.random() * colors.length)]; 
      while(secondary === primary) secondary = colors[Math.floor(Math.random() * colors.length)]; 
      setConfig(prev => ({ ...prev, primaryColor: primary, secondaryColor: secondary })); 
  };

  const randomizeSectionBackgrounds = () => { 
      const bgs = ['#ffffff', '#f8fafc', '#f3f4f6', '#f0f9ff', '#f5f3ff', '#fff1f2', '#fff7ed', '#f0fdf4']; 
      const sections = ['navbar', 'hero', 'features', 'gallery', 'testimonials', 'cta', 'contactForm', 'timeline', 'process', 'team', 'twoColumnInfo', 'steps', 'manifesto', 'valueProposition', 'philosophy', 'footer']; 
      
      setConfig(prev => { 
          const next: any = { ...prev }; 
          sections.forEach(sec => { 
              if(next[sec]) next[sec] = { ...next[sec], backgroundColor: bgs[Math.floor(Math.random() * bgs.length)] }; 
          }); 
          return next; 
      }); 
  };

  const handleSectionSelect = (id: string) => { 
      setActiveSection(id); 
      setActiveTab('content'); 
  };

  const reorderSection = (sectionId: string, newPosition: number) => {
      const newOrder = [...config.sectionOrder];
      const currentIndex = newOrder.indexOf(sectionId);
      if (currentIndex === -1) return;

      newOrder.splice(currentIndex, 1);
      const targetIndex = Math.max(0, Math.min(newPosition - 1, newOrder.length));
      newOrder.splice(targetIndex, 0, sectionId);
      
      setConfig(prev => ({ ...prev, sectionOrder: newOrder }));
  };

  const resetSection = (sectionId: string) => {
      if (!window.confirm("Reset this section to default content and styles?")) return;

      if (sectionId.startsWith('block-')) {
          const blockId = sectionId.replace('block-', '');
          setConfig(prev => {
              const block = prev.contentBlocks.find(b => b.id === blockId);
              if (!block) return prev;
              
              const defaultData = PREFILLED_DATA[block.type] as Record<string, any> | undefined;
              if (!defaultData) return prev;

              return {
                  ...prev,
                  contentBlocks: prev.contentBlocks.map(b => 
                      b.id === blockId 
                      ? { ...defaultData, id: blockId, type: block.type, show: true } 
                      : b
                  )
              };
          });
      } else {
          // Static section
          setConfig(prev => ({
              ...prev,
              [sectionId]: { ...(DEFAULT_CONFIG[sectionId as keyof LandingPageConfig] as any), show: true }
          }));
      }
  };

  const removeSection = (id: string) => { 
      if (id.startsWith('block-')) { 
          const blockId = id.replace('block-', ''); 
          setConfig(prev => ({ 
              ...prev, 
              contentBlocks: prev.contentBlocks.filter(b => b.id !== blockId), 
              sectionOrder: prev.sectionOrder.filter(s => s !== id) 
          })); 
      } else { 
          updateConfig(id, 'show', false); 
      } 
      setActiveSection('global'); 
  };

  const addNewBlock = (type: string) => {
    const newId = Math.random().toString(36).substr(2, 9);
    const defaultData = PREFILLED_DATA[type] || {};

    const newBlock: ContentBlock = {
      id: newId,
      type: type,
      title: defaultData.title || `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
      show: true,
      description: defaultData.description || "Description placeholder...",
      items: defaultData.items ? JSON.parse(JSON.stringify(defaultData.items)) : [],
      ...defaultData
    };
    
    if (!PREFILLED_DATA[type]) {
       if (type === 'features') newBlock.items = [{ title: 'Feature', description: 'Desc', icon: 'Zap' }];
    }

    setConfig((prev: LandingPageConfig) => ({
      ...prev,
      contentBlocks: [...prev.contentBlocks, newBlock],
      sectionOrder: [...prev.sectionOrder, `block-${newId}`]
    }));
    
    setActiveSection(`block-${newId}`);
    setShowAddMenu(false);
  };

  const handleLanguageToggle = async () => { 
      if (isTranslating) return; 
      const supported = config.navbar.supportedLanguages && config.navbar.supportedLanguages.length > 0 ? config.navbar.supportedLanguages : ['en', 'ua', 'ru']; 
      const currentIndex = supported.indexOf(currentLang); 
      const nextIndex = (currentIndex + 1) % supported.length; 
      const nextLang = supported[nextIndex]; 
      
      setIsTranslating(true); 
      const translated = await translateLandingPageConfig(config, nextLang); 
      if (translated) { 
          setConfig(translated); 
          setCurrentLang(nextLang); 
      } 
      setIsTranslating(false); 
  };
    
  const toggleTheme = () => { 
      const isDarkTheme = ['dark', 'midnight', 'high-contrast-dark', 'ocean', 'forest', 'wine', 'cyberpunk', 'luxury', 'navy', 'hacker', 'dim', 'dracula', 'nord', 'coffee'].includes(config.theme);
      const nextTheme = (isDarkTheme ? 'light' : 'dark') as Theme;
      setConfig(prev => ({ ...prev, theme: nextTheme, ...(THEME_PRESETS[nextTheme] || {}) })); 
  };

  const handleExport = async (format: 'react' | 'html' | 'wordpress') => { 
      const zip = new JSZip(); 
      if (format === 'html') { 
          const css = generateCss(config); 
          zip.file("css/style.css", css); 
          const js = generateJs(); 
          zip.file("js/script.js", js); 
          const mainHtml = generateHtml(config, true, currentLang); 
          zip.file("index.html", mainHtml); 
          const supported = config.navbar.supportedLanguages || ['en']; 
          for (const lang of supported) { 
              if (lang === currentLang) { 
                  const html = generateHtml(config, true, lang); 
                  zip.file(`index-${lang}.html`, html); 
              } else { 
                  try { 
                      const translatedConfig = await translateLandingPageConfig(config, lang); 
                      if (translatedConfig) { 
                          const html = generateHtml(translatedConfig, true, lang); 
                          zip.file(`index-${lang}.html`, html); 
                      } 
                  } catch (e) { 
                      console.error(`Failed to generate HTML for ${lang}`, e); 
                  } 
              } 
          } 
      } else if (format === 'wordpress') { 
          const html = generateHtml(config, true, currentLang); 
          const wpFiles = generateWordPressTheme(config, html); 
          Object.entries(wpFiles).forEach(([name, content]) => { 
              zip.file(name, content); 
          }); 
          zip.file("screenshot.png", ""); 
      } else if (format === 'react') { 
          zip.file("package.json", `
{ "name": "landing-page", "version": "1.0.0", "dependencies": { "react": "^18.2.0", "react-dom": "^18.2.0", "lucide-react": "^0.263.1", "framer-motion": "^10.16.4" }, "scripts": { "start": "react-scripts start", "build": "react-scripts build" } }`); 
          zip.file("src/landing-page-config.json", JSON.stringify(config, null, 2)); 
          zip.file("src/App.tsx", "/* Import config from landing-page-config.json and use components to render. Full source export coming soon. */"); 
          zip.file("public/index.html", generateHtml(config, false)); 
      } 
      const blob = await zip.generateAsync({type:"blob"}); 
      const url = URL.createObjectURL(blob); 
      const a = document.createElement("a"); 
      a.href = url; 
      a.download = `landing-page-${format}.zip`; 
      a.click(); 
      URL.revokeObjectURL(url); 
      setShowExportModal(false); 
  };

  const handleZipExport = async () => {
      await exportProjectToZip(config);
      setShowExportModal(false);
  };

  const handleStyleUpdate = useCallback((sectionId: string, blockIndex: number, key: string, value: any) => {
      if (blockIndex !== undefined && blockIndex !== -1) {
          updateNestedArray('contentBlocks', blockIndex, key, value);
      } else {
          updateConfig(sectionId, key, value);
      }
  }, []);

  // Calculate current block index if applicable
  let currentBlockIndex = -1;
  if (activeSection.startsWith('block-')) {
      const blockId = activeSection.replace('block-', '');
      currentBlockIndex = config.contentBlocks.findIndex(b => b.id === blockId);
  }

  return (
    <div className="h-screen bg-gray-100 flex flex-col font-sans text-gray-900 overflow-hidden">
      <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 z-20 sticky top-0 shadow-sm flex-shrink-0">
         <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 text-blue-600">
                 <LayoutTemplate size={24} />
                 <span className="font-bold text-lg hidden md:inline">LandingGen AI</span>
             </div>
             <div className="flex items-center gap-2">
                 <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200 ml-4">
                     <button onClick={() => setViewMode('editor')} className={`p-1.5 rounded ${viewMode === 'editor' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-900'}`} title="Editor Only"><Code size={18}/></button>
                     <button onClick={() => setViewMode('split')} className={`p-1.5 rounded ${viewMode === 'split' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-900'}`} title="Split View"><AlignJustify size={18} className="rotate-90"/></button>
                     <button onClick={() => setViewMode('preview')} className={`p-1.5 rounded ${viewMode === 'preview' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-900'}`} title="Preview Only"><Eye size={18}/></button>
                 </div>
                 <button onClick={handleReloadPreview} className="p-2 rounded-lg bg-gray-100 border border-gray-200 text-gray-500 hover:text-blue-600 hover:bg-white hover:shadow-sm transition-all"><RefreshCw size={18} /></button>
             </div>
         </div>
         <div className="flex items-center gap-3">
             <div className="flex items-center gap-1 mr-2 border-r border-gray-300 pr-2">
                 <button 
                   onClick={undo} 
                   disabled={!canUndo}
                   className={`p-2 rounded-lg hover:bg-gray-200 transition-colors ${!canUndo ? 'opacity-30 cursor-not-allowed' : 'text-gray-700'}`}
                   title="Undo"
                 >
                   <RotateCcw size={18} />
                 </button>
                 <button 
                   onClick={redo} 
                   disabled={!canRedo}
                   className={`p-2 rounded-lg hover:bg-gray-200 transition-colors ${!canRedo ? 'opacity-30 cursor-not-allowed' : 'text-gray-700'}`}
                   title="Redo"
                 >
                   <RotateCw size={18} />
                 </button>
             </div>
             
             <button onClick={() => setShowAIModal(true)} className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg font-bold text-sm transition-all shadow-md hover:shadow-lg">
                 <Sparkles size={16} className="text-yellow-200" />
                 <span className="hidden sm:inline">AI Assistant</span>
             </button>

             <button onClick={() => setShowProjectModal(true)} className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-300 px-4 py-2 rounded-lg font-medium text-sm transition-colors"><Folder size={16} /><span className="hidden sm:inline">Projects</span></button>
             <button onClick={() => setShowExportModal(true)} className="flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors"><Download size={16} /><span className="hidden sm:inline">Export</span></button>
         </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
          {(viewMode === 'editor' || viewMode === 'split') && (
             <aside 
                className={`${viewMode === 'editor' ? 'w-full max-w-3xl mx-auto' : ''} bg-white border-r border-gray-200 flex z-10 shadow-xl relative flex-shrink-0`}
                style={{ width: viewMode === 'editor' ? '100%' : `${sidebarWidth}px`, transition: isResizing ? 'none' : 'width 0.1s ease' }}
             >
                <div className="w-14 md:w-16 flex flex-col items-center py-4 border-r border-gray-200 gap-4 overflow-y-auto hide-scrollbar bg-gray-50 flex-shrink-0">
                    <button onClick={() => handleSectionSelect('global')} className={`p-3 rounded-xl transition-all ${activeSection === 'global' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-200 hover:text-gray-600'}`} title="Global Settings"><Settings size={20}/></button>
                    <button onClick={() => handleSectionSelect('navbar')} className={`p-3 rounded-xl transition-all ${activeSection === 'navbar' ? 'bg-white text-blue-600 shadow border border-blue-100' : 'text-gray-400 hover:bg-gray-200 hover:text-gray-600'}`} title="Navigation Bar"><Globe size={20}/></button>
                    <button onClick={() => handleSectionSelect('footer')} className={`p-3 rounded-xl transition-all ${activeSection === 'footer' ? 'bg-white text-blue-600 shadow border border-blue-100' : 'text-gray-400 hover:bg-gray-200 hover:text-gray-600'}`} title="Footer"><Menu size={20}/></button>
                    
                    <div className="w-8 h-px bg-gray-200 my-1"></div>
                    
                    {config.sectionOrder.map((sectionId) => {
                         if (sectionId === 'hero') return null;
                         const type = sectionId.startsWith('block-') ? config.contentBlocks.find(b => b.id === sectionId.replace('block-',''))?.type : sectionId;
                         const Icon = getSectionIcon(sectionId, type);
                         return (<div key={sectionId}><button onClick={() => handleSectionSelect(sectionId)} className={`p-3 rounded-xl transition-all ${activeSection === sectionId ? 'bg-white text-blue-600 shadow border border-blue-100' : 'text-gray-400 hover:bg-gray-200 hover:text-gray-600'}`} title={type}><Icon size={20}/></button></div>);
                    })}
                    <div className="mt-auto pt-4 relative"><button onClick={() => setShowAddMenu(!showAddMenu)} className="p-3 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"><Plus size={20} /></button></div>
                    {showAddMenu && (
                         <div className="absolute left-16 bottom-4 bg-white shadow-2xl rounded-xl border border-gray-200 p-2 w-64 z-50 grid grid-cols-1 gap-1 max-h-[400px] overflow-y-auto">
                             <h4 className="text-xs font-bold text-gray-500 uppercase px-2 py-1">Add Section</h4>
                             {AI_AVAILABLE_BLOCKS.map(block => (
                                   <button 
                                      key={block.id}
                                      onClick={() => {
                                           if (block.id === 'hero' || block.id === 'navbar' || block.id === 'footer') {
                                                updateConfig(block.id, 'show', true);
                                                setActiveSection(block.id);
                                                setShowAddMenu(false);
                                           } else {
                                                addNewBlock(block.id === 'twoColumnInfo' ? 'two-column-info' : block.id === 'pullQuotes' ? 'pull-quotes' : block.id === 'valueProposition' ? 'value-proposition' : block.id);
                                           }
                                      }}
                                      className="text-left px-3 py-2 hover:bg-gray-50 rounded text-sm font-medium text-gray-700"
                                   >
                                      {block.label}
                                   </button>
                             ))}
                             <div className="h-px bg-gray-100 my-1"></div>
                             <button onClick={() => addNewBlock('content')} className="text-left px-3 py-2 hover:bg-gray-50 rounded text-sm font-medium text-gray-700">Generic Content Block</button>
                         </div>
                    )}
                </div>
                <div className="flex-1 overflow-hidden flex flex-col relative">
                    <div className="flex-1 overflow-y-auto overflow-x-hidden relative h-full">
                        <EditorPanel 
                            activeSection={activeSection}
                            config={config}
                            setConfig={setConfig}
                            blockIndex={currentBlockIndex}
                            activeTab={activeTab}
                            setActiveTab={setActiveTab}
                            updateConfig={updateConfig}
                            updateBlock={updateBlock}
                            updateBlockItem={updateBlockItem}
                            addBlockItem={addBlockItem}
                            removeBlockItem={removeBlockItem}
                            addSingletonItem={addSingletonItem}
                            removeSingletonItem={removeSingletonItem}
                            updateSingletonItem={updateSingletonItem}
                            handleImageUploadTrigger={handleImageUploadTrigger}
                            randomizeColors={randomizeColors}
                            randomizeSectionBackgrounds={randomizeSectionBackgrounds}
                            removeSection={removeSection}
                            handleStyleUpdate={handleStyleUpdate}
                            handleLanguageToggle={handleLanguageToggle}
                            toggleTheme={toggleTheme}
                            onResetBlock={resetSection}
                            onReorder={reorderSection}
                        />
                    </div>
                </div>
             </aside>
          )}
          
          {viewMode === 'split' && (
            <div
              className={`w-1 hover:w-1.5 cursor-col-resize z-50 h-full flex-shrink-0 transition-colors ${isResizing ? 'bg-blue-600 w-1.5' : 'bg-gray-200 hover:bg-blue-400'}`}
              onMouseDown={startResizing}
              title="Drag to resize"
            />
          )}
          
          {(viewMode === 'preview' || viewMode === 'split') && (
             <div ref={previewContainerRef} className="flex-1 bg-gray-100 overflow-hidden relative">
                <PreviewFrame key={previewKey}>
                  <div className={`bg-white shadow-2xl mx-auto transition-all duration-500 ease-out origin-top min-h-screen ${viewMode === 'split' ? 'max-w-[1000px] scale-[0.95] mt-4 mb-4' : 'max-w-full'}`} style={{ fontFamily: config.fontBody }}>
                      <Navbar data={{...config.navbar}} theme={config.theme} primaryColor={config.primaryColor} fontHeading={config.fontHeading} currentLang={currentLang} onToggleLanguage={config.navbar.hideLangToggle ? undefined : handleLanguageToggle} onToggleTheme={config.navbar.hideThemeToggle ? undefined : toggleTheme} onSelect={() => handleSectionSelect('navbar')} />
                      
                      {config.sectionOrder.map((sectionId) => {
                          if (sectionId === 'hero') return <Hero key="hero" id="hero" data={config.hero} theme={config.theme} primaryColor={config.primaryColor} secondaryColor={config.secondaryColor} buttonTextColor={config.buttonTextColor} fontHeading={config.fontHeading} fontBody={config.fontBody} borderRadius={config.borderRadius} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('hero')} />;
                          if (sectionId === 'features') return <Features key="features" id="features" data={config.features} theme={config.theme} fontHeading={config.fontHeading} fontBody={config.fontBody} secondaryColor={config.secondaryColor} borderRadius={config.borderRadius} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('features')} />;
                          if (sectionId === 'gallery') return <Gallery key="gallery" id="gallery" data={config.gallery} theme={config.theme} fontHeading={config.fontHeading} fontBody={config.fontBody} primaryColor={config.primaryColor} borderRadius={config.borderRadius} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('gallery')} />;
                          if (sectionId === 'testimonials') return <Testimonials key="testimonials" id="testimonials" data={config.testimonials} theme={config.theme} fontHeading={config.fontHeading} fontBody={config.fontBody} primaryColor={config.primaryColor} borderRadius={config.borderRadius} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('testimonials')} />;
                          if (sectionId === 'cta') return <CTA key="cta" id="cta" data={config.cta} theme={config.theme} primaryColor={config.primaryColor} buttonTextColor={config.buttonTextColor} fontHeading={config.fontHeading} fontBody={config.fontBody} borderRadius={config.borderRadius} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('cta')} />;
                          if (sectionId === 'contactForm') return <ContactForm key="contactForm" id="contactForm" data={config.contactForm} theme={config.theme} primaryColor={config.primaryColor} fontHeading={config.fontHeading} fontBody={config.fontBody} borderRadius={config.borderRadius} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('contactForm')} />;
                          if (sectionId === 'timeline') return <Timeline key="timeline" id="timeline" data={config.timeline} theme={config.theme} fontHeading={config.fontHeading} fontBody={config.fontBody} primaryColor={config.primaryColor} secondaryColor={config.secondaryColor} borderRadius={config.borderRadius} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('timeline')} />;
                          if (sectionId === 'team') return <Team key="team" id="team" data={config.team} theme={config.theme} fontHeading={config.fontHeading} fontBody={config.fontBody} primaryColor={config.primaryColor} borderRadius={config.borderRadius} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('team')} />;
                          if (sectionId === 'twoColumnInfo') return <TwoColumnInfo key="twoColumnInfo" id="twoColumnInfo" data={config.twoColumnInfo} theme={config.theme} primaryColor={config.primaryColor} fontHeading={config.fontHeading} fontBody={config.fontBody} borderRadius={config.borderRadius} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('twoColumnInfo')} />;
                          if (sectionId === 'steps') return <Steps key="steps" id="steps" data={config.steps} theme={config.theme} fontHeading={config.fontHeading} fontBody={config.fontBody} primaryColor={config.primaryColor} borderRadius={config.borderRadius} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('steps')} />;
                          if (sectionId === 'process') return <Process key="process" id="process" data={config.process} theme={config.theme} fontHeading={config.fontHeading} fontBody={config.fontBody} primaryColor={config.primaryColor} secondaryColor={config.secondaryColor} borderRadius={config.borderRadius} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('process')} />;
                          if (sectionId === 'manifesto') return <Manifesto key="manifesto" id="manifesto" data={config.manifesto} theme={config.theme} fontHeading={config.fontHeading} primaryColor={config.primaryColor} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('manifesto')} />;
                          if (sectionId === 'valueProposition') return <ValueProposition key="valueProposition" id="valueProposition" data={config.valueProposition} theme={config.theme} fontHeading={config.fontHeading} fontBody={config.fontBody} primaryColor={config.primaryColor} borderRadius={config.borderRadius} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('valueProposition')} />;
                          if (sectionId === 'philosophy') return <Philosophy key="philosophy" id="philosophy" data={config.philosophy} theme={config.theme} fontHeading={config.fontHeading} fontBody={config.fontBody} primaryColor={config.primaryColor} borderRadius={config.borderRadius} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('philosophy')} />;
                          if (sectionId === 'pullQuotes') return <PullQuotes key="pullQuotes" id="pullQuotes" data={config.pullQuotes || {id: 'pullQuotes', type: 'pullQuotes', show: false, items: []}} theme={config.theme} fontHeading={config.fontHeading} fontBody={config.fontBody} primaryColor={config.primaryColor} borderRadius={config.borderRadius} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('pullQuotes')} />;
                          
                          if (sectionId.startsWith('block-')) {
                               const blockId = sectionId.replace('block-', '');
                               const block = config.contentBlocks.find(b => b.id === blockId);
                               if(!block) return null;

                               const commonProps: any = {
                                   id: sectionId,
                                   theme: config.theme,
                                   primaryColor: config.primaryColor,
                                   secondaryColor: config.secondaryColor,
                                   fontHeading: config.fontHeading,
                                   fontBody: config.fontBody,
                                   borderRadius: config.borderRadius,
                                   enableAnimations: config.enableAnimations,
                                   design: config.design,
                                   onSelect: () => handleSectionSelect(sectionId)
                               };

                               switch (block.type) {
                                   case 'hero': return <Hero key={blockId} data={block as any} buttonTextColor={config.buttonTextColor} {...commonProps} />;
                                   case 'features': return <Features key={blockId} data={block as any} {...commonProps} />;
                                   case 'gallery': return <Gallery key={blockId} data={block as any} {...commonProps} />;
                                   case 'testimonials': return <Testimonials key={blockId} data={block as any} {...commonProps} />;
                                   case 'cta': return <CTA key={blockId} data={block as any} buttonTextColor={config.buttonTextColor} {...commonProps} />;
                                   case 'contactForm': return <ContactForm key={blockId} data={block as any} {...commonProps} />;
                                   case 'timeline': return <Timeline key={blockId} data={block as any} {...commonProps} />;
                                   case 'team': return <Team key={blockId} data={block as any} {...commonProps} />;
                                   case 'two-column-info': return <TwoColumnInfo key={blockId} data={block as any} {...commonProps} />;
                                   case 'steps': return <Steps key={blockId} data={block as any} {...commonProps} />;
                                   case 'process': return <Process key={blockId} data={block as any} {...commonProps} />;
                                   case 'manifesto': return <Manifesto key={blockId} data={block as any} {...commonProps} />;
                                   case 'value-proposition': return <ValueProposition key={blockId} data={block as any} {...commonProps} />;
                                   case 'philosophy': return <Philosophy key={blockId} data={block as any} {...commonProps} />;
                                   case 'pull-quotes': return <PullQuotes key={blockId} data={block as any} {...commonProps} />;
                                   case 'ticker': return <Ticker key={blockId} data={block} fontBody={config.fontBody} />;
                                   default: return <ContentBlockRenderer key={blockId} data={block} {...commonProps} />;
                               }
                          }
                          return null;
                      })}
                      <Footer data={config.footer} theme={config.theme} fontHeading={config.fontHeading} fontBody={config.fontBody} secondaryColor={config.secondaryColor} enableAnimations={config.enableAnimations} design={config.design} onSelect={() => handleSectionSelect('footer')} />
                  </div>
                </PreviewFrame>
             </div>
          )}
      </main>
      
      <AIAssistantModal 
        isOpen={showAIModal} 
        onClose={() => setShowAIModal(false)}
        onGenerate={handleAIGeneratedConfig}
      />

      {showProjectModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-xl shadow-2xl p-6 max-w-2xl w-full max-h-[80vh] flex flex-col">
               <div className="flex justify-between items-center mb-6 flex-shrink-0">
                   <div><h3 className="text-xl font-bold">Project Manager</h3></div>
                   <button onClick={() => setShowProjectModal(false)} className="p-1 hover:bg-gray-100 rounded"><X size={20}/></button>
               </div>
               <div className="flex-1 overflow-y-auto mb-6 pr-2">
                   {savedProjects.map((project) => (
                       <div key={project.id} className="flex items-center justify-between p-4 border rounded-lg hover:border-blue-300 hover:shadow-sm transition-all bg-white group mb-2">
                           <div onClick={() => loadProject(project)} className="cursor-pointer flex-1"><div className="font-bold text-gray-800">{project.name}</div></div>
                           <div className="flex items-center gap-2"><button onClick={() => deleteProject(project.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full"><Trash2 size={18} /></button></div>
                       </div>
                   ))}
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-gray-100 flex-shrink-0">
                   <button onClick={saveProject} className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-medium text-sm transition-colors"><Save size={16} /> Save Current</button>
                   <div className="relative">
                        <button onClick={() => projectImportInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-lg font-medium text-sm transition-colors"><Upload size={16} /> Import JSON</button>
                        <input type="file" ref={projectImportInputRef} onChange={handleImportProjectFile} accept=".json" className="hidden" />
                   </div>
               </div>
           </div>
        </div>
      )}

      {showExportModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full">
               <div className="flex justify-between items-center mb-6">
                   <h3 className="text-xl font-bold">Export Website</h3>
                   <button onClick={() => setShowExportModal(false)} className="p-1 hover:bg-gray-100 rounded"><X size={20}/></button>
               </div>
               <div className="space-y-3">
                   <button onClick={() => handleExport('html')} className="w-full flex items-center justify-between p-4 border rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all group">
                       <div className="flex items-center gap-3">
                           <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center"><Globe size={20}/></div>
                           <div className="text-left">
                               <div className="font-bold">HTML/CSS Bundle</div>
                               <div className="text-xs text-gray-500">Ready to deploy static site</div>
                           </div>
                       </div>
                       <ChevronRight className="text-gray-300 group-hover:text-blue-500" />
                   </button>
                   <button onClick={() => handleExport('react')} className="w-full flex items-center justify-between p-4 border rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all group">
                       <div className="flex items-center gap-3">
                           <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center"><Code size={20}/></div>
                           <div className="text-left">
                               <div className="font-bold">React Project</div>
                               <div className="text-xs text-gray-500">Create React App compatible</div>
                           </div>
                       </div>
                       <ChevronRight className="text-gray-300 group-hover:text-blue-500" />
                   </button>
                   <button onClick={() => handleExport('wordpress')} className="w-full flex items-center justify-between p-4 border rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all group">
                       <div className="flex items-center gap-3">
                           <div className="w-10 h-10 bg-gray-800 text-white rounded-lg flex items-center justify-center"><FileText size={20}/></div>
                           <div className="text-left">
                               <div className="font-bold">WordPress Theme</div>
                               <div className="text-xs text-gray-500">Custom theme zip</div>
                           </div>
                       </div>
                       <ChevronRight className="text-gray-300 group-hover:text-blue-500" />
                   </button>
                   
                   <div className="w-full h-px bg-gray-100 my-2"></div>

                   <button onClick={handleZipExport} className="w-full flex items-center justify-between p-4 border rounded-xl hover:bg-purple-50 hover:border-purple-200 transition-all group">
                       <div className="flex items-center gap-3">
                           <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center"><Package size={20}/></div>
                           <div className="text-left">
                               <div className="font-bold">Project ZIP with Assets</div>
                               <div className="text-xs text-gray-500">Downloads images & config</div>
                           </div>
                       </div>
                       <ChevronRight className="text-gray-300 group-hover:text-purple-500" />
                   </button>

                   <button onClick={exportProjectJson} className="w-full flex items-center justify-between p-4 border rounded-xl hover:bg-green-50 hover:border-green-200 transition-all group">
                       <div className="flex items-center gap-3">
                           <div className="w-10 h-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center"><FileJson size={20}/></div>
                           <div className="text-left">
                               <div className="font-bold">Project JSON</div>
                               <div className="text-xs text-gray-500">Configuration file only</div>
                           </div>
                       </div>
                       <ChevronRight className="text-gray-300 group-hover:text-green-500" />
                   </button>
               </div>
           </div>
        </div>
      )}

      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
    </div>
  );
}

export default App;
