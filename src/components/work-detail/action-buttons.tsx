'use client';

import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ContactForm } from '@/components/forms/contact-form';
import { cn } from '@/lib/utils';
import { Heart, Bookmark, Share2, MessageCircle, Mail, Copy, Check } from 'lucide-react';
import { useWorkInteractions, useShare } from '@/lib/api/hooks/interactions';
import type { VRWork, Author } from '@/lib/types/models';

interface ActionButtonsProps {
  work: VRWork;
  author?: Author;
  className?: string;
}

export function ActionButtons({ work, author, className }: ActionButtonsProps) {
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  // Use interaction hooks
  const {
    interactionState,
    isLoading,
    toggleLike,
    toggleFavorite,
    isLiking,
    isFavoriting,
  } = useWorkInteractions(work.id);

  const { shareWork } = useShare();

  // Handle share actions
  const handleShare = useCallback((platform: string) => {
    shareWork(work.id, work.title, platform);
  }, [shareWork, work.id, work.title]);

  // Handle copy link
  const handleCopyLink = useCallback(async () => {
    try {
      const url = typeof window !== 'undefined' ? window.location.href : '';
      await navigator.clipboard.writeText(url);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
      
      shareWork(work.id, work.title, 'copy');
    } catch (error) {
      console.error('Failed to copy link:', error);
    }
  }, [shareWork, work.id, work.title]);

  // Handle contact form submission
  const handleContactSubmit = useCallback(() => {
    setIsContactOpen(false);
    
    // Track analytics
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'contact_form_open', {
        event_category: 'conversion',
        work_id: work.id,
        author_id: author?.id,
        source: 'work_detail',
      });
    }
  }, [work.id, author?.id]);

  // Show loading state if interaction data is not loaded yet
  if (isLoading || !interactionState) {
    return (
      <div className={cn("flex flex-wrap gap-3", className)}>
        {/* Loading skeleton */}
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-9 w-20 bg-muted rounded animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {/* Like Button */}
      <Button
        variant={interactionState.isLiked ? "default" : "outline"}
        size="sm"
        onClick={() => toggleLike()}
        disabled={isLiking}
        className="flex items-center gap-2"
      >
        <Heart 
          className={cn(
            "w-4 h-4",
            interactionState.isLiked && "fill-current"
          )} 
        />
        <span>{interactionState.likeCount}</span>
      </Button>

      {/* Favorite Button */}
      <Button
        variant={interactionState.isFavorited ? "default" : "outline"}
        size="sm"
        onClick={() => toggleFavorite()}
        disabled={isFavoriting}
        className="flex items-center gap-2"
      >
        <Bookmark 
          className={cn(
            "w-4 h-4",
            interactionState.isFavorited && "fill-current"
          )} 
        />
        <span>{interactionState.favoriteCount}</span>
      </Button>

      {/* Share Button */}
      <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share this work</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={() => handleShare('twitter')}
                className="justify-start"
              >
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
                Twitter
              </Button>
              <Button
                variant="outline"
                onClick={() => handleShare('facebook')}
                className="justify-start"
              >
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                Facebook
              </Button>
              <Button
                variant="outline"
                onClick={() => handleShare('linkedin')}
                className="justify-start"
              >
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
                LinkedIn
              </Button>
              <Button
                variant="outline"
                onClick={() => handleShare('whatsapp')}
                className="justify-start"
              >
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                </svg>
                WhatsApp
              </Button>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="flex-1 p-2 bg-muted rounded text-sm font-mono text-muted-foreground">
                {typeof window !== 'undefined' ? window.location.href : ''}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyLink}
                className="flex-shrink-0"
              >
                {copySuccess ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Contact Button */}
      {author?.contactEnabled && (
        <Dialog open={isContactOpen} onOpenChange={setIsContactOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Mail className="w-4 h-4 mr-2" />
              Contact Creator
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Contact {author.name}</DialogTitle>
            </DialogHeader>
            <ContactForm
              type="directed"
              workId={work.id}
              authorId={author.id}
              onSuccess={handleContactSubmit}
              className="mt-4"
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Comments Button - This will scroll to comments section */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          const commentsSection = document.getElementById('comments-section');
          if (commentsSection) {
            commentsSection.scrollIntoView({ behavior: 'smooth' });
          }
        }}
      >
        <MessageCircle className="w-4 h-4 mr-2" />
        Comments
      </Button>
    </div>
  );
}