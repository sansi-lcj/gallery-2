/**
 * Admin Authors Management Component
 * Requirement 7.5: Author management with verification status and profile moderation
 */

'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuthors, useUpdateAuthor } from '@/lib/api/hooks/supabase';
import { Author } from '@/lib/types/models';
import { formatDistanceToNow } from 'date-fns';
import { 
  Search, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Shield,
  MapPin,
  Globe,
  Download,
  MoreHorizontal
} from 'lucide-react';
import { AdminAuthorDetail } from './admin-author-detail';

export function AdminAuthorsManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [verificationFilter, setVerificationFilter] = useState<string>('all');
  const [selectedAuthor, setSelectedAuthor] = useState<Author | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const { data: authorsData, isLoading } = useAuthors(1, 50);

  const updateAuthorMutation = useUpdateAuthor();

  const authors = authorsData?.authors || [];

  const filteredAuthors = authors.filter(author => {
    const matchesSearch = 
      author.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      author.bio.toLowerCase().includes(searchTerm.toLowerCase()) ||
      author.location.country.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesVerification = 
      verificationFilter === 'all' || 
      (verificationFilter === 'verified' && author.verified) ||
      (verificationFilter === 'unverified' && !author.verified);
    
    return matchesSearch && matchesVerification;
  });

  const handleVerificationToggle = async (authorId: string, verified: boolean) => {
    try {
      await updateAuthorMutation.mutateAsync({
        id: authorId,
        verified,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Failed to update author verification:', error);
    }
  };

  const handleViewAuthor = (author: Author) => {
    setSelectedAuthor(author);
    setShowDetail(true);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading authors...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Authors Management</CardTitle>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters and Search */}
          <div className="flex items-center space-x-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search authors by name, bio, or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={verificationFilter} onValueChange={setVerificationFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by verification" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Authors</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="unverified">Unverified</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Authors Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAuthors.map((author) => (
              <Card key={author.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={author.avatar} alt={author.name} />
                        <AvatarFallback>{getInitials(author.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-gray-900">{author.name}</h3>
                        <div className="flex items-center space-x-2 mt-1">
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
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {author.bio}
                  </p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-500">
                      <MapPin className="h-4 w-4 mr-2" />
                      {author.location.country}, {author.location.state}
                    </div>
                    
                    {author.site && (
                      <div className="flex items-center text-sm text-gray-500">
                        <Globe className="h-4 w-4 mr-2" />
                        <a 
                          href={author.site} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="hover:text-blue-600 truncate"
                        >
                          {author.site}
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Badges */}
                  {author.badges.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {author.badges.slice(0, 3).map((badge, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {badge}
                        </Badge>
                      ))}
                      {author.badges.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{author.badges.length - 3} more
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="text-xs text-gray-400 mb-4">
                    Joined {formatDistanceToNow(new Date(author.createdAt), { addSuffix: true })}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleViewAuthor(author)}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>

                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant={author.verified ? "destructive" : "default"}
                        onClick={() => handleVerificationToggle(author.id, !author.verified)}
                      >
                        {author.verified ? (
                          <>
                            <XCircle className="h-4 w-4 mr-1" />
                            Unverify
                          </>
                        ) : (
                          <>
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Verify
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredAuthors.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No authors found matching your criteria.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Author Detail Modal */}
      {showDetail && selectedAuthor && (
        <AdminAuthorDetail
          author={selectedAuthor}
          isOpen={showDetail}
          onClose={() => {
            setShowDetail(false);
            setSelectedAuthor(null);
          }}
          onVerificationToggle={handleVerificationToggle}
        />
      )}
    </>
  );
}