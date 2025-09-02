/**
 * Skip Navigation Component
 * Accessibility feature for keyboard navigation
 * Requirements: 8.3 - Accessibility features (keyboard navigation)
 */

'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SkipNavigationProps {
  className?: string;
}

export function SkipNavigation({ className }: SkipNavigationProps) {
  const t = useTranslations('accessibility');

  const handleSkipToContent = () => {
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.focus();
      mainContent.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <Button
      onClick={handleSkipToContent}
      className={cn(
        // Visually hidden by default, visible on focus
        "absolute top-4 left-4 z-50",
        "translate-y-[-100%] focus:translate-y-0",
        "transition-transform duration-200",
        "bg-primary text-primary-foreground",
        "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        className
      )}
      tabIndex={0}
    >
      {t('skipToContent')}
    </Button>
  );
}