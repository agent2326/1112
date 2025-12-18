
import React from 'react';
import Reveal from './Reveal';
import { HeroConfig } from '../../types';
import { 
  ArrowRight, CheckCircle, Play, Code, Github, Command, 
  Cpu, Globe, Zap, Shield, MousePointer, Search, Coffee
} from 'lucide-react';

// --- 1. HELPER: DYNAMIC IMAGE CLASSES (Border, Shadow, Effect) ---
const getImgClass = (data: HeroConfig, defaultClass: string = "w-full object-cover") => {
  const radius = data.imageCustomBorderRadius || 'rounded-2xl';
  const shadow = data.imageShadow !== 'none' ? (data.imageShadow || 'shadow-2xl') : '';
  const border = data.imageBorder ? 'border border-gray-200' : '';
  const effect = data.imageEffect === 'grayscale' ? 'grayscale' : '';
  
  return `${defaultClass} ${radius} ${shadow} ${border} ${effect} transition-all duration-500`;
};

// --- 2. HELPER: DYNAMIC IMAGE STYLES (Scale, Position) ---
const getImgStyle = (data: HeroConfig) => {
  const scale = data.imageScale ? parseInt(String(data.imageScale)) / 100 : 1;
  const position = data.imagePosition || 'center';
  
  return {
    transform: `scale(${scale})`,
    objectPosition: position,
    transition: 'transform 0.5s ease-out, object-position 0.3s ease'
  } as React.CSSProperties;
};

// --- 3. HELPER: CONTENT RENDERING ---
interface LayoutProps {
  data: HeroConfig;
  titleClass: string;
  primaryColor?: string;
  enableAnimations?: boolean;
  align?: 'left' | 'center' | 'right';
  lightMode?: boolean;
}

const Content = ({ 
  data, 
  titleClass, 
  align = 'left', 
  lightMode = false, 
  primaryColor = '#2563eb', 
  enableAnimations = true 
}: LayoutProps) => {
  
  const titleColor = (data as any).titleColor || (lightMode ? 'white' : 'inherit');
  const subtitleColor = (data as any).subtitleColor || (lightMode ? 'rgba(255,255,255,0.9)' : 'inherit');
  const alignClass = align === 'center' ? 'text-center mx-auto' : (align === 'right' ? 'text-right ml-auto' : 'text-left');

  return (
    <div className={`space-y-6 max-w-2xl ${alignClass} ${lightMode ? 'text-white' : 'text-gray-900'}`}>
      
      {data.title && (
        <Reveal enabled={enableAnimations}>
          <h1 className={`${titleClass} font-bold leading-tight`} style={{ color: titleColor }}>
            {data.title}
          </h1>
        </Reveal>
      )}
      
      {data.subtitle && (
        <Reveal enabled={enableAnimations} delay={200}>
          <p 
            className="text-xl md:text-2xl opacity-90 leading-relaxed" 
            style={{ color: subtitleColor }}
          >
            {data.subtitle}
          </p>
        </Reveal>
      )}

      {/* Buttons Area */}
      {((data.buttonText && data.showButton !== false) || (data.ctaText)) && (
         <Reveal enabled={enableAnimations} delay={400}>
            <div className={`flex flex-wrap gap-4 pt-4 ${align === 'center' ? 'justify-center' : (align === 'right' ? 'justify-end' : 'justify-start')}`}>
                {data.buttonText && (
                   <button 
                      className={`px-8 py-4 rounded-full font-bold text-lg transition-all transform hover:-translate-y-1 hover:shadow-lg ${lightMode ? 'bg-white text-blue-600 hover:bg-gray-100' : 'text-white hover:brightness-110'}`}
                      style={!lightMode ? { backgroundColor: primaryColor } : {}}
                      onClick={() => { if(data.buttonLink) window.location.href = data.buttonLink; }}
                   >
                      {data.buttonText}
                   </button>
                )}
                {data.ctaText && (
                   <button 
                      className={`px-8 py-4 rounded-full font-bold text-lg border-2 transition-all hover:bg-opacity-10 ${lightMode ? 'border-white text-white hover:bg-white' : 'border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white'}`}
                      style={!lightMode ? { borderColor: primaryColor, color: primaryColor } : {}}
                      onClick={() => { if(data.ctaLink) window.location.href = data.ctaLink; }}
                   >
                      {data.ctaText}
                   </button>
                )}
            </div>
         </Reveal>
      )}
    </div>
  );
};

// ==============================================================================
// LAYOUT COMPONENTS
// ==============================================================================

// --- 1. SPLIT RIGHT ---
export const HeroSplitRight: React.FC<LayoutProps> = (props) => (
  <div className="container mx-auto px-6 py-12 md:py-20 flex flex-col-reverse md:flex-row items-center gap-12">
    <div className="flex-1 w-full"><Content {...props} /></div>
    <div className="flex-1 w-full relative overflow-hidden rounded-2xl">
      <Reveal enabled={props.enableAnimations} animation="slide-left" delay={200}>
         <img 
           src={props.data.image || "https://placehold.co/600x400"} 
           className={getImgClass(props.data)} 
           style={getImgStyle(props.data)}
           alt="Hero" 
         />
      </Reveal>
    </div>
  </div>
);

// --- 2. SPLIT LEFT ---
export const HeroSplitLeft: React.FC<LayoutProps> = (props) => (
  <div className="container mx-auto px-6 py-12 md:py-20 flex flex-col md:flex-row items-center gap-12">
    <div className="flex-1 w-full relative overflow-hidden rounded-2xl">
      <Reveal enabled={props.enableAnimations} animation="slide-right" delay={200}>
         <img 
           src={props.data.image || "https://placehold.co/600x400"} 
           className={getImgClass(props.data)} 
           style={getImgStyle(props.data)}
           alt="Hero" 
         />
      </Reveal>
    </div>
    <div className="flex-1 w-full"><Content {...props} /></div>
  </div>
);

// --- 3. CENTERED ---
export const HeroCentered: React.FC<LayoutProps> = (props) => (
  <div className="container mx-auto px-6 py-16 md:py-24 text-center">
    <div className="max-w-4xl mx-auto mb-12"><Content {...props} align="center" /></div>
    {props.data.image && (
       <Reveal enabled={props.enableAnimations} animation="zoom-in" delay={300}>
         <div className="max-w-5xl mx-auto overflow-hidden rounded-2xl shadow-2xl">
            <img 
              src={props.data.image} 
              className={getImgClass(props.data)} 
              style={getImgStyle(props.data)}
              alt="Hero" 
            />
         </div>
       </Reveal>
    )}
  </div>
);

// --- 4. COVER (Background Image) ---
export const HeroCover: React.FC<LayoutProps> = (props) => (
  <div className="relative min-h-[80vh] flex items-center justify-center text-center px-6 overflow-hidden">
    <div 
        className="absolute inset-0 bg-cover bg-center z-0 scale-105"
        style={{ backgroundImage: `url(${props.data.image || 'https://placehold.co/1920x1080'})` }}
    />
    <div className="absolute inset-0 bg-black/50 z-[1]" />
    <div className="relative z-10 max-w-4xl mx-auto">
      <Content {...props} align="center" lightMode={true} />
    </div>
  </div>
);

// --- 5. MINIMAL ---
export const HeroMinimal: React.FC<LayoutProps> = (props) => (
  <div className="container mx-auto px-6 py-24 max-w-4xl text-left">
    <Content {...props} align="left" />
  </div>
);

// --- 6. SAAS (Dashboard Preview) ---
export const HeroSaaS: React.FC<LayoutProps> = (props) => (
  <div className="container mx-auto px-6 pt-20 pb-0 text-center overflow-hidden">
    <div className="max-w-4xl mx-auto mb-12"><Content {...props} align="center" /></div>
    <Reveal enabled={props.enableAnimations} animation="slide-up" delay={300}>
      <div className="mx-auto max-w-6xl relative -mb-20 md:-mb-32">
        <div className="bg-gray-900 p-2 rounded-t-2xl shadow-2xl">
            <img 
                src={props.data.image || "https://placehold.co/1200x800"} 
                className={`w-full rounded-t-xl ${props.data.imageCustomBorderRadius || 'rounded-t-xl'}`}
                style={getImgStyle(props.data)}
                alt="Dashboard" 
            />
        </div>
      </div>
    </Reveal>
  </div>
);

// --- 9. GRID (Multi-Image) ---
export const HeroGrid: React.FC<LayoutProps> = (props) => {
  const { image, image2, image3 } = props.data;
  const img1 = image || "https://placehold.co/400x500";
  const img2 = image2 || image || "https://placehold.co/400x500/2563eb/white";
  const img3 = image3 || image || "https://placehold.co/400x500/darkblue/white";

  return (
    <div className="container mx-auto px-6 py-12 md:py-20 flex flex-col md:flex-row items-center gap-12">
      <div className="flex-1"><Content {...props} /></div>
      <div className="flex-1 grid grid-cols-2 gap-4">
        <Reveal enabled={props.enableAnimations} delay={200} className="row-span-2">
            <div className="overflow-hidden rounded-2xl h-full shadow-lg">
                <img src={img1} className={`h-full ${getImgClass(props.data)}`} style={getImgStyle(props.data)} alt="1" />
            </div>
        </Reveal>
        <Reveal enabled={props.enableAnimations} delay={300}>
            <div className="overflow-hidden rounded-2xl shadow-md">
                <img src={img2} className={`h-64 ${getImgClass(props.data)}`} style={getImgStyle(props.data)} alt="2" />
            </div>
        </Reveal>
        <Reveal enabled={props.enableAnimations} delay={400}>
            <div className="overflow-hidden rounded-2xl shadow-md">
                <img src={img3} className={`h-64 ${getImgClass(props.data)}`} style={getImgStyle(props.data)} alt="3" />
            </div>
        </Reveal>
      </div>
    </div>
  );
};

// --- 10. OVERLAP ---
export const HeroOverlap: React.FC<LayoutProps> = (props) => (
  <div className="container mx-auto px-6 py-20 relative">
    <div className="bg-gray-100 rounded-3xl p-12 md:p-24 max-w-5xl mx-auto text-center relative z-0">
      <Content {...props} align="center" />
    </div>
    {props.data.image && (
        <div className="max-w-3xl mx-auto -mt-16 md:-mt-24 relative z-10 px-4">
            <Reveal enabled={props.enableAnimations} animation="slide-up" delay={300}>
                <div className="overflow-hidden rounded-2xl shadow-2xl border-4 border-white">
                    <img src={props.data.image} className={getImgClass(props.data)} style={getImgStyle(props.data)} alt="Hero" />
                </div>
            </Reveal>
        </div>
    )}
  </div>
);

// --- 15. MASONRY (Multi-Image) ---
export const HeroMasonry: React.FC<LayoutProps> = (props) => {
  const { image, image2, image3 } = props.data;
  const img1 = image || "https://placehold.co/400x600";
  const img2 = image2 || "https://placehold.co/400x500";
  const img3 = image3 || "https://placehold.co/400x400";

  return (
    <div className="container mx-auto px-6 py-20 flex flex-col md:flex-row items-center gap-12">
      <div className="flex-1 order-2 md:order-1 flex gap-4">
        <div className="flex flex-col gap-4 mt-12 w-1/2">
             <div className="overflow-hidden rounded-2xl shadow-md">
                <img src={img2} className={`w-full h-64 ${getImgClass(props.data)}`} style={getImgStyle(props.data)} alt="Masonry 2" />
             </div>
             <div className="overflow-hidden rounded-2xl shadow-md">
                <img src={img3} className={`w-full h-48 ${getImgClass(props.data)}`} style={getImgStyle(props.data)} alt="Masonry 3" />
             </div>
        </div>
        <div className="w-1/2 overflow-hidden rounded-2xl shadow-lg">
            <img src={img1} className={`w-full h-96 ${getImgClass(props.data)}`} style={getImgStyle(props.data)} alt="Masonry 1" />
        </div>
      </div>
      <div className="flex-1 order-1 md:order-2"><Content {...props} /></div>
    </div>
  );
};

// --- 19. TRIPOD (3 Columns) ---
export const HeroTripod: React.FC<LayoutProps> = (props) => {
  const { image, image2, image3 } = props.data;
  const img1 = image || "https://placehold.co/400x600";
  const img2 = image2 || "https://placehold.co/400x600";
  const img3 = image3 || "https://placehold.co/400x600";

  return (
    <div className="container mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
      <div className="hidden lg:block overflow-hidden rounded-2xl h-[500px] shadow-xl">
        <img 
          src={img1} 
          className={`h-full ${getImgClass(props.data)}`} 
          style={getImgStyle(props.data)}
          alt="Left"
        />
      </div>
      
      <div className="text-center"><Content {...props} align="center" /></div>
      
      <div className="overflow-hidden rounded-2xl h-[500px] shadow-xl">
        <img 
            src={img2} 
            className={`h-full ${getImgClass(props.data)}`} 
            style={getImgStyle(props.data)}
            alt="Right"
        />
      </div>
    </div>
  );
};

export const HeroVideo: React.FC<LayoutProps> = (props) => (
  <div className="relative min-h-[80vh] flex items-center justify-center text-center px-6 overflow-hidden">
     <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover z-0 opacity-40">
        <source src={(props.data as any).videoUrl || "https://assets.mixkit.co/videos/preview/mixkit-software-developer-working-on-code-monitor-close-up-1728-large.mp4"} type="video/mp4" />
     </video>
     <div className="absolute inset-0 bg-black/20 z-[1]" />
     <div className="relative z-10 max-w-4xl mx-auto"><Content {...props} align="center" lightMode={true} /></div>
  </div>
);

export const HeroForm: React.FC<LayoutProps> = (props) => (
  <div className="container mx-auto px-6 py-20 flex flex-col md:flex-row items-center gap-12">
    <div className="flex-1"><Content {...props} /></div>
    <div className="flex-1 w-full max-w-md bg-white p-10 rounded-3xl shadow-2xl border border-gray-100">
        <h3 className="text-2xl font-bold mb-6">Get Started</h3>
        <div className="space-y-4">
            <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Email Address</label>
                <input type="email" placeholder="Enter your email" className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" />
            </div>
            <button className="w-full py-4 rounded-xl font-bold text-white shadow-lg shadow-blue-500/30 transition-transform active:scale-95" style={{ backgroundColor: props.primaryColor }}>Sign Up Now</button>
            <p className="text-[10px] text-center mt-4 text-gray-400">Join 5,000+ users building better sites.</p>
        </div>
    </div>
  </div>
);

// Other layouts can be further refined here
export const HeroChat: React.FC<LayoutProps> = (props) => <HeroSplitRight {...props} />;
export const HeroCode: React.FC<LayoutProps> = (props) => <HeroSplitRight {...props} />;
export const HeroVideoModal: React.FC<LayoutProps> = (props) => <HeroCentered {...props} />;
export const HeroBrowser: React.FC<LayoutProps> = (props) => <HeroSaaS {...props} />;
export const HeroComparison: React.FC<LayoutProps> = (props) => <HeroSplitRight {...props} />;
export const HeroTimer: React.FC<LayoutProps> = (props) => <HeroCentered {...props} />;
export const HeroSearch: React.FC<LayoutProps> = (props) => <HeroCentered {...props} />;
export const HeroTabs: React.FC<LayoutProps> = (props) => <HeroSplitRight {...props} />;
