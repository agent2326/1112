import React, { useState } from 'react';
import { Plus, Trash2, Upload, ChevronDown, ChevronRight, Image as ImageIcon, Film } from 'lucide-react';

interface ContentEditorProps {
    sectionId: string;
    type: string;
    data: any;
    collectionName?: string; // Поддержка items/links
    onUpdate: (key: string, value: any) => void;
    onImageUpload: (key: string, index?: number) => void;
    onItemAdd: () => void;
    onItemRemove: (index: number) => void;
    onItemUpdate: (index: number, key: string, value: any) => void;
}

const ContentEditor: React.FC<ContentEditorProps> = ({ 
    sectionId, 
    type, 
    data, 
    collectionName = 'items', 
    onUpdate, 
    onImageUpload, 
    onItemAdd, 
    onItemRemove, 
    onItemUpdate 
}) => {
    // Состояние для сворачивания текстового блока
    const [isContentOpen, setIsContentOpen] = useState(true);

    if (!data) return <div className="p-4 text-gray-500 text-center">Select a section to edit</div>;

    // Хелпер для рендера текстовых полей
    const renderField = (key: string, value: any, onChange: (val: any) => void) => {
        if (key === 'id') return null;
        
        const isLongText = ['description', 'bio', 'content', 'message', 'quote', 'text'].includes(key);
        const label = key.replace(/([A-Z])/g, ' $1').trim();

        return (
            <div key={key} className="mb-3">
                <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">{label}</label>
                {isLongText ? (
                    <textarea 
                        className="w-full border p-2 rounded text-sm bg-gray-50 focus:bg-white focus:ring-1 focus:ring-blue-500 outline-none min-h-[80px]" 
                        rows={3} 
                        value={value || ''} 
                        onChange={e => onChange(e.target.value)} 
                    />
                ) : (
                    <input 
                        className="w-full border p-2 rounded text-sm bg-gray-50 focus:bg-white focus:ring-1 focus:ring-blue-500 outline-none" 
                        value={value || ''} 
                        onChange={e => onChange(e.target.value)} 
                    />
                )}
            </div>
        );
    };

    // Определение ключей: медиа vs текст
    const isImageKey = (key: string) => ['image', 'image2', 'image3', 'image4', 'avatar', 'icon', 'url', 'backgroundImage'].includes(key);
    // Все, что не картинка, не массив и не объект настроек — считаем текстом
    const isMainContentKey = (key: string) => !isImageKey(key) && key !== 'show' && !Array.isArray(data[key]) && typeof data[key] !== 'object';

    // Рендер слота медиа (для сетки)
    const renderMediaSlot = (slotIndex: number, key: string, label: string) => {
        const value = data[key];
        return (
            <div className="border border-gray-200 rounded-lg p-3 bg-white hover:border-blue-300 transition-all">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                        <span className="w-4 h-4 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">{slotIndex}</span>
                        {label}
                    </span>
                    <div className="flex gap-1">
                        <ImageIcon size={12} className="text-gray-300"/>
                        <Film size={12} className="text-gray-300"/>
                    </div>
                </div>
                <div className="flex gap-2">
                    <input 
                        placeholder="URL..."
                        className="flex-1 border border-gray-200 rounded px-2 py-1 text-xs bg-gray-50 focus:bg-white outline-none"
                        value={value || ''}
                        onChange={(e) => onUpdate(key, e.target.value)}
                    />
                    <button 
                        onClick={() => onImageUpload(key)} 
                        className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded transition-colors"
                        title="Upload File"
                    >
                        <Upload size={14}/>
                    </button>
                </div>
                {value && (
                    <div className="mt-2 h-16 bg-gray-100 rounded overflow-hidden relative border border-gray-100 group">
                        <img 
                            src={value} 
                            alt="Preview" 
                            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                            onError={(e) => (e.currentTarget.src = 'https://placehold.co/100x100?text=Video/File')}
                        />
                    </div>
                )}
            </div>
        );
    };

    const listItems = data[collectionName] || data.items || [];
    // Показывать сетку только для секций, где поддерживаются сложные макеты
    const showMediaGrid = ['hero', 'gallery', 'features', 'twoColumnInfo'].includes(type);

    return (
        <div className="space-y-6 pb-10">
            
            {/* 1. Main Content Accordion (Текст) */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <button 
                    onClick={() => setIsContentOpen(!isContentOpen)}
                    className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors border-b border-gray-100"
                >
                    <span className="font-bold text-gray-700 text-sm flex items-center gap-2">
                        Main Content
                    </span>
                    {isContentOpen ? <ChevronDown size={16} className="text-gray-500"/> : <ChevronRight size={16} className="text-gray-500"/>}
                </button>
                
                {isContentOpen && (
                    <div className="p-4 space-y-1">
                        {Object.keys(data).map(key => {
                            if (isMainContentKey(key)) {
                                return renderField(key, data[key], (val) => onUpdate(key, val));
                            }
                            return null;
                        })}
                    </div>
                )}
            </div>

            {/* 2. Media Assets Grid (4 Cells) */}
            {showMediaGrid && (
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                    <h3 className="font-bold text-gray-700 text-sm mb-3 flex items-center gap-2">
                        <ImageIcon size={16} className="text-blue-500"/>
                        Media Assets (Layout Support)
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                        {renderMediaSlot(1, 'image', 'Primary')}
                        {renderMediaSlot(2, 'image2', 'Secondary')}
                        {renderMediaSlot(3, 'image3', 'Tertiary')}
                        {renderMediaSlot(4, 'image4', 'Quaternary')}
                    </div>
                    <p className="text-[10px] text-gray-400 mt-2 text-center">
                        Slot 1 is the main image. Others are for advanced layouts.
                    </p>
                </div>
            )}

            {/* 3. List Items (Links, Features, etc.) */}
            {Array.isArray(listItems) && listItems.length > 0 && (
                <div className="space-y-4">
                     <div className="flex justify-between items-center px-1">
                        <h3 className="font-bold text-gray-800 text-sm">
                            {collectionName === 'links' ? 'Links' : 'Items List'}
                        </h3>
                        <button onClick={onItemAdd} className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-1">
                            <Plus size={14}/> Add
                        </button>
                    </div>
                    <div className="space-y-3">
                        {listItems.map((item: any, idx: number) => (
                            <div key={idx} className="bg-white border p-3 rounded-xl relative group">
                                <button onClick={() => onItemRemove(idx)} className="absolute top-2 right-2 text-gray-300 hover:text-red-500">
                                    <Trash2 size={14}/>
                                </button>
                                <div className="space-y-2 pr-6">
                                    {Object.keys(item).map(k => {
                                        // Инлайн загрузка для элементов списка
                                        if (isImageKey(k)) {
                                            return (
                                                <div key={k} className="flex gap-2 items-end">
                                                    <div className="flex-1">
                                                        <label className="text-[10px] text-gray-400 uppercase font-bold">{k}</label>
                                                        <input className="w-full border p-1 rounded text-sm" value={item[k]} onChange={e => onItemUpdate(idx, k, e.target.value)} />
                                                    </div>
                                                    <button onClick={() => onImageUpload(k, idx)} className="p-2 bg-gray-100 rounded text-gray-600 mb-[1px]"><Upload size={14}/></button>
                                                </div>
                                            )
                                        }
                                        return (
                                            <div key={k}>
                                                <label className="text-[10px] text-gray-400 uppercase font-bold">{k}</label>
                                                <textarea 
                                                    rows={k === 'description' ? 2 : 1}
                                                    className="w-full border p-1 rounded text-sm resize-none" 
                                                    value={item[k]} 
                                                    onChange={e => onItemUpdate(idx, k, e.target.value)} 
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
export default ContentEditor;