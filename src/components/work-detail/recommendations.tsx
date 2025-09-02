'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { WorkCard } from '@/components/cards/work-card';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Sparkles, MapPin, Tag, User, TrendingUp } from 'lucide-react';
import { useRecommendations } from '@/lib/api/hooks/interactions';
import type { VRWork, Author } from '@/lib/types/models';

interface RecommendationsProps {
  currentWork: VRWork;
  author?: Author;
  className?: string;
}

interface RecommendationSection {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  type: string;
}

export function Recommendations({ currentWork, author, className }: RecommendationsProps) {
  const [sections] = useState<RecommendationSection[]>([
    {
      id: 'editorial',
      title: "Editor's Picks",
      icon: Sparkles,
      type: 'editorial',
    },
    {
      id: 'category',
      title: `More in ${currentWork.categories[0] || 'This Category'}`,
      icon: Tag,
      type: 'category',
    },
    {
      id: 'location',
      title: `More from ${currentWork.location.country}`,
      icon: MapPin,
      type: 'location',
    },
    {
      id: 'author',
      title: author ? `More by ${author.name}` : 'More by this Author',
      icon: User,
      type: 'author',
    },
    {
      id: 'trending',
      title: 'Trending Now',
      icon: TrendingUp,
      type: 'trending',
    },
  ]);

  const [activeSection, setActiveSection] = useState('editorial');
  const [scrollPositions, setScrollPositions] = useState<Record<string, number>>({});

  // Get recommendations for active section
  const activeData = sections.find(section => section.id === activeSection);
  const { 
    data: recommendations = [], 
    isLoading, 
    error 
  } = useRecommendations(
    currentWork.id, 
    activeData?.type, 
    8
  );

  // Filter sections that should be shown (only show author section if author exists)
  const availableSections = sections.filter(section => {
    if (section.id === 'author' && !author) return false;
    return true;
  });

  // Handle horizontal scrolling
  const handleScroll = (sectionId: string, direction: 'left' | 'right') => {
    const container = document.getElementById(`recommendations-${sectionId}`);
    if (!container) return;

    const scrollAmount = 320; // Width of one card plus gap
    const currentScroll = scrollPositions[sectionId] || 0;
    const newScroll = direction === 'left' 
      ? Math.max(0, currentScroll - scrollAmount)
      : currentScroll + scrollAmount;

    container.scrollTo({
      left: newScroll,
      behavior: 'smooth',
    });

    setScrollPositions(prev => ({
      ...prev,
      [sectionId]: newScroll,
    }));
  };

  // Don't render if no recommendations or error
  if (error || (!isLoading && recommendations.length === 0)) {
    return null;
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          Recommended for You
        </CardTitle>
        
        {/* Section Tabs */}
        {availableSections.length > 1 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {availableSections.map((section) => {
              const Icon = section.icon;
              return (
                <Button
                  key={section.id}
                  variant={activeSection === section.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveSection(section.id)}
                  className="flex items-center gap-2"
                >
                  <Icon className="w-4 h-4" />
                  {section.title}
                  {!isLoading && (
                    <span className="ml-1 text-xs opacity-70">
                      ({recommendations.length})
                    </span>
                  )}
                </Button>
              );
            })}
          </div>
        )}
      </CardHeader>

      <CardContent>
        <div className="relative">
          {/* Scroll Controls */}
          {recommendations.length > 3 && (
            <>
              <Button
                variant="outline"
                size="icon"
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-background/80 backdrop-blur-sm"
                onClick={() => handleScroll(activeSection, 'left')}
                disabled={(scrollPositions[activeSection] || 0) <= 0}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              
              <Button
                variant="outline"
                size="icon"
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-background/80 backdrop-blur-sm"
                onClick={() => handleScroll(activeSection, 'right')}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </>
          )}

          {/* Works Grid */}
          <div
            id={`recommendations-${activeSection}`}
            className="flex gap-4 overflow-x-auto scrollbar-hide pb-4"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {isLoading ? (
              // Loading skeletons
              Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="flex-shrink-0 w-80 h-64 bg-muted rounded-lg animate-pulse"
                />
              ))
            ) : (
              recommendations.map((work) => (
                <div key={work.id} className="flex-shrink-0 w-80">
                  <WorkCard
                    work={work}
                    showAuthor={true}
                    className="h-full"
                  />
                </div>
              ))
            )}
          </div>

          {/* Empty State */}
          {!isLoading && recommendations.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No recommendations available at the moment</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}