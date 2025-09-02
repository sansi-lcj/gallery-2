/**
 * Admin Metrics Cards Component
 * Requirement 7.2: Overview metrics display
 */

'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Users, MessageSquare, TrendingUp } from 'lucide-react';
import { supabaseServices } from '@/lib/api/services/supabase';

interface MetricsData {
  totalWorks: number;
  totalAuthors: number;
  totalLeads: number;
  pendingLeads: number;
  loading: boolean;
}

export function AdminMetricsCards() {
  const [metrics, setMetrics] = useState<MetricsData>({
    totalWorks: 0,
    totalAuthors: 0,
    totalLeads: 0,
    pendingLeads: 0,
    loading: true,
  });

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const [authorsData, leadsData] = await Promise.all([
          supabaseServices.authors.getAuthors(1, 1),
          supabaseServices.leads.getLeads(1, 1),
        ]);

        // Get pending leads count
        const pendingLeadsData = await supabaseServices.leads.getLeads(1, 1, { status: 'submitted' });

        setMetrics({
          totalWorks: 0, // This would come from external API
          totalAuthors: authorsData.success ? authorsData.pagination?.total || 0 : 0,
          totalLeads: leadsData.success ? leadsData.pagination?.total || 0 : 0,
          pendingLeads: pendingLeadsData.success ? pendingLeadsData.pagination?.total || 0 : 0,
          loading: false,
        });
      } catch (error) {
        console.error('Failed to fetch metrics:', error);
        setMetrics(prev => ({ ...prev, loading: false }));
      }
    };

    fetchMetrics();
  }, []);

  const cards = [
    {
      title: 'Total Works',
      value: metrics.totalWorks,
      icon: FileText,
      description: 'Published VR works',
      color: 'text-blue-600',
    },
    {
      title: 'Authors',
      value: metrics.totalAuthors,
      icon: Users,
      description: 'Registered creators',
      color: 'text-green-600',
    },
    {
      title: 'Total Leads',
      value: metrics.totalLeads,
      icon: MessageSquare,
      description: 'Contact submissions',
      color: 'text-purple-600',
    },
    {
      title: 'Pending Leads',
      value: metrics.pendingLeads,
      icon: TrendingUp,
      description: 'Awaiting assignment',
      color: 'text-orange-600',
    },
  ];

  if (metrics.loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
              </CardTitle>
              <div className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded animate-pulse mb-1"></div>
              <div className="h-3 bg-gray-200 rounded animate-pulse w-2/3"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className={`h-4 w-4 ${card.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}