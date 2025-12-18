
import React from 'react';
import { Type, Square, Disc, ImageIcon, AlignLeft, AlignCenter, AlignRight, ChevronRight, RotateCcw, MoveRight, LayoutTemplate } from 'lucide-react';
import TypographyControl from './TypographyControl';
import { AVAILABLE_FONTS } from '../../constants';

interface StyleEditorProps {
  sectionId: string;
  data: any;
  blockIndex?: number;
  onUpdate: (key: string, value: any) => void;
  onImageUploadTrigger: (section: string, key: string, index?: number) => void;
}

const StyleEditor: React.FC<StyleEditorProps> = ({ 
  sectionId, 
  data, 
  blockIndex, 
  onUpdate, 
  onImageUploadTrigger 
}) => {
  if (!data) return <div className="p-4 text-gray-500 text-sm">Select a section to edit styles.</div>;

  // Whitelist of sections that actually support card styling
  const CARD_SUPPORTED_TYPES = [
    'features', 'testimonials', 'timeline', 'process', 'team', 'steps', 
    'value-proposition', 'valueProposition', 'philosophy', 'pull-quotes', 'pullQuotes'
  ];

  const isCardSection = CARD_SUPPORTED_TYPES.includes(data.type);

  return (
    <div className="space-y-6">
      {/* --- HERO IMAGE STYLE --- */}
      {sectionId === 'hero' && (
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm border-t-4 border-t-blue-600 mb-6">
              <h4 className="text-xs font-bold text-gray-500 uppercase mb-4 flex items-center gap-2">
                  <ImageIcon size={14}/> Hero Image Style
              </h4>
              
              <div className="space-y-4">
                  {/* Scale / Size */}
                  <div>
                      <div className="flex justify-between mb-1">
                          <label className="text-[10px] font-bold text-gray-400">Image Scale (%)</label>
                          <span className="text-[10px] text-blue-600 font-mono">{data.imageScale || 100}%</span>
                      </div>
                      <input 
                          type="range" min="50" max="150" step="5"
                          value={parseInt(data.imageScale || 100)}
                          onChange={(e) => onUpdate('imageScale', e.target.value)}
                          className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                  </div>

                  {/* Position (Horizontal) */}
                   <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">Position</label>
                        <div className="flex bg-gray-100 p-1 rounded-md">
                            {['left', 'center', 'right'].map(align => (
                                <button 
                                    key={align} 
                                    onClick={() => onUpdate('imagePosition', align)} 
                                    className={`flex-1 py-1.5 flex items-center justify-center rounded-md transition-all ${data.imagePosition === align ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
                                >
                                    {align === 'left' && <AlignLeft size={16}/>}
                                    {align === 'center' && <AlignCenter size={16}/>}
                                    {align === 'right' && <AlignRight size={16}/>}
                                </button>
                            ))}
                        </div>
                   </div>

                  {/* Border Radius & Shadow */}
                  <div className="grid grid-cols-2 gap-3">
                      <div>
                          <label className="block text-[10px] font-bold text-gray-400 mb-1">Corner Radius</label>
                          <select 
                              value={data.imageCustomBorderRadius || 'rounded-lg'} 
                              onChange={(e) => onUpdate('imageCustomBorderRadius', e.target.value)} 
                              className="w-full border p-1.5 rounded text-xs bg-white"
                          >
                              <option value="rounded-none">Square</option>
                              <option value="rounded-lg">Rounded</option>
                              <option value="rounded-2xl">Large</option>
                              <option value="rounded-full">Circle</option>
                          </select>
                      </div>
                      <div>
                          <label className="block text-[10px] font-bold text-gray-400 mb-1">Shadow</label>
                          <select 
                              value={data.imageShadow || 'none'} 
                              onChange={(e) => onUpdate('imageShadow', e.target.value)} 
                              className="w-full border p-1.5 rounded text-xs bg-white"
                          >
                              <option value="none">None</option>
                              <option value="shadow-lg">Soft</option>
                              <option value="shadow-2xl">Hard</option>
                          </select>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* --- CARDS DESIGN SECTION --- */}
      {isCardSection && (
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm border-t-4 border-t-purple-100">
          <h4 className="text-xs font-bold text-gray-500 uppercase mb-4 flex items-center gap-2">
              <LayoutTemplate size={14}/> Cards Design
          </h4>
          
          <div className="space-y-4">
              {/* Background Color */}
              <div>
                  <label className="block text-[10px] font-bold text-gray-400 mb-1">Card Background</label>
                  <div className="flex gap-2 items-center">
                      <div className="h-8 w-8 rounded border border-gray-200 overflow-hidden shrink-0 relative">
                          <input type="color" value={data.cardBackgroundColor || '#ffffff'} onChange={(e) => onUpdate('cardBackgroundColor', e.target.value)} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer p-0 border-0" />
                      </div>
                      <input type="text" value={data.cardBackgroundColor || ''} onChange={(e) => onUpdate('cardBackgroundColor', e.target.value)} className="flex-1 border p-1.5 rounded text-sm font-mono" placeholder="Default" />
                  </div>
              </div>

              {/* Text Colors */}
              <div className="grid grid-cols-2 gap-3">
                   <div>
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">Title Color</label>
                      <div className="flex gap-2 items-center">
                          <input type="color" value={data.itemTitleColor || '#000000'} onChange={(e) => onUpdate('itemTitleColor', e.target.value)} className="h-8 w-full rounded cursor-pointer border border-gray-200 p-0" />
                      </div>
                   </div>
                   <div>
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">Desc Color</label>
                      <div className="flex gap-2 items-center">
                          <input type="color" value={data.itemDescColor || '#4b5563'} onChange={(e) => onUpdate('itemDescColor', e.target.value)} className="h-8 w-full rounded cursor-pointer border border-gray-200 p-0" />
                      </div>
                   </div>
              </div>

              {/* Box Shadow & Border */}
              <div className="pt-3 border-t border-gray-100 grid grid-cols-2 gap-3">
                  <div>
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">Shadow</label>
                      <select 
                          value={data.cardShadow || ''} 
                          onChange={(e) => onUpdate('cardShadow', e.target.value)}
                          className="w-full border p-1.5 rounded text-xs bg-white"
                      >
                          <option value="">Default</option>
                          <option value="none">None</option>
                          <option value="sm">Small</option>
                          <option value="md">Medium</option>
                          <option value="lg">Large</option>
                          <option value="xl">Extra Large</option>
                      </select>
                  </div>
                  <div>
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">Border Width</label>
                      <div className="flex items-center gap-2">
                          <input 
                              type="number" min="0" max="10" 
                              value={parseInt(data.cardBorderWidth) || 0} 
                              onChange={(e) => onUpdate('cardBorderWidth', e.target.value)}
                              className="w-full border p-1.5 rounded text-xs" 
                              placeholder="0px"
                          />
                      </div>
                  </div>
                  <div className="col-span-2">
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">Border Color</label>
                      <div className="flex gap-2 items-center">
                          <div className="h-6 w-6 rounded border border-gray-200 overflow-hidden shrink-0 relative">
                              <input type="color" value={data.cardBorderColor || '#e5e7eb'} onChange={(e) => onUpdate('cardBorderColor', e.target.value)} className="absolute -top-2 -left-2 w-10 h-10 cursor-pointer p-0 border-0" />
                          </div>
                          <input type="text" value={data.cardBorderColor || ''} onChange={(e) => onUpdate('cardBorderColor', e.target.value)} className="flex-1 border p-1 rounded text-xs font-mono" placeholder="#e5e7eb" />
                      </div>
                  </div>
              </div>
          </div>
      </div>
      )}

      {/* --- GALLERY SPECIFIC SETTINGS --- */}
      {data.type === 'gallery' && (
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Type size={16} className="text-blue-600" /> Gallery Settings
              </h4>
              
              <div className="mb-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-xs font-bold text-gray-700">Show Title on Hover Only</span>
                      <input 
                          type="checkbox" 
                          checked={data.hover_reveal_title === true} 
                          onChange={(e) => onUpdate('hover_reveal_title', e.target.checked)} 
                          className="rounded text-blue-600"
                      />
                  </label>
                  <p className="text-[10px] text-gray-400 mt-1">
                      Hides title initially and reveals it on hover (overlay style).
                  </p>
              </div>

              {/* Gallery Item Style Controls */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">Card Background</label>
                      <div className="flex gap-2 items-center">
                          <div className="h-8 w-8 rounded border border-gray-200 overflow-hidden shrink-0 relative">
                              <input 
                                  type="color" 
                                  value={data.galleryCardBg || '#ffffff'} 
                                  onChange={(e) => onUpdate('galleryCardBg', e.target.value)} 
                                  className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer p-0 border-0" 
                              />
                          </div>
                          <input 
                              type="text" 
                              value={data.galleryCardBg || ''} 
                              onChange={(e) => onUpdate('galleryCardBg', e.target.value)} 
                              className="flex-1 border p-1.5 rounded text-xs font-mono" 
                              placeholder="#ffffff" 
                          />
                      </div>
                  </div>
                  <div>
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">Content Padding</label>
                      <input 
                          type="text" 
                          value={data.galleryCardPadding || ''} 
                          onChange={(e) => onUpdate('galleryCardPadding', e.target.value)} 
                          className="w-full border p-2 rounded text-xs" 
                          placeholder="24px" 
                      />
                  </div>
              </div>

              <details className="group border-t border-gray-100 mt-2 open:bg-gray-50/50 open:pb-4 transition-all">
                  <summary className="flex items-center justify-between py-3 cursor-pointer list-none hover:text-blue-600 transition-colors">
                      <h4 className="font-bold text-xs uppercase text-gray-500 flex items-center gap-2">
                          Title Typography
                      </h4>
                      <ChevronRight size={14} className="text-gray-400 transform group-open:rotate-90 transition-transform"/>
                  </summary>
                  <div className="px-2">
                      <TypographyControl label="Gallery Title" prefix="galleryTitle" currentData={data} onUpdate={onUpdate} noHeader />
                  </div>
              </details>

              <details className="group border-t border-gray-100 mt-2 open:bg-gray-50/50 open:pb-4 transition-all">
                  <summary className="flex items-center justify-between py-3 cursor-pointer list-none hover:text-blue-600 transition-colors">
                      <h4 className="font-bold text-xs uppercase text-gray-500 flex items-center gap-2">
                          Description Typography
                      </h4>
                      <ChevronRight size={14} className="text-gray-400 transform group-open:rotate-90 transition-transform"/>
                  </summary>
                  <div className="px-2">
                      <TypographyControl label="Gallery Description" prefix="galleryDesc" currentData={data} onUpdate={onUpdate} noHeader />
                  </div>
              </details>
          </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Type size={16} className="text-blue-600" /> Typography Override
          </h4>
          
          {/* Collapsible Typography & Alignment */}
          <details className="group border-t border-gray-100 mt-4 open:bg-gray-50/50 open:pb-4 transition-all">
              <summary className="flex items-center justify-between py-3 cursor-pointer list-none hover:text-blue-600 transition-colors">
                  <h4 className="font-bold text-xs uppercase text-gray-500 flex items-center gap-2">
                      <Type size={14}/> Alignment & Font Family
                  </h4>
                  <ChevronRight size={14} className="text-gray-400 transform group-open:rotate-90 transition-transform"/>
              </summary>
              
              <div className="px-1 space-y-4 pt-1">
                  {/* Alignment Controls */}
                  <div>
                      <label className="block text-[10px] font-medium text-gray-500 mb-1">Text Alignment</label>
                      <div className="flex bg-white p-1 rounded-lg border border-gray-200">
                          {['left', 'center', 'right'].map((align) => (
                              <button
                                  key={align}
                                  onClick={() => onUpdate('textAlign', align)}
                                  className={`flex-1 py-1.5 flex items-center justify-center rounded-md transition-all ${
                                      (data.textAlign || 'left') === align 
                                      ? 'bg-blue-50 text-blue-600 shadow-sm ring-1 ring-blue-100' 
                                      : 'text-gray-400 hover:text-gray-600'
                                  }`}
                              >
                                  {align === 'left' && <AlignLeft size={16}/>}
                                  {align === 'center' && <AlignCenter size={16}/>}
                                  {align === 'right' && <AlignRight size={16}/>}
                              </button>
                          ))}
                      </div>
                  </div>

                  {/* Local Font Overrides */}
                  <div className="grid grid-cols-1 gap-3">
                      <div>
                          <label className="block text-[10px] font-medium text-gray-500 mb-1">Heading Font</label>
                          <select 
                              value={data.fontHeading || ''} 
                              onChange={(e) => onUpdate('fontHeading', e.target.value)} 
                              className="w-full border rounded-md p-1.5 text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                          >
                              <option value="">Default (Inherit)</option>
                              {AVAILABLE_FONTS.map(f => <option key={f} value={f} style={{fontFamily: f}}>{f}</option>)}
                          </select>
                      </div>
                      <div>
                          <label className="block text-[10px] font-medium text-gray-500 mb-1">Body Font</label>
                          <select 
                              value={data.fontBody || ''} 
                              onChange={(e) => onUpdate('fontBody', e.target.value)} 
                              className="w-full border rounded-md p-1.5 text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                          >
                              <option value="">Default (Inherit)</option>
                              {AVAILABLE_FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                          </select>
                      </div>
                  </div>
              </div>
          </details>

          {/* Collapsible Cards Typography with Reset */}
          {isCardSection && (
          <details className="group border-t border-gray-100 mt-2 open:bg-gray-50/50 open:pb-4 transition-all">
              <summary className="flex items-center justify-between py-3 cursor-pointer list-none hover:text-blue-600 transition-colors">
                  <h4 className="font-bold text-xs uppercase text-gray-500 flex items-center gap-2">
                      <Type size={14}/> Text Sizes & Spacing
                  </h4>
                  <div className="flex items-center gap-2">
                      <button 
                          onClick={(e) => {
                              e.preventDefault();
                              if(window.confirm('Reset all card typography?')) {
                                  onUpdate('itemTitleSize', ''); onUpdate('itemTitleWeight', ''); onUpdate('itemTitleSpacing', '');
                                  onUpdate('itemDescSize', ''); onUpdate('itemDescWeight', ''); onUpdate('itemDescSpacing', '');
                                  onUpdate('itemTitleGap', '');
                              }
                          }}
                          className="p-1 hover:bg-red-100 text-gray-400 hover:text-red-500 rounded transition-colors"
                          title="Reset All"
                      >
                          <RotateCcw size={12} />
                      </button>
                      <ChevronRight size={14} className="text-gray-400 transform group-open:rotate-90 transition-transform"/>
                  </div>
              </summary>
              
              <div className="px-2 space-y-4 pt-2">
                  {/* Title Settings */}
                  <div className="space-y-2">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Title Metrics</label>
                      <div className="grid grid-cols-2 gap-2">
                          <div className="relative">
                              <span className="absolute left-2 top-1.5 text-[10px] text-gray-400">Size</span>
                              <input 
                                  type="number" 
                                  value={parseInt(data.itemTitleSize) || ''} 
                                  onChange={(e) => onUpdate('itemTitleSize', e.target.value)} 
                                  className="w-full border rounded pl-8 pr-2 py-1.5 text-xs bg-white h-8 focus:ring-1 focus:ring-blue-500 outline-none" 
                                  placeholder="Auto"
                              />
                          </div>
                          <div className="relative">
                              <span className="absolute left-2 top-1.5 text-[10px] text-gray-400">Gap</span>
                              <input 
                                  type="number" 
                                  value={parseInt(data.itemTitleGap) || ''} 
                                  onChange={(e) => onUpdate('itemTitleGap', e.target.value)} 
                                  className="w-full border rounded pl-8 pr-2 py-1.5 text-xs bg-white h-8 focus:ring-1 focus:ring-blue-500 outline-none" 
                                  placeholder="0"
                              />
                          </div>
                          <select 
                              value={data.itemTitleWeight || ''} 
                              onChange={(e) => onUpdate('itemTitleWeight', e.target.value)} 
                              className="col-span-2 border rounded px-2 py-1.5 text-xs bg-white h-8 w-full focus:ring-1 focus:ring-blue-500 outline-none"
                          >
                              <option value="">Default Weight</option>
                              <option value="300">Light (300)</option>
                              <option value="400">Regular (400)</option>
                              <option value="600">SemiBold (600)</option>
                              <option value="700">Bold (700)</option>
                              <option value="900">Black (900)</option>
                          </select>
                          <div className="col-span-2 flex items-center gap-2">
                               <span className="text-[10px] text-gray-400 w-12 shrink-0">Spacing:</span>
                               <input 
                                  type="range" min="-2" max="10" step="0.5" 
                                  value={parseFloat(data.itemTitleSpacing) || 0} 
                                  onChange={(e) => onUpdate('itemTitleSpacing', e.target.value)} 
                                  className="flex-1 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                              />
                              <span className="text-[9px] w-6 text-right">{data.itemTitleSpacing || 0}</span>
                          </div>
                      </div>
                  </div>

                  <div className="h-px bg-gray-100"></div>

                  {/* Description Settings */}
                  <div className="space-y-2">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Description Metrics</label>
                      <div className="grid grid-cols-2 gap-2">
                          <div className="relative">
                              <span className="absolute left-2 top-1.5 text-[10px] text-gray-400">Size</span>
                              <input 
                                  type="number" 
                                  value={parseInt(data.itemDescSize) || ''} 
                                  onChange={(e) => onUpdate('itemDescSize', e.target.value)} 
                                  className="w-full border rounded pl-8 pr-2 py-1.5 text-xs bg-white h-8 focus:ring-1 focus:ring-blue-500 outline-none" 
                                  placeholder="Auto"
                              />
                          </div>
                          <select 
                              value={data.itemDescWeight || ''} 
                              onChange={(e) => onUpdate('itemDescWeight', e.target.value)} 
                              className="border rounded px-2 py-1.5 text-xs bg-white h-8 focus:ring-1 focus:ring-blue-500 outline-none"
                          >
                              <option value="">Weight</option>
                              <option value="300">Light</option>
                              <option value="400">Regular</option>
                              <option value="500">Medium</option>
                          </select>
                      </div>
                  </div>
              </div>
          </details>
          )}

          <details className="group border-t border-gray-100 mt-2 open:bg-gray-50/50 open:pb-4 transition-all">
              <summary className="flex items-center justify-between py-3 cursor-pointer list-none hover:text-blue-600 transition-colors">
                  <h4 className="font-bold text-xs uppercase text-gray-500 flex items-center gap-2">
                      <Type size={14}/> Heading Styles (H1-H3)
                  </h4>
                  <ChevronRight size={14} className="text-gray-400 transform group-open:rotate-90 transition-transform"/>
              </summary>
              <div className="px-2">
                  <TypographyControl label="Heading Styles" prefix="heading" currentData={data} onUpdate={onUpdate} noHeader />
              </div>
          </details>

          <details className="group border-t border-gray-100 mt-0 open:bg-gray-50/50 open:pb-4 transition-all">
              <summary className="flex items-center justify-between py-3 cursor-pointer list-none hover:text-blue-600 transition-colors">
                  <h4 className="font-bold text-xs uppercase text-gray-500 flex items-center gap-2">
                      <Type size={14}/> Body Text (P)
                  </h4>
                  <ChevronRight size={14} className="text-gray-400 transform group-open:rotate-90 transition-transform"/>
              </summary>
              <div className="px-2">
                  <TypographyControl label="Body Text" prefix="body" currentData={data} onUpdate={onUpdate} noHeader />
              </div>
          </details>
      </div>

      {/* --- BACKGROUND SETTINGS --- */}
      <div className="space-y-4">
        <h4 className="text-sm font-bold text-gray-900">Background</h4>
        
        {/* Type Selector */}
        <div className="w-full mb-3">
            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Background Type</label>
            <div className="grid grid-cols-3 gap-1 bg-gray-100 p-1 rounded-lg">
                <button onClick={() => onUpdate('backgroundType', 'solid')} className={`py-1.5 text-[10px] font-medium rounded transition-all ${!data.backgroundType || data.backgroundType === 'solid' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}>Solid</button>
                <button onClick={() => onUpdate('backgroundType', 'linear')} className={`py-1.5 text-[10px] font-medium rounded transition-all ${data.backgroundType === 'linear' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}>Linear</button>
                <button onClick={() => onUpdate('backgroundType', 'radial')} className={`py-1.5 text-[10px] font-medium rounded transition-all ${data.backgroundType === 'radial' || data.backgroundType === 'gradient' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}>Radial</button>
            </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
           {(data.backgroundType === 'linear' || data.backgroundType === 'radial' || data.backgroundType === 'gradient') ? (
               <>
                  <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">{data.backgroundType === 'linear' ? 'Start Color' : 'Center Color'}</label>
                      <div className="flex gap-2 items-center">
                         <div className="h-8 w-8 rounded border border-gray-200 overflow-hidden shrink-0 relative">
                            <input type="color" value={data.gradientStart || '#ffffff'} onChange={(e) => onUpdate('gradientStart', e.target.value)} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer p-0 border-0" />
                         </div>
                         <input type="text" value={data.gradientStart || ''} onChange={(e) => onUpdate('gradientStart', e.target.value)} className="flex-1 border p-1.5 rounded text-sm font-mono" placeholder="#ffffff" />
                      </div>
                  </div>
                  <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">{data.backgroundType === 'linear' ? 'End Color' : 'Outer Color'}</label>
                      <div className="flex gap-2 items-center">
                         <div className="h-8 w-8 rounded border border-gray-200 overflow-hidden shrink-0 relative">
                            <input type="color" value={data.gradientEnd || '#f3f4f6'} onChange={(e) => onUpdate('gradientEnd', e.target.value)} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer p-0 border-0" />
                         </div>
                         <input type="text" value={data.gradientEnd || ''} onChange={(e) => onUpdate('gradientEnd', e.target.value)} className="flex-1 border p-1.5 rounded text-sm font-mono" placeholder="#f3f4f6" />
                      </div>
                  </div>
                  
                  {data.backgroundType === 'linear' && (
                      <div className="pt-2">
                          <div className="flex justify-between items-center mb-1">
                              <label className="text-xs font-medium text-gray-500 flex items-center gap-1"><MoveRight size={12}/> Angle</label>
                              <span className="text-xs font-mono text-blue-600">{data.bgDirection || 90}°</span>
                          </div>
                          <input 
                              type="range" 
                              min="0" 
                              max="360" 
                              step="5"
                              value={data.bgDirection || 90} 
                              onChange={(e) => onUpdate('bgDirection', e.target.value)}
                              className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                          />
                      </div>
                  )}
               </>
           ) : (
               <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Background Color</label>
                  <div className="flex gap-2 items-center">
                      <div className="h-8 w-8 rounded border border-gray-200 overflow-hidden shrink-0 relative">
                         <input type="color" value={data.backgroundColor || '#ffffff'} onChange={(e) => onUpdate('backgroundColor', e.target.value)} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer p-0 border-0" />
                      </div>
                      <input type="text" value={data.backgroundColor || ''} onChange={(e) => onUpdate('backgroundColor', e.target.value)} className="flex-1 border p-1.5 rounded text-sm font-mono" placeholder="Default" />
                  </div>
               </div>
           )}
           
           <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Text Color</label>
              <div className="flex gap-2 items-center">
                 <div className="h-8 w-8 rounded border border-gray-200 overflow-hidden shrink-0 relative">
                    <input type="color" value={data.textColor || '#000000'} onChange={(e) => onUpdate('textColor', e.target.value)} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer p-0 border-0" />
                 </div>
                 <input type="text" value={data.textColor || ''} onChange={(e) => onUpdate('textColor', e.target.value)} className="flex-1 border p-1.5 rounded text-sm font-mono" placeholder="Default" />
              </div>
           </div>
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-gray-100">
           <h4 className="text-sm font-bold text-gray-900">Background Image</h4>
           <div className="flex gap-2">
               <input className="flex-1 border p-2 rounded text-sm" value={data.backgroundImage || ''} onChange={(e) => onUpdate('backgroundImage', e.target.value)} placeholder="Image URL" />
               <button onClick={() => onImageUploadTrigger(sectionId, 'backgroundImage', blockIndex)} className="p-2 bg-gray-100 rounded hover:bg-gray-200"><ImageIcon size={18}/></button>
           </div>
      </div>
      
      {/* Card Effects - ONLY for sections that use card styles */}
      {isCardSection && (
      <div className="space-y-3 pt-4 border-t border-gray-100">
          <h4 className="text-sm font-bold text-gray-900">Card Effect</h4>
          <div className="grid grid-cols-2 gap-1">
              {['flat', 'hover-lift', 'glass', 'tilt', 'border', 'neumorphic', 'float', 'glow-border', 'pressed', 'skeuomorphic', 'shadow-stack', 'outline-offset', 'gradient-border'].map((style) => (
                  <button key={style} onClick={() => onUpdate('cardStyle', style)} className={`px-2 py-1.5 text-[10px] border rounded capitalize transition-all ${ (data.cardStyle || 'flat') === style ? 'bg-purple-50 border-purple-500 text-purple-700 font-medium' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>{style.replace('-', ' ')}</button>
              ))}
          </div>
      </div>
      )}

      {data.type !== 'navbar' && (
      <div className="space-y-3 pt-4 border-t border-gray-100">
          <h4 className="text-sm font-bold text-gray-900">Effects</h4>
          <label className="flex items-center justify-between"><span className="text-sm text-gray-700">Parallax Effect</span><input type="checkbox" checked={data.enableParallax || false} onChange={(e) => onUpdate('enableParallax', e.target.checked)} className="rounded text-blue-600" /></label>
          <label className="flex items-center justify-between"><span className="text-sm text-gray-700">Grayscale</span><input type="checkbox" checked={data.enableGrayscale || false} onChange={(e) => onUpdate('enableGrayscale', e.target.checked)} className="rounded text-blue-600" /></label>
          <label className="flex items-center justify-between"><span className="text-sm text-gray-700">Sepia Filter</span><input type="checkbox" checked={data.enableSepia || false} onChange={(e) => onUpdate('enableSepia', e.target.checked)} className="rounded text-blue-600" /></label>
          
          {data.type !== 'footer' && (
              <>
                <label className="flex items-center justify-between"><span className="text-sm text-gray-700">Hover Scale Effect</span><input type="checkbox" checked={data.enableHoverEffect || false} onChange={(e) => onUpdate('enableHoverEffect', e.target.checked)} className="rounded text-blue-600" /></label>
                <label className="flex items-center justify-between"><span className="text-sm text-gray-700">Add Border</span><input type="checkbox" checked={data.enableBorder || false} onChange={(e) => onUpdate('enableBorder', e.target.checked)} className="rounded text-blue-600" /></label>
              </>
          )}
      </div>
      )}
    </div>
  );
};

export default StyleEditor;
