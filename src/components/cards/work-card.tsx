/**
 * Work Card Component
 * Interactive card component for displaying VR works with hover effects and metadata
 * Requirements: 1.4, 1.5, 1.6, 8.1, 8.2, 8.3 - Work discovery, internationalization, and accessibility
 */

'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Heart, Eye, Share2, MapPin, Calendar, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { VRWork } from '@/lib/types/models';
import { useTrackWorkInteraction } from '@/lib/api/hooks/content';
import { formatArea, formatDate, formatNumber } from '@/lib/utils/units';
import { getAriaLabel, announceToScreenReader } from '@/lib/utils/accessibility';
import { ScreenReaderOnly } from '@/components/ui/screen-reader-only';
import { type Locale } from '@/lib/i18n/config';
import { usePrefetchWork, usePrefetchAuthor } from '@/lib/hooks/use-prefetch';

interface WorkCardProps {
  work: VRWork;
  showAuthor?: boolean;
  className?: string;
  priority?: boolean;
}

export function WorkCard({ work, showAuthor = true, className, priority = false }: WorkCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  
  const locale = useLocale() as Locale;
  const t = useTranslations('works');
  const tCommon = useTranslations('common');
  const tAccessibility = useTranslations('accessibility');
  
  const trackInteraction = useTrackWorkInteraction();
  
  // Prefetching hooks for performance optimization
  const workPrefetch = usePrefetchWork(work.id, { 
    delay: 150, 
    threshold: 200,
    enabled: !priority // Don't prefetch priority items as they're likely already cached
  });
  
  const authorPrefetch = usePrefetchAuthor(work.authorId, {
    delay: 300,
    threshold: 400,
    enabled: showAuthor && !!work.authorId
  });

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const newLikedState = !isLiked;
    setIsLiked(newLikedState);
    
    trackInteraction.mutate({ 
      workId: work.id, 
      action: 'like' 
    });
    
    // Announce to screen readers
    announceToScreenReader(
      newLikedState 
        ? `${tCommon('like')} ${work.title}` 
        : `Unliked ${work.title}`
    );
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const newFavoritedState = !isFavorited;
    setIsFavorited(newFavoritedState);
    
    trackInteraction.mutate({ 
      workId: work.id, 
      action: 'favorite' 
    });
    
    // Announce to screen readers
    announceToScreenReader(
      newFavoritedState 
        ? `${tCommon('favorite')} ${work.title}` 
        : `Removed ${work.title} from favorites`
    );
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    trackInteraction.mutate({ 
      workId: work.id, 
      action: 'share' 
    });
    
    // Copy link to clipboard
    const url = `${window.location.origin}/works/${work.seo.slug}`;
    navigator.clipboard.writeText(url);
    
    // Announce to screen readers
    announceToScreenReader(`Link copied to clipboard for ${work.title}`);
  };

  // Use internationalized formatting functions
  const formattedArea = formatArea(work.area, locale);
  const formattedDate = formatDate(work.uploadedAt, locale);
  const formattedViews = formatNumber(work.metrics.views, locale);
  const formattedLikes = formatNumber(work.metrics.likes + (isLiked ? 1 : 0), locale);

  return (
    <Link 
      href={`/works/${work.seo.slug}`} 
      className="block focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-lg"
      aria-label={`${t('viewWork')}: ${work.title}`}
    >
      <Card 
        className={cn(
          "group cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1",
          "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
          className
        )}
        onMouseEnter={(e) => {
          setIsHovered(true);
          workPrefetch.onMouseEnter();
          authorPrefetch.onMouseEnter();
        }}
        onMouseLeave={(e) => {
          setIsHovered(false);
          workPrefetch.onMouseLeave();
          authorPrefetch.onMouseLeave();
        }}
        role="article"
        aria-labelledby={`work-title-${work.id}`}
      >
        {/* Image Container */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={work.media.cover}
            alt={tAccessibility('workThumbnail', { title: work.title })}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            priority={priority}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          
          {/* Overlay with actions - visible on hover */}
          <div className={cn(
            "absolute inset-0 bg-black/40 transition-opacity duration-300 flex items-center justify-center",
            isHovered ? "opacity-100" : "opacity-0"
          )}>
            <div className="flex gap-2" role="toolbar" aria-label={`Actions for ${work.title}`}>
              <Button
                size="sm"
                variant="secondary"
                className="bg-white/90 hover:bg-white text-black focus:ring-2 focus:ring-ring"
                onClick={handleLike}
                aria-label={getAriaLabel(tCommon('like'), work.title, isLiked ? 'active' : 'inactive')}
              >
                <Heart className={cn("h-4 w-4", isLiked && "fill-red-500 text-red-500")} />
                <span className="ml-1">{formattedLikes}</span>
                <ScreenReaderOnly>
                  {isLiked ? 'Liked' : 'Not liked'}
                </ScreenReaderOnly>
              </Button>
              
              <Button
                size="sm"
                variant="secondary"
                className="bg-white/90 hover:bg-white text-black focus:ring-2 focus:ring-ring"
                onClick={handleFavorite}
                aria-label={getAriaLabel(tCommon('favorite'), work.title, isFavorited ? 'active' : 'inactive')}
              >
                <Heart className={cn("h-4 w-4", isFavorited && "fill-yellow-500 text-yellow-500")} />
                <ScreenReaderOnly>
                  {isFavorited ? 'Favorited' : 'Not favorited'}
                </ScreenReaderOnly>
              </Button>
              
              <Button
                size="sm"
                variant="secondary"
                className="bg-white/90 hover:bg-white text-black focus:ring-2 focus:ring-ring"
                onClick={handleShare}
                aria-label={getAriaLabel(tCommon('share'), work.title)}
              >
                <Share2 className="h-4 w-4" />
                <ScreenReaderOnly>{tCommon('share')}</ScreenReaderOnly>
              </Button>
            </div>
          </div>

          {/* Category badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1">
            {work.categories.slice(0, 2).map((category) => (
              <Badge key={category} variant="secondary" className="bg-black/70 text-white text-xs">
                {category}
              </Badge>
            ))}
          </div>

          {/* View count */}
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/70 text-white px-2 py-1 rounded text-xs">
            <Eye className="h-3 w-3" aria-hidden="true" />
            <span>{formattedViews}</span>
            <ScreenReaderOnly>{t('views')}</ScreenReaderOnly>
          </div>
        </div>

        <CardContent className="p-4">
          {/* Title */}
          <h3 
            id={`work-title-${work.id}`}
            className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors overflow-hidden"
          >
            <span className="line-clamp-2">{work.title}</span>
          </h3>

          {/* Summary */}
          <p className="text-sm text-muted-foreground mb-3 overflow-hidden">
            <span className="line-clamp-2">{work.summary}</span>
          </p>

          {/* Metadata */}
          <div className="space-y-2 text-xs text-muted-foreground">
            {/* Location and Area */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                <span>
                  <ScreenReaderOnly>{t('location')}: </ScreenReaderOnly>
                  {work.location.country}, {work.location.state}
                </span>
              </div>
              <span className="font-medium">
                <ScreenReaderOnly>{t('area')}: </ScreenReaderOnly>
                {formattedArea}
              </span>
            </div>

            {/* Upload date and floors */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" aria-hidden="true" />
                <span>
                  <ScreenReaderOnly>{t('uploadedOn')}: </ScreenReaderOnly>
                  {formattedDate}
                </span>
              </div>
              {work.floors > 0 && (
                <span>
                  {work.floors} {work.floors === 1 ? t('floor') : t('floors')}
                </span>
              )}
            </div>

            {/* Author info - shown on hover or if showAuthor is true */}
            {showAuthor && (isHovered || true) && (
              <div className="flex items-center gap-1 pt-1 border-t">
                <User className="h-3 w-3" aria-hidden="true" />
                <span>
                  <ScreenReaderOnly>{t('author')}: </ScreenReaderOnly>
                  Author ID: {work.authorId}
                </span>
              </div>
            )}
          </div>

          {/* Tags */}
          {work.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {work.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
              {work.tags.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{work.tags.length - 3}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}