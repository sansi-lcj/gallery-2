/**
 * Admin Lead Detail Component
 * Requirement 7.4: Detailed lead view with status management and follow-up actions
 */

'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Lead } from '@/lib/types/models';
import { formatDistanceToNow } from 'date-fns';
import { 
  User, 
  Building, 
  Mail, 
  MapPin, 
  DollarSign, 
  MessageSquare,
  Calendar,
  ExternalLink,
  Phone
} from 'lucide-react';

interface AdminLeadDetailProps {
  lead: Lead;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange: (leadId: string, status: string) => void;
}

export function AdminLeadDetail({ lead, isOpen, onClose, onStatusChange }: AdminLeadDetailProps) {
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');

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

  const handleStatusChange = (newStatus: string) => {
    onStatusChange(lead.id, newStatus);
  };

  const handleSaveNotes = () => {
    // In real implementation, this would save notes to the database
    console.log('Saving notes:', notes);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-3">
            <span>Lead Details</span>
            <Badge className={getTypeColor(lead.type)}>
              {lead.type}
            </Badge>
            <Badge className={getStatusColor(lead.status)}>
              {lead.status}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contact Information</h3>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">{lead.form.name}</p>
                  <p className="text-sm text-gray-500">Contact Person</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">{lead.form.email}</p>
                  <p className="text-sm text-gray-500">Email Address</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Building className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">{lead.form.company}</p>
                  <p className="text-sm text-gray-500">Company</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">{lead.form.country}, {lead.form.state}</p>
                  <p className="text-sm text-gray-500">Location</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <DollarSign className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">{lead.form.budgetRange}</p>
                  <p className="text-sm text-gray-500">Budget Range</p>
                </div>
              </div>
            </div>
          </div>

          {/* Project Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Project Information</h3>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <MessageSquare className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">{lead.form.category}</p>
                  <p className="text-sm text-gray-500">Project Category</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">
                    {formatDistanceToNow(new Date(lead.createdAt), { addSuffix: true })}
                  </p>
                  <p className="text-sm text-gray-500">Submitted</p>
                </div>
              </div>

              {lead.workId && (
                <div className="flex items-center space-x-3">
                  <ExternalLink className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="font-medium">{lead.workId}</p>
                    <p className="text-sm text-gray-500">Related Work ID</p>
                  </div>
                </div>
              )}

              {lead.authorId && (
                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="font-medium">{lead.authorId}</p>
                    <p className="text-sm text-gray-500">Target Author</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Message */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Message</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-700 whitespace-pre-wrap">{lead.form.message}</p>
          </div>
        </div>

        {/* Status Management */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Status Management</h3>
          
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Update Status
              </label>
              <Select value={lead.status} onValueChange={handleStatusChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="contacted">Contacted</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Follow-up Date
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Internal Notes</h3>
          <Textarea
            placeholder="Add internal notes about this lead..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
          />
          <Button onClick={handleSaveNotes} size="sm">
            Save Notes
          </Button>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Mail className="h-4 w-4 mr-2" />
              Send Email
            </Button>
            <Button variant="outline" size="sm">
              <Phone className="h-4 w-4 mr-2" />
              Schedule Call
            </Button>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}