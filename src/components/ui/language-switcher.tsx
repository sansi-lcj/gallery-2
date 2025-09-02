/**
 * Language Switcher Component
 * Multi-language support with locale switching
 * Requirements: 8.1, 8.4 - International markets and website integration
 */

'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Check, Globe, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { locales, localeNames, type Locale } from '@/lib/i18n/config';
import { useFocusTrap, getAriaLabel } from '@/lib/utils/accessibility';

interface LanguageSwitcherProps {
  className?: string;
  variant?: 'default' | 'ghost' | 'outline';
  size?: 'sm' | 'default' | 'lg';
}

export function LanguageSwitcher({ 
  className, 
  variant = 'ghost',
  size = 'default'
}: LanguageSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const currentLocale = useLocale() as Locale;
  const t = useTranslations('navigation');
  
  const focusTrapRef = useFocusTrap(isOpen);

  const handleLocaleChange = (newLocale: Locale) => {
    // Remove current locale from pathname if it exists
    const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}(-[A-Z]{2})?/, '') || '/';
    
    // Add new locale prefix if it's not the default
    const newPath = newLocale === 'en' 
      ? pathWithoutLocale 
      : `/${newLocale}${pathWithoutLocale}`;
    
    router.push(newPath);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent, locale: Locale) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleLocaleChange(locale);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={variant}
          size={size}
          className={cn(
            "gap-2 font-normal",
            className
          )}
          aria-label={getAriaLabel(t('language'), localeNames[currentLocale])}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
        >
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline">
            {localeNames[currentLocale]}
          </span>
          <ChevronDown className="h-3 w-3 opacity-50" />
        </Button>
      </PopoverTrigger>
      
      <PopoverContent 
        className="w-48 p-1" 
        align="end"
        ref={focusTrapRef}
        role="listbox"
        aria-label={t('language')}
        onEscapeKeyDown={() => setIsOpen(false)}
      >
        <div className="space-y-1">
          {locales.map((locale) => (
            <button
              key={locale}
              onClick={() => handleLocaleChange(locale)}
              onKeyDown={(e) => handleKeyDown(e, locale)}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-colors",
                "hover:bg-accent hover:text-accent-foreground",
                "focus:bg-accent focus:text-accent-foreground focus:outline-none",
                currentLocale === locale && "bg-accent text-accent-foreground"
              )}
              role="option"
              aria-selected={currentLocale === locale}
              tabIndex={0}
            >
              <span>{localeNames[locale]}</span>
              {currentLocale === locale && (
                <Check className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}