/**
 * Admin Leads Management Component
 * Requirement 7.4: Leads management system with status tracking, assignment, and follow-up
 */

'use client';

import { useState } from 'react';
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
import { useLeads, useUpdateLead } from '@/lib/api/hooks/supabase';
import { useTriggerWeChatNotification } from '@/lib/api/hooks/wechat-work';
import { Lead } from '@/lib/types/models';
import { formatDistanceToNow } from 'date-fns';
import {
  Search,
  Eye,
  Download,
  ExternalLink,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
// import { AdminLeadDetail } from './admin-lead-detail';

export function AdminLeadsManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const { data: leadsData, isLoading } = useLeads(
    1,
    50,
    statusFilter === 'all' ? undefined : { status: statusFilter as any }
  );

  const updateLeadMutation = useUpdateLead();
  const triggerWeChatNotification = useTriggerWeChatNotification();

  const leads = leadsData?.leads || [];

  const filteredLeads = leads.filter(lead => {
    const matchesSearch =
      lead.form.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.form.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.form.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || lead.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handleStatusChange = async (leadId: string, newStatus: string) => {
    try {
      await updateLeadMutation.mutateAsync({
        id: leadId,
        status: newStatus as any,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Failed to update lead status:', error);
    }
  };

  const handleViewLead = (lead: Lead) => {
    setSelectedLead(lead);
    setShowDetail(true);
  };

  const handleTriggerWeChatNotification = async (leadId: string) => {
    try {
      await triggerWeChatNotification.mutateAsync({ leadId });
      // Refresh the leads data to show updated notification status
      // The mutation should trigger a refetch automatically
    } catch (error) {
      console.error('Failed to trigger WeChat notification:', error);
    }
  };

  const getStatusColor = (status: string) => {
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

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'directed':
        return 'bg-purple-100 text-purple-800';
      case 'global':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading leads...</CardTitle>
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
            <CardTitle>Leads Management</CardTitle>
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
                  placeholder="Search leads by name, email, or company..."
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
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="assigned">Assigned</SelectItem>
                <SelectItem value="contacted">Contacted</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="directed">Directed</SelectItem>
                <SelectItem value="global">Global</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Leads List */}
          <div className="space-y-4">
            {filteredLeads.map((lead) => (
              <div key={lead.id} className="border rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-medium text-gray-900">{lead.form.name}</h3>
                      <Badge className={getTypeColor(lead.type)}>
                        {lead.type}
                      </Badge>
                      <Badge className={getStatusColor(lead.status)}>
                        {lead.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-2">
                      <div>
                        <span className="font-medium">Email:</span> {lead.form.email}
                      </div>
                      <div>
                        <span className="font-medium">Company:</span> {lead.form.company}
                      </div>
                      <div>
                        <span className="font-medium">Category:</span> {lead.form.category}
                      </div>
                      <div>
                        <span className="font-medium">Budget:</span> {lead.form.budgetRange}
                      </div>
                    </div>

                    <p className="text-sm text-gray-700 mb-2 line-clamp-2">
                      {lead.form.message}
                    </p>

                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>
                        Submitted {formatDistanceToNow(new Date(lead.createdAt), { addSuffix: true })}
                      </span>
                      <span>Source: {lead.sourcePage}</span>
                      {lead.workId && (
                        <span className="flex items-center">
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Work ID: {lead.workId}
                        </span>
                      )}
                      <span className="flex items-center">
                        {lead.wechatNotified ? (
                          <span className="flex items-center text-green-600">
                            <MessageSquare className="h-3 w-3 mr-1" />
                            WeChat Notified
                          </span>
                        ) : (
                          <span className="flex items-center text-orange-600">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Not Notified
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <Select
                      value={lead.status}
                      onValueChange={(value) => handleStatusChange(lead.id, value)}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="submitted">Submitted</SelectItem>
                        <SelectItem value="assigned">Assigned</SelectItem>
                        <SelectItem value="contacted">Contacted</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>

                    {!lead.wechatNotified && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleTriggerWeChatNotification(lead.id)}
                        disabled={triggerWeChatNotification.isPending}
                        className="text-orange-600 border-orange-200 hover:bg-orange-50"
                      >
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Notify WeChat
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleViewLead(lead)}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View
                    </Button>
                  </div>
                </div>
              </div>
            ))}

            {filteredLeads.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500">No leads found matching your criteria.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Lead Detail Modal - TODO: Implement AdminLeadDetail component */}
      {showDetail && selectedLead && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
            <h2 className="text-xl font-semibold mb-4">Lead Details</h2>
            <div className="space-y-4">
              <div>
                <strong>Name:</strong> {selectedLead.form.name}
              </div>
              <div>
                <strong>Email:</strong> {selectedLead.form.email}
              </div>
              <div>
                <strong>Message:</strong> {selectedLead.form.message}
              </div>
              <div>
                <strong>WeChat Notified:</strong> {selectedLead.wechatNotified ? 'Yes' : 'No'}
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <Button onClick={() => setShowDetail(false)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}