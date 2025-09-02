/**
 * Admin Recent Activity Component
 * Requirement 7.2: Recent activity feed for admin dashboard
 */

'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabaseServices } from '@/lib/api/services/supabase';
import { Lead } from '@/lib/types/models';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare, User, FileText } from 'lucide-react';

interface ActivityItem {
  id: string;
  type: 'lead' | 'author' | 'work';
  title: string;
  description: string;
  timestamp: string;
  status?: string;
}

export function AdminRecentActivity() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentActivity = async () => {
      try {
        // Fetch recent leads
        const leadsData = await supabaseServices.leads.getLeads(1, 10);

        // Fetch recent authors
        const authorsData = await supabaseServices.authors.getAuthors(1, 5);

        // Convert to activity items
        const leadActivities: ActivityItem[] = (leadsData.success ? leadsData.data : []).map((lead: Lead) => ({
          id: lead.id,
          type: 'lead',
          title: `New ${lead.type} lead`,
          description: `From ${lead.form.name} (${lead.form.company})`,
          timestamp: lead.createdAt,
          status: lead.status,
        }));

        const authorActivities: ActivityItem[] = (authorsData.success ? authorsData.data : []).map((author) => ({
          id: author.id,
          type: 'author',
          title: 'New author registered',
          description: author.name,
          timestamp: author.createdAt,
        }));

        // Combine and sort by timestamp
        const allActivities = [...leadActivities, ...authorActivities]
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
          .slice(0, 10);

        setActivities(allActivities);
      } catch (error) {
        console.error('Failed to fetch recent activity:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentActivity();
  }, []);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'lead':
        return MessageSquare;
      case 'author':
        return User;
      case 'work':
        return FileText;
      default:
        return MessageSquare;
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-yellow-100 text-yellow-800';
      case 'assigned':
        return 'bg-blue-100 text-blue-800';
      case 'contacted':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-start space-x-3">
                <div className="h-8 w-8 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-3 bg-gray-200 rounded animate-pulse w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No recent activity
            </p>
          ) : (
            activities.map((activity) => {
              const Icon = getActivityIcon(activity.type);
              return (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center">
                      <Icon className="h-4 w-4 text-gray-600" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.title}
                      </p>
                      {activity.status && (
                        <Badge className={getStatusColor(activity.status)}>
                          {activity.status}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">{activity.description}</p>
                    <p className="text-xs text-gray-400">
                      {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}