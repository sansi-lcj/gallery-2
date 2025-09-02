'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { useHeroBanner } from '@/lib/api/hooks/content';

interface HeroBannerItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  ctaText: string;
  ctaLink: string;
  workId?: string;
}

export function HeroBanner() {
  // Temporarily disable API calls to focus on UI functionality
  // const { data: bannerData, isLoading } = useHeroBanner();
  const isLoading = false;
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Mock data for development - replace with actual API data
  const mockBannerData: HeroBannerItem[] = [
    {
      id: '1',
      title: 'Stunning VR Architecture',
      subtitle: 'Explore Modern Spaces',
      description: 'Discover breathtaking architectural visualizations in immersive VR',
      image: '/api/placeholder/1200/600',
      ctaText: 'Explore Now',
      ctaLink: '/works/1',
      workId: '1'
    },
    {
      id: '2',
      title: 'Luxury Real Estate',
      subtitle: 'Premium Properties',
      description: 'Step inside luxury homes and commercial spaces',
      image: '/api/placeholder/1200/600',
      ctaText: 'View Properties',
      ctaLink: '/category/real-estate',
    },
    {
      id: '3',
      title: 'Retail Experiences',
      subtitle: 'Interactive Shopping',
      description: 'Experience the future of retail with immersive 3D spaces',
      image: '/api/placeholder/1200/600',
      ctaText: 'Shop in VR',
      ctaLink: '/category/retail',
    }
  ];

  // Use mock data for now since API might not be ready
  const slides = mockBannerData;

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying || slides.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, slides.length]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
    // Resume auto-play after 10 seconds
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const nextSlide = () => {
    goToSlide((currentSlide + 1) % slides.length);
  };

  const prevSlide = () => {
    goToSlide(currentSlide === 0 ? slides.length - 1 : currentSlide - 1);
  };

  if (isLoading) {
    return (
      <div className="relative h-[60vh] bg-muted animate-pulse rounded-lg">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  if (!slides.length) {
    return null;
  }

  const currentSlideData = slides[currentSlide];

  return (
    <div className="relative h-[60vh] overflow-hidden rounded-lg group">
      {/* Background Image */}
      <div className="absolute inset-0">
        <Image
          src={currentSlideData.image}
          alt={currentSlideData.title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Content */}
      <div className="relative h-full flex items-center">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl text-white">
            <div className="mb-4">
              <span className="inline-block px-3 py-1 bg-primary/80 rounded-full text-sm font-medium mb-4">
                {currentSlideData.subtitle}
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">
              {currentSlideData.title}
            </h1>
            
            <p className="text-lg md:text-xl mb-8 text-white/90 leading-relaxed">
              {currentSlideData.description}
            </p>
            
            <div className="flex gap-4">
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90">
                <Link href={currentSlideData.ctaLink}>
                  <Play className="w-4 h-4 mr-2" />
                  {currentSlideData.ctaText}
                </Link>
              </Button>
              
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-black">
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      {slides.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={prevSlide}
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={nextSlide}
          >
            <ChevronRight className="w-6 h-6" />
          </Button>
        </>
      )}

      {/* Slide Indicators */}
      {slides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentSlide 
                  ? 'bg-white' 
                  : 'bg-white/50 hover:bg-white/75'
              }`}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>
      )}

      {/* Progress Bar */}
      {isAutoPlaying && slides.length > 1 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
          <div 
            className="h-full bg-primary transition-all duration-100 ease-linear"
            style={{
              width: `${((currentSlide + 1) / slides.length) * 100}%`
            }}
          />
        </div>
      )}
    </div>
  );
}