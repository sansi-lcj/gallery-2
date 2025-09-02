/**
 * Admin Dashboard Overview Component
 * Requirement 7.2: Dashboard overview with charts and trends
 */

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown } from 'lucide-react';

export function AdminDashboardOverview() {
  // Mock data for demonstration - in real implementation, this would come from analytics
  const chartData = {
    leads: {
      current: 45,
      previous: 38,
      trend: 'up',
      percentage: 18.4,
    },
    works: {
      current: 12,
      previous: 8,
      trend: 'up',
      percentage: 50.0,
    },
    authors: {
      current: 23,
      previous: 25,
      trend: 'down',
      percentage: -8.0,
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Overview</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Leads This Month</p>
              <p className="text-2xl font-bold">{chartData.leads.current}</p>
            </div>
            <div className="flex items-center space-x-1">
              {chartData.leads.trend === 'up' ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
              <span className={`text-sm ${
                chartData.leads.trend === 'up' ? 'text-green-500' : 'text-red-500'
              }`}>
                {chartData.leads.percentage > 0 ? '+' : ''}{chartData.leads.percentage}%
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">New Works</p>
              <p className="text-2xl font-bold">{chartData.works.current}</p>
            </div>
            <div className="flex items-center space-x-1">
              {chartData.works.trend === 'up' ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
              <span className={`text-sm ${
                chartData.works.trend === 'up' ? 'text-green-500' : 'text-red-500'
              }`}>
                {chartData.works.percentage > 0 ? '+' : ''}{chartData.works.percentage}%
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">New Authors</p>
              <p className="text-2xl font-bold">{chartData.authors.current}</p>
            </div>
            <div className="flex items-center space-x-1">
              {chartData.authors.trend === 'up' ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
              <span className={`text-sm ${
                chartData.authors.trend === 'up' ? 'text-green-500' : 'text-red-500'
              }`}>
                {chartData.authors.percentage > 0 ? '+' : ''}{chartData.authors.percentage}%
              </span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t">
          <p className="text-xs text-muted-foreground">
            Compared to last month
          </p>
        </div>
      </CardContent>
    </Card>
  );
}