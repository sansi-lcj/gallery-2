/**
 * Admin Works Management Component
 * Requirement 7.3: Works management interface with approval workflow and bulk operations
 */

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Search, 
  Filter, 
  MoreHorizontal, 
  Eye, 
  Check, 
  X, 
  Archive,
  Download
} from 'lucide-react';

// Mock data structure for works (would come from external API)
interface WorkItem {
  id: string;
  title: string;
  author: string;
  category: string;
  status: 'draft' | 'review' | 'published' | 'archived';
  uploadedAt: string;
  views: number;
  likes: number;
}

export function AdminWorksManagement() {
  const [works, setWorks] = useState<WorkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedWorks, setSelectedWorks] = useState<string[]>([]);

  // Mock data - in real implementation, this would fetch from external API
  useEffect(() => {
    const mockWorks: WorkItem[] = [
      {
        id: '1',
        title: 'Modern Apartment Showcase',
        author: 'John Doe',
        category: 'Real Estate',
        status: 'review',
        uploadedAt: '2024-01-15T10:00:00Z',
        views: 245,
        likes: 18,
      },
      {
        id: '2',
        title: 'Luxury Hotel Suite',
        author: 'Jane Smith',
        category: 'Hospitality',
        status: 'published',
        uploadedAt: '2024-01-14T15:30:00Z',
        views: 892,
        likes: 67,
      },
      {
        id: '3',
        title: 'Retail Store Layout',
        author: 'Mike Johnson',
        category: 'Retail',
        status: 'draft',
        uploadedAt: '2024-01-13T09:15:00Z',
        views: 12,
        likes: 2,
      },
    ];

    setTimeout(() => {
      setWorks(mockWorks);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredWorks = works.filter(work => {
    const matchesSearch = work.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         work.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || work.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSelectWork = (workId: string) => {
    setSelectedWorks(prev => 
      prev.includes(workId) 
        ? prev.filter(id => id !== workId)
        : [...prev, workId]
    );
  };

  const handleSelectAll = () => {
    setSelectedWorks(
      selectedWorks.length === filteredWorks.length 
        ? [] 
        : filteredWorks.map(work => work.id)
    );
  };

  const handleBulkAction = (action: string) => {
    console.log(`Bulk action: ${action} on works:`, selectedWorks);
    // Implement bulk actions here
    setSelectedWorks([]);
  };

  const handleWorkAction = (workId: string, action: string) => {
    console.log(`Action: ${action} on work: ${workId}`);
    // Implement individual work actions here
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'review':
        return 'bg-yellow-100 text-yellow-800';
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'archived':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading works...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Works Management</CardTitle>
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
                placeholder="Search works or authors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="review">Review</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Bulk Actions */}
        {selectedWorks.length > 0 && (
          <div className="flex items-center justify-between bg-blue-50 p-4 rounded-lg mb-4">
            <span className="text-sm font-medium">
              {selectedWorks.length} work{selectedWorks.length > 1 ? 's' : ''} selected
            </span>
            <div className="flex items-center space-x-2">
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => handleBulkAction('approve')}
              >
                <Check className="h-4 w-4 mr-2" />
                Approve
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => handleBulkAction('reject')}
              >
                <X className="h-4 w-4 mr-2" />
                Reject
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => handleBulkAction('archive')}
              >
                <Archive className="h-4 w-4 mr-2" />
                Archive
              </Button>
            </div>
          </div>
        )}

        {/* Works Table */}
        <div className="space-y-4">
          {/* Table Header */}
          <div className="flex items-center space-x-4 text-sm font-medium text-gray-500 border-b pb-2">
            <div className="w-8">
              <input
                type="checkbox"
                checked={selectedWorks.length === filteredWorks.length && filteredWorks.length > 0}
                onChange={handleSelectAll}
                className="rounded border-gray-300"
              />
            </div>
            <div className="flex-1">Work</div>
            <div className="w-32">Author</div>
            <div className="w-24">Category</div>
            <div className="w-20">Status</div>
            <div className="w-20">Views</div>
            <div className="w-20">Likes</div>
            <div className="w-16">Actions</div>
          </div>

          {/* Table Rows */}
          {filteredWorks.map((work) => (
            <div key={work.id} className="flex items-center space-x-4 py-3 border-b border-gray-100">
              <div className="w-8">
                <input
                  type="checkbox"
                  checked={selectedWorks.includes(work.id)}
                  onChange={() => handleSelectWork(work.id)}
                  className="rounded border-gray-300"
                />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{work.title}</h3>
                <p className="text-sm text-gray-500">
                  Uploaded {new Date(work.uploadedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="w-32 text-sm text-gray-600">{work.author}</div>
              <div className="w-24 text-sm text-gray-600">{work.category}</div>
              <div className="w-20">
                <Badge className={getStatusColor(work.status)}>
                  {work.status}
                </Badge>
              </div>
              <div className="w-20 text-sm text-gray-600">{work.views}</div>
              <div className="w-20 text-sm text-gray-600">{work.likes}</div>
              <div className="w-16">
                <div className="flex items-center space-x-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleWorkAction(work.id, 'view')}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  {work.status === 'review' && (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleWorkAction(work.id, 'approve')}
                      >
                        <Check className="h-4 w-4 text-green-600" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleWorkAction(work.id, 'reject')}
                      >
                        <X className="h-4 w-4 text-red-600" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}

          {filteredWorks.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No works found matching your criteria.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}