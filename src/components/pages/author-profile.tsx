'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ContactForm } from '@/components/forms/contact-form';
import { WorkCard } from '@/components/cards/work-card';
import { ChevronLeft, ChevronRight, ExternalLink, MapPin, Globe, Twitter, Instagram, Linkedin } from 'lucide-react';
import type { Author, VRWork, Collection } from '@/lib/types/models';

interface AuthorProfileProps {
  author: Author;
  works: VRWork[];
}

type ViewMode = 'collections' | 'newest' | 'popular';

export function AuthorProfile({ author, works }: AuthorProfileProps) {
  const [activeView, setActiveView] = useState<ViewMode>('collections');
  const [isContactFormOpen, setIsContactFormOpen] = useState(false);

  // Group works by collections for collections view
  const worksByCollection = author.collections.reduce((acc, collection) => {
    const collectionWorks = works.filter(work => collection.workIds.includes(work.id));
    if (collectionWorks.length > 0) {
      acc[collection.id] = {
        collection,
        works: collectionWorks,
      };
    }
    return acc;
  }, {} as Record<string, { collection: Collection; works: VRWork[] }>);

  // Sort collections: pinned first, then by sort order
  const sortedCollections = Object.values(worksByCollection).sort((a, b) => {
    if (a.collection.isPinned && !b.collection.isPinned) return -1;
    if (!a.collection.isPinned && b.collection.isPinned) return 1;
    return a.collection.sortOrder - b.collection.sortOrder;
  });

  // Sort works for different views
  const getSortedWorks = (mode: ViewMode): VRWork[] => {
    switch (mode) {
      case 'newest':
        return [...works].sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
      case 'popular':
        return [...works].sort((a, b) => b.metrics.hotScore - a.metrics.hotScore);
      default:
        return works;
    }
  };

  const handleContactClick = () => {
    setIsContactFormOpen(true);
  };

  return (
    <div className="space-y-8">
      {/* Author Header */}
      <header className="flex flex-col md:flex-row gap-6">
        <div className="flex-shrink-0">
          <img 
            src={author.avatar} 
            alt={author.name}
            className="w-32 h-32 rounded-full object-cover border-4 border-background shadow-lg"
          />
        </div>
        
        <div className="flex-1 space-y-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">{author.name}</h1>
            <div className="flex items-center gap-2 text-muted-foreground mb-3">
              <MapPin className="w-4 h-4" />
              <span>{author.location.country}, {author.location.state}</span>
            </div>
            
            {author.badges.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {author.badges.map(badge => (
                  <Badge key={badge} variant="secondary" className="bg-primary/10 text-primary">
                    {badge}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <p className="text-lg leading-relaxed text-muted-foreground">
            {author.bio}
          </p>

          {author.services.length > 0 && (
            <div>
              <h3 className="font-semibold mb-2">Services</h3>
              <div className="flex flex-wrap gap-2">
                {author.services.map(service => (
                  <Badge key={service} variant="outline">
                    {service}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-4">
            {author.contactEnabled && (
              <Button onClick={handleContactClick} size="lg">
                Contact {author.name}
              </Button>
            )}
            
            {author.site && (
              <Button variant="outline" size="lg" asChild>
                <a href={author.site} target="_blank" rel="noopener noreferrer">
                  <Globe className="w-4 h-4 mr-2" />
                  Website
                  <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </Button>
            )}
          </div>

          {/* Social Links */}
          <div className="flex gap-3">
            {author.social.x && (
              <a 
                href={author.social.x}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-muted hover:bg-muted/80 transition-colors"
                aria-label="X (Twitter)"
              >
                <Twitter className="w-4 h-4" />
              </a>
            )}
            {author.social.instagram && (
              <a 
                href={author.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-muted hover:bg-muted/80 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
            )}
            {author.social.linkedin && (
              <a 
                href={author.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-muted hover:bg-muted/80 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Works Section */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">
            Works ({works.length})
          </h2>
          
          {/* View Mode Tabs */}
          <div className="flex bg-muted rounded-lg p-1">
            <button
              onClick={() => setActiveView('collections')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeView === 'collections'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Collections
            </button>
            <button
              onClick={() => setActiveView('newest')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeView === 'newest'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Newest
            </button>
            <button
              onClick={() => setActiveView('popular')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeView === 'popular'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Popular
            </button>
          </div>
        </div>

        {/* Collections View */}
        {activeView === 'collections' && (
          <div className="space-y-8">
            {sortedCollections.length > 0 ? (
              sortedCollections.map(({ collection, works: collectionWorks }) => (
                <CollectionSection
                  key={collection.id}
                  collection={collection}
                  works={collectionWorks}
                />
              ))
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No collections available yet.</p>
              </div>
            )}
          </div>
        )}

        {/* Grid View for Newest/Popular */}
        {(activeView === 'newest' || activeView === 'popular') && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {getSortedWorks(activeView).map(work => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        )}

        {works.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No works available yet.</p>
          </div>
        )}
      </section>

      {/* Contact Form */}
      <ContactForm
        isOpen={isContactFormOpen}
        onClose={() => setIsContactFormOpen(false)}
        type="directed"
        authorId={author.id}
        authorName={author.name}
      />
    </div>
  );
}

interface CollectionSectionProps {
  collection: Collection;
  works: VRWork[];
}

function CollectionSection({ collection, works }: CollectionSectionProps) {
  const [scrollPosition, setScrollPosition] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const scroll = (direction: 'left' | 'right') => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const scrollAmount = 320; // Width of one card plus gap
    const newPosition = direction === 'left' 
      ? Math.max(0, scrollPosition - scrollAmount)
      : scrollPosition + scrollAmount;

    container.scrollTo({
      left: newPosition,
      behavior: 'smooth'
    });
    setScrollPosition(newPosition);
  };

  const canScrollLeft = scrollPosition > 0;
  const canScrollRight = scrollPosition < (works.length - 3) * 320;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold flex items-center gap-2">
            {collection.name}
            {collection.isPinned && (
              <Badge variant="secondary" className="text-xs">
                Pinned
              </Badge>
            )}
          </h3>
          {collection.description && (
            <p className="text-muted-foreground mt-1">{collection.description}</p>
          )}
        </div>
        
        {works.length > 3 && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      <div 
        ref={scrollContainerRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide pb-2"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {works.map(work => (
          <div key={work.id} className="flex-shrink-0 w-80">
            <WorkCard work={work} />
          </div>
        ))}
      </div>
    </div>
  );
}