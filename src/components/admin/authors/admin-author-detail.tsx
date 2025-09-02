/**
 * Admin Author Detail Component
 * Requirement 7.5: Detailed author view with verification and profile moderation
 */

'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Author } from '@/lib/types/models';
import { formatDistanceToNow } from 'date-fns';
import { 
  CheckCircle, 
  XCircle, 
  MapPin, 
  Globe, 
  Mail,
  ExternalLink,
  Shield,
  AlertTriangle,
  MessageSquare
} from 'lucide-react';

interface AdminAuthorDetailProps {
  author: Author;
  isOpen: boolean;
  onClose: () => void;
  onVerificationToggle: (authorId: string, verified: boolean) => void;
}

export function AdminAuthorDetail({ 
  author, 
  isOpen, 
  onClose, 
  onVerificationToggle 
}: AdminAuthorDetailProps) {
  const [moderationNotes, setModerationNotes] = useState('');

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleVerificationToggle = () => {
    onVerificationToggle(author.id, !author.verified);
  };

  const handleSaveModerationNotes = () => {
    // In real implementation, this would save moderation notes to the database
    console.log('Saving moderation notes:', moderationNotes);
  };

  const getSocialIcon = (platform: string) => {
    // Return appropriate social media icons based on platform
    return ExternalLink;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-3">
            <span>Author Profile</span>
            {author.verified ? (
              <Badge className="bg-green-100 text-green-800">
                <CheckCircle className="h-3 w-3 mr-1" />
                Verified
              </Badge>
            ) : (
              <Badge className="bg-gray-100 text-gray-800">
                <XCircle className="h-3 w-3 mr-1" />
                Unverified
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Author Profile */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <div className="flex items-start space-x-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={author.avatar} alt={author.name} />
                <AvatarFallback className="text-lg">{getInitials(author.name)}</AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900">{author.name}</h2>
                
                <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    {author.location.country}, {author.location.state}
                  </div>
                  
                  <div>
                    Joined {formatDistanceToNow(new Date(author.createdAt), { addSuffix: true })}
                  </div>
                </div>

                {author.site && (
                  <div className="flex items-center mt-2">
                    <Globe className="h-4 w-4 mr-2 text-gray-400" />
                    <a 
                      href={author.site} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {author.site}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Bio */}
            <div>
              <h3 className="text-lg font-semibold mb-2">Biography</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{author.bio}</p>
            </div>

            {/* Services */}
            {author.services.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Services</h3>
                <div className="flex flex-wrap gap-2">
                  {author.services.map((service, index) => (
                    <Badge key={index} variant="outline">
                      {service}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Badges */}
            {author.badges.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Badges</h3>
                <div className="flex flex-wrap gap-2">
                  {author.badges.map((badge, index) => (
                    <Badge key={index} className="bg-blue-100 text-blue-800">
                      <Shield className="h-3 w-3 mr-1" />
                      {badge}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Social Media */}
            {Object.keys(author.social).length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Social Media</h3>
                <div className="space-y-2">
                  {Object.entries(author.social).map(([platform, url]) => {
                    if (!url) return null;
                    const Icon = getSocialIcon(platform);
                    return (
                      <div key={platform} className="flex items-center space-x-2">
                        <Icon className="h-4 w-4 text-gray-400" />
                        <span className="capitalize font-medium">{platform}:</span>
                        <a 
                          href={url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {url}
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Collections */}
            <div>
              <h3 className="text-lg font-semibold mb-2">Collections</h3>
              {author.collections.length > 0 ? (
                <div className="space-y-2">
                  {author.collections.map((collection) => (
                    <div key={collection.id} className="border rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{collection.name}</h4>
                        {collection.isPinned && (
                          <Badge variant="secondary" className="text-xs">
                            Pinned
                          </Badge>
                        )}
                      </div>
                      {collection.description && (
                        <p className="text-sm text-gray-600 mt-1">{collection.description}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        {collection.workIds.length} work{collection.workIds.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No collections created yet.</p>
              )}
            </div>
          </div>

          {/* Admin Actions */}
          <div className="space-y-6">
            {/* Verification Status */}
            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-3">Verification Status</h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Current Status:</span>
                  {author.verified ? (
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Verified
                    </Badge>
                  ) : (
                    <Badge className="bg-gray-100 text-gray-800">
                      <XCircle className="h-3 w-3 mr-1" />
                      Unverified
                    </Badge>
                  )}
                </div>

                <Button
                  onClick={handleVerificationToggle}
                  variant={author.verified ? "destructive" : "default"}
                  className="w-full"
                >
                  {author.verified ? (
                    <>
                      <XCircle className="h-4 w-4 mr-2" />
                      Remove Verification
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Verify Author
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Contact Settings */}
            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-3">Contact Settings</h3>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Contact Forms:</span>
                  <Badge className={author.contactEnabled ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                    {author.contactEnabled ? "Enabled" : "Disabled"}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-3">Quick Actions</h3>
              
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full">
                  <Mail className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
                
                <Button variant="outline" size="sm" className="w-full">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Public Profile
                </Button>
                
                <Button variant="outline" size="sm" className="w-full text-red-600 hover:text-red-700">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Flag for Review
                </Button>
              </div>
            </div>

            {/* Moderation Notes */}
            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-3">Moderation Notes</h3>
              
              <Textarea
                placeholder="Add internal notes about this author..."
                value={moderationNotes}
                onChange={(e) => setModerationNotes(e.target.value)}
                rows={4}
                className="mb-3"
              />
              
              <Button onClick={handleSaveModerationNotes} size="sm" className="w-full">
                Save Notes
              </Button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}