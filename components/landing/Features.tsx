
import React from 'react';
import { FeaturesConfig, DesignConfig, TypographySettings } from '../../types';
import Reveal from './Reveal';
import { TiltCard } from './Effects';
import * as LucideIcons from 'lucide-react';

interface Props {
  id?: string;
  data: FeaturesConfig;
  theme: string;
  fontHeading: string;
  fontBody: string;
  secondaryColor: string;
  borderRadius: string;
  enableAnimations: boolean;
  design?: DesignConfig;
  onSelect?: () => void;
}

const getTypographyStyle = (settings?: TypographySettings, defaultFont?: string) => ({
    fontFamily: settings?.fontFamily || defaultFont,
    fontWeight: settings?.fontWeight,
    fontSize: settings?.fontSize ? `${settings.fontSize}px` : undefined,
    lineHeight: settings?.lineHeight,
    letterSpacing: settings?.letterSpacing ? `${settings.letterSpacing}em` : undefined,
    textTransform: settings?.textTransform,
    color: settings?.color
});

const Features: React.FC<Props> = ({ 
    id, data, theme, fontHeading, fontBody, secondaryColor, borderRadius, enableAnimations, 
    design = { animation: 'slide-up', animationDuration: 'normal', buttonStyle: 'rounded', cardStyle: 'flat' }, 
    onSelect 
}) => {
  if (!data.show) return null;

  const { 
      itemTitleSize, itemTitleWeight, itemTitleSpacing, itemTitleGap,
      itemDescSize, itemDescWeight, itemDescSpacing 
  } = data;

  const isHighContrast = theme.includes('high-contrast');
  const isHighContrastDark = theme === 'high-contrast-dark';
  const isHighContrastLight = theme === 'high-contrast-light';
  const isDark = theme === 'dark' || isHighContrastDark || theme === 'midnight';

  const cardStyle = data.cardStyle || design.cardStyle || 'flat';

  let defaultBg = '#f9fafb';
  let defaultText = '#111827';
  let cardDefaultBg = 'white';
  let shadowClass = 'shadow-sm';
  
  if (isHighContrastLight) {
    defaultBg = '#ffffff';
    defaultText = '#000000';
    cardDefaultBg = 'transparent';
  } else if (isHighContrastDark) {
    defaultBg = '#000000';
    defaultText = '#ffffff';
    cardDefaultBg = 'transparent';
  } else if (theme === 'midnight') {
    defaultBg = '#0b1121'; 
    defaultText = '#f8fafc';
    cardDefaultBg = '#1e293b'; 
  } else if (theme === 'sepia') {
    defaultBg = '#fdf6e3';
    defaultText = '#433422';
    cardDefaultBg = '#eee8d5';
  } else if (isDark) {
    defaultBg = '#1f2937';
    defaultText = '#ffffff';
    cardDefaultBg = '#374151';
  }

  let glassClass = '';
  let borderClass = '';
  let extraStyle: React.CSSProperties = {};
  
  if (cardStyle === 'glass') {
      cardDefaultBg = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)';
      glassClass = 'backdrop-blur-md border border-white/20';
  } else if (cardStyle === 'border') {
      borderClass = isDark ? 'border border-gray-700' : 'border border-gray-200';
      shadowClass = '';
  } else if (cardStyle === 'flat') {
      shadowClass = 'shadow-md';
  }

  // --- CUSTOM OVERRIDES (Command Pack) ---
  if (data.cardShadow) {
      if (data.cardShadow === 'none') shadowClass = 'shadow-none';
      else if (data.cardShadow === 'sm') shadowClass = 'shadow-sm';
      else if (data.cardShadow === 'md') shadowClass = 'shadow-md';
      else if (data.cardShadow === 'lg') shadowClass = 'shadow-lg';
      else if (data.cardShadow === 'xl') shadowClass = 'shadow-xl';
      else if (data.cardShadow === '2xl') shadowClass = 'shadow-2xl';
  }

  if (data.cardBorderWidth || data.cardBorderColor) {
      // Force border style if user has set width or color
      const width = data.cardBorderWidth ? `${data.cardBorderWidth}px` : '1px';
      const color = data.cardBorderColor || (isDark ? '#374151' : '#e5e7eb');
      extraStyle.border = `${width} solid ${color}`;
      borderClass = ''; // Clear tailwind border classes to avoid conflict
  }

  // UPDATED BACKGROUND LOGIC
  let bgStyle = {};
  if (data.backgroundImage) {
      bgStyle = { backgroundImage: `url(${data.backgroundImage})`, backgroundSize: 'cover', backgroundPosition: 'center' };
  } else if (data.backgroundType === 'linear') {
      bgStyle = { backgroundImage: `linear-gradient(${data.bgDirection || 90}deg, ${data.gradientStart || '#ffffff'}, ${data.gradientEnd || '#000000'})` };
  } else if (data.backgroundType === 'radial' || data.backgroundType === 'gradient') {
      bgStyle = { backgroundImage: `radial-gradient(circle at center, ${data.gradientStart || '#ffffff'}, ${data.gradientEnd || '#000000'})` };
  } else {
      bgStyle = { backgroundColor: data.backgroundColor || defaultBg };
  }

  const textColor = data.textColor || defaultText;
  const parallaxClass = data.enableParallax ? 'bg-fixed' : '';
  const grayscaleClass = data.enableGrayscale ? 'grayscale' : '';
  const sepiaClass = data.enableSepia ? 'sepia' : '';
  const sectionBorderClass = data.enableBorder ? 'border-y-8 border-gray-100/10' : '';
  
  let iconColor = secondaryColor;
  if (isHighContrastLight) iconColor = 'black';
  if (isHighContrastDark) iconColor = 'white';
  if (theme === 'sepia') iconColor = '#b58900';

  const radiusClass = {
    'none': 'rounded-none',
    'sm': 'rounded-sm',
    'md': 'rounded-md',
    'lg': 'rounded-lg',
    'xl': 'rounded-xl',
    '2xl': 'rounded-2xl',
    'full': 'rounded-3xl' 
  }[borderRadius] || 'rounded-xl';

  const hoverEffect = (cardStyle === 'hover-lift' || data.enableHoverEffect) ? 'hover:-translate-y-2 hover:shadow-xl duration-300' : '';
  const animationType = (data.animation || design.animation || 'slide-up') as any;
  const duration = design.animationDuration || 'normal';

  const effectiveFontHeading = data.fontHeading || fontHeading;
  const effectiveFontBody = data.fontBody || fontBody;

  const headingStyle = getTypographyStyle(data.headingTypography, effectiveFontHeading);
  const bodyStyle = getTypographyStyle(data.bodyTypography, effectiveFontBody);

  let headerAlignClass = 'text-center';
  let cardAlignClass = ''; 
  let cardFlexClass = 'items-start';

  if (data.textAlign === 'left') {
      headerAlignClass = 'text-left';
      cardAlignClass = 'text-left';
      cardFlexClass = 'items-start';
  } else if (data.textAlign === 'center') {
      headerAlignClass = 'text-center';
      cardAlignClass = 'text-center';
      cardFlexClass = 'items-center';
  } else if (data.textAlign === 'right') {
      headerAlignClass = 'text-right';
      cardAlignClass = 'text-right';
      cardFlexClass = 'items-end';
  }

  return (
    <section 
      id={id}
      onClick={(e) => { e.stopPropagation(); onSelect?.(); }}
      className={`py-20 px-6 ${parallaxClass} ${grayscaleClass} ${sepiaClass} ${sectionBorderClass} relative cursor-pointer group`}
      style={{ ...bgStyle, color: textColor }}
    >
       <div className="absolute inset-0 border-2 border-transparent group-hover:border-blue-500/20 pointer-events-none transition-colors z-20"></div>

       {data.backgroundImage && (
          <div className={`absolute inset-0 ${isDark ? 'bg-black/70' : 'bg-white/80'}`}></div>
       )}

      <div className="max-w-6xl mx-auto relative z-10">
        <Reveal enabled={enableAnimations} animation={animationType} duration={duration} className={`${headerAlignClass} mb-16`}>
          <h2 
            className={`text-3xl font-bold mb-4`}
            style={headingStyle}
          >
            {data.title}
          </h2>
          <p 
            className={`text-xl opacity-80`}
            style={bodyStyle}
          >
            {data.subtitle}
          </p>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {data.items.map((item, idx) => {
            const textContent = item.description || (item as any).text || (item as any).content || (item as any).bio;
            const IconComponent = item.icon ? (LucideIcons as any)[item.icon] : null;
            // Part 1: Remove Default "Star" Icons
            // Only show icon container if item.icon is truthy
            const showIcon = !!item.icon;
            
            // Resolve Colors
            const resolvedCardBg = item.backgroundColor || data.cardBackgroundColor || cardDefaultBg;
            const resolvedTitleColor = item.textColor || data.itemTitleColor || headingStyle.color;
            const resolvedDescColor = item.textColor || data.itemDescColor || bodyStyle.color;

            return (
              <Reveal key={idx} enabled={enableAnimations} animation={animationType} duration={duration} delay={idx * 100} className="h-full">
                <TiltCard enabled={cardStyle === 'tilt'} className="h-full">
                    <div 
                      className={`p-8 h-full flex flex-col ${cardAlignClass} ${cardFlexClass} transition-all ${radiusClass} ${borderClass} ${shadowClass} ${hoverEffect} ${glassClass}`}
                      style={{ 
                          backgroundColor: resolvedCardBg, 
                          ...extraStyle 
                      }}
                    >
                      {showIcon && (
                          <div className="text-4xl mb-4" style={{ color: item.textColor || iconColor }}>
                              {IconComponent ? <IconComponent size={40} /> : item.icon}
                          </div>
                      )}
                      <h3 
                        className={`text-xl font-bold mb-2`}
                        style={{ 
                            ...headingStyle, 
                            fontSize: item.titleFontSize ? `${item.titleFontSize}px` : (itemTitleSize ? `${itemTitleSize}px` : (data.headingTypography?.fontSize ? `${parseInt(data.headingTypography.fontSize) * 0.6}px` : undefined)),
                            fontWeight: item.titleFontWeight || itemTitleWeight || headingStyle.fontWeight,
                            letterSpacing: item.titleLetterSpacing ? `${item.titleLetterSpacing}px` : (itemTitleSpacing ? `${itemTitleSpacing}px` : headingStyle.letterSpacing),
                            color: resolvedTitleColor,
                            marginBottom: itemTitleGap ? `${itemTitleGap}px` : undefined
                        }} 
                      >
                        {item.title}
                      </h3>
                      {textContent && (
                        <p 
                          className="opacity-80"
                          style={{ 
                              ...bodyStyle, 
                              fontSize: item.descFontSize ? `${item.descFontSize}px` : (itemDescSize ? `${itemDescSize}px` : (data.bodyTypography?.fontSize ? `${parseInt(data.bodyTypography.fontSize) * 0.9}px` : undefined)),
                              fontWeight: item.descFontWeight || itemDescWeight || bodyStyle.fontWeight,
                              letterSpacing: itemDescSpacing ? `${itemDescSpacing}px` : undefined,
                              color: resolvedDescColor
                          }}
                        >
                          {textContent}
                        </p>
                      )}
                    </div>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
