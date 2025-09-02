'use client';

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Play, Image, Map, Layers3, AlertCircle } from 'lucide-react';
import type { Media } from '@/lib/types/models';

interface MediaViewerProps {
  media: Media;
  workTitle: string;
  className?: string;
}

type MediaTab = '3d' | 'images' | 'videos' | 'floorplan' | 'pointcloud';

interface TabConfig {
  id: MediaTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  available: boolean;
}

export function MediaViewer({ media, workTitle, className }: MediaViewerProps) {
  const [activeTab, setActiveTab] = useState<MediaTab>('3d');
  const [imageIndex, setImageIndex] = useState(0);
  const [videoIndex, setVideoIndex] = useState(0);
  const [floorplanIndex, setFloorplanIndex] = useState(0);
  const [pointcloudIndex, setPointcloudIndex] = useState(0);

  const tabs: TabConfig[] = [
    {
      id: '3d',
      label: '3D Tour',
      icon: Layers3,
      available: !!media.tour3D,
    },
    {
      id: 'images',
      label: 'Images',
      icon: Image,
      available: media.images.length > 0,
    },
    {
      id: 'videos',
      label: 'Videos',
      icon: Play,
      available: media.videos.length > 0,
    },
    {
      id: 'floorplan',
      label: 'Floor Plans',
      icon: Map,
      available: media.floorplan.length > 0,
    },
    {
      id: 'pointcloud',
      label: 'Point Cloud',
      icon: Layers3,
      available: media.pointCloudPreview.length > 0,
    },
  ];

  const availableTabs = tabs.filter(tab => tab.available);

  // Set first available tab as active if current tab is not available
  React.useEffect(() => {
    const currentTab = tabs.find(tab => tab.id === activeTab);
    if (!currentTab?.available && availableTabs.length > 0) {
      setActiveTab(availableTabs[0].id);
    }
  }, [activeTab, availableTabs]);

  const renderMediaContent = () => {
    switch (activeTab) {
      case '3d':
        return (
          <div className="aspect-video bg-black rounded-lg overflow-hidden">
            {media.tour3D ? (
              <iframe
                src={media.tour3D}
                className="w-full h-full"
                allowFullScreen
                title={`3D Tour - ${workTitle}`}
                loading="lazy"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-white">
                <div className="text-center">
                  <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>3D tour not available</p>
                </div>
              </div>
            )}
          </div>
        );

      case 'images':
        return (
          <div className="space-y-4">
            <div className="aspect-video bg-muted rounded-lg overflow-hidden">
              {media.images[imageIndex] ? (
                <img
                  src={media.images[imageIndex]}
                  alt={`${workTitle} - Image ${imageIndex + 1}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center text-muted-foreground">
                    <Image className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No images available</p>
                  </div>
                </div>
              )}
            </div>
            
            {media.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {media.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setImageIndex(index)}
                    className={cn(
                      "flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors",
                      index === imageIndex 
                        ? "border-primary" 
                        : "border-transparent hover:border-muted-foreground"
                    )}
                  >
                    <img
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        );

      case 'videos':
        return (
          <div className="space-y-4">
            <div className="aspect-video bg-black rounded-lg overflow-hidden">
              {media.videos[videoIndex] ? (
                <video
                  src={media.videos[videoIndex]}
                  controls
                  className="w-full h-full"
                  poster={media.cover}
                >
                  Your browser does not support the video tag.
                </video>
              ) : (
                <div className="flex items-center justify-center h-full text-white">
                  <div className="text-center">
                    <Play className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No videos available</p>
                  </div>
                </div>
              )}
            </div>
            
            {media.videos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {media.videos.map((video, index) => (
                  <button
                    key={index}
                    onClick={() => setVideoIndex(index)}
                    className={cn(
                      "flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors bg-black",
                      index === videoIndex 
                        ? "border-primary" 
                        : "border-transparent hover:border-muted-foreground"
                    )}
                  >
                    <div className="w-full h-full flex items-center justify-center">
                      <Play className="w-6 h-6 text-white" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        );

      case 'floorplan':
        return (
          <div className="space-y-4">
            <div className="aspect-video bg-muted rounded-lg overflow-hidden">
              {media.floorplan[floorplanIndex] ? (
                <img
                  src={media.floorplan[floorplanIndex]}
                  alt={`${workTitle} - Floor Plan ${floorplanIndex + 1}`}
                  className="w-full h-full object-contain"
                  loading="lazy"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center text-muted-foreground">
                    <Map className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No floor plans available</p>
                  </div>
                </div>
              )}
            </div>
            
            {media.floorplan.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {media.floorplan.map((floorplan, index) => (
                  <button
                    key={index}
                    onClick={() => setFloorplanIndex(index)}
                    className={cn(
                      "flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors",
                      index === floorplanIndex 
                        ? "border-primary" 
                        : "border-transparent hover:border-muted-foreground"
                    )}
                  >
                    <img
                      src={floorplan}
                      alt={`Floor plan thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        );

      case 'pointcloud':
        return (
          <div className="space-y-4">
            <div className="aspect-video bg-black rounded-lg overflow-hidden">
              {media.pointCloudPreview[pointcloudIndex] ? (
                <img
                  src={media.pointCloudPreview[pointcloudIndex]}
                  alt={`${workTitle} - Point Cloud ${pointcloudIndex + 1}`}
                  className="w-full h-full object-contain"
                  loading="lazy"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-white">
                  <div className="text-center">
                    <Layers3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No point cloud preview available</p>
                  </div>
                </div>
              )}
            </div>
            
            {media.pointCloudPreview.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {media.pointCloudPreview.map((preview, index) => (
                  <button
                    key={index}
                    onClick={() => setPointcloudIndex(index)}
                    className={cn(
                      "flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors",
                      index === pointcloudIndex 
                        ? "border-primary" 
                        : "border-transparent hover:border-muted-foreground"
                    )}
                  >
                    <img
                      src={preview}
                      alt={`Point cloud thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  if (availableTabs.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No media available for this work</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardContent className="p-6">
        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 mb-6 border-b">
          {availableTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab(tab.id)}
                className="mb-2"
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.label}
              </Button>
            );
          })}
        </div>

        {/* Media Content */}
        {renderMediaContent()}
      </CardContent>
    </Card>
  );
}