'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { 
  MessageCircle, 
  Send, 
  Flag, 
  ThumbsUp, 
  ThumbsDown, 
  AlertTriangle
} from 'lucide-react';
import { useComments, useCreateComment, useCommentInteraction } from '@/lib/api/hooks/interactions';
import type { Comment } from '@/lib/api/services/interactions';

interface CommentsProps {
  workId: string;
  className?: string;
}

export function Comments({ workId, className }: CommentsProps) {
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [reportingComment, setReportingComment] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [page, setPage] = useState(1);

  // Mock user state - in a real app, this would come from auth context
  const [currentUser] = useState({
    name: 'Anonymous User',
    avatar: '/placeholder-avatar.jpg',
  });

  // Use hooks for comments
  const { data: commentsData, isLoading, error } = useComments(workId, page, 10);
  const createCommentMutation = useCreateComment(workId);
  const commentInteractionMutation = useCommentInteraction();

  const comments = commentsData?.data || [];
  const pagination = commentsData?.pagination || { page: 1, limit: 10, total: 0, hasMore: false };

  // Submit new comment
  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || createCommentMutation.isPending) return;

    try {
      await createCommentMutation.mutateAsync({ content: newComment });
      setNewComment('');
    } catch (error) {
      console.error('Failed to submit comment:', error);
    }
  };

  // Submit reply
  const handleSubmitReply = async (parentId: string) => {
    if (!replyContent.trim() || createCommentMutation.isPending) return;

    try {
      await createCommentMutation.mutateAsync({ 
        content: replyContent, 
        parentId 
      });
      setReplyContent('');
      setReplyingTo(null);
    } catch (error) {
      console.error('Failed to submit reply:', error);
    }
  };

  // Handle comment interaction (like/dislike)
  const handleCommentInteraction = async (commentId: string, action: 'like' | 'dislike') => {
    try {
      await commentInteractionMutation.mutateAsync({ commentId, action });
    } catch (error) {
      console.error('Failed to interact with comment:', error);
    }
  };

  // Handle report comment
  const handleReportComment = async () => {
    if (!reportingComment || !reportReason.trim()) return;

    try {
      await commentInteractionMutation.mutateAsync({ 
        commentId: reportingComment, 
        action: 'report', 
        reason: reportReason 
      });
      setReportingComment(null);
      setReportReason('');
    } catch (error) {
      console.error('Failed to report comment:', error);
    }
  };

  // Load more comments
  const handleLoadMore = () => {
    if (pagination.hasMore && !isLoading) {
      setPage(prev => prev + 1);
    }
  };

  // Render individual comment
  const renderComment = (comment: Comment, isReply = false) => (
    <div
      key={comment.id}
      className={cn(
        "space-y-3",
        isReply && "ml-8 pl-4 border-l-2 border-muted"
      )}
    >
      <div className="flex items-start gap-3">
        <img
          src={comment.authorAvatar || '/placeholder-avatar.jpg'}
          alt={comment.authorName}
          className="w-8 h-8 rounded-full object-cover flex-shrink-0"
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-sm">{comment.authorName}</span>
            <span className="text-xs text-muted-foreground">
              {new Date(comment.createdAt).toLocaleDateString()}
            </span>
            {comment.isReported && (
              <span className="text-xs text-destructive flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                Reported
              </span>
            )}
          </div>
          
          <p className="text-sm text-foreground mb-2">{comment.content}</p>
          
          <div className="flex items-center gap-4 text-xs">
            <button
              onClick={() => handleCommentInteraction(comment.id, 'like')}
              className={cn(
                "flex items-center gap-1 hover:text-primary transition-colors",
                comment.isLiked && "text-primary"
              )}
              disabled={commentInteractionMutation.isPending}
            >
              <ThumbsUp className="w-3 h-3" />
              {comment.likes}
            </button>
            
            <button
              onClick={() => handleCommentInteraction(comment.id, 'dislike')}
              className={cn(
                "flex items-center gap-1 hover:text-destructive transition-colors",
                comment.isDisliked && "text-destructive"
              )}
              disabled={commentInteractionMutation.isPending}
            >
              <ThumbsDown className="w-3 h-3" />
              {comment.dislikes}
            </button>
            
            {!isReply && (
              <button
                onClick={() => setReplyingTo(comment.id)}
                className="hover:text-primary transition-colors"
              >
                Reply
              </button>
            )}
            
            <Dialog>
              <DialogTrigger asChild>
                <button
                  onClick={() => setReportingComment(comment.id)}
                  className="flex items-center gap-1 hover:text-destructive transition-colors"
                >
                  <Flag className="w-3 h-3" />
                  Report
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Report Comment</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Why are you reporting this comment?
                  </p>
                  <Input
                    placeholder="Reason for reporting..."
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                  />
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setReportingComment(null)}>
                      Cancel
                    </Button>
                    <Button onClick={handleReportComment} disabled={!reportReason.trim()}>
                      Submit Report
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
      
      {/* Reply Form */}
      {replyingTo === comment.id && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmitReply(comment.id);
          }}
          className="ml-11 flex gap-2"
        >
          <Input
            placeholder="Write a reply..."
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            className="flex-1"
          />
          <Button 
            type="submit" 
            size="sm" 
            disabled={!replyContent.trim() || createCommentMutation.isPending}
          >
            <Send className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setReplyingTo(null);
              setReplyContent('');
            }}
          >
            Cancel
          </Button>
        </form>
      )}
      
      {/* Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="space-y-3">
          {comment.replies.map(reply => renderComment(reply, true))}
        </div>
      )}
    </div>
  );

  return (
    <Card id="comments-section" className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5" />
          Comments ({pagination.total})
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Comment Form */}
        <form onSubmit={handleSubmitComment} className="space-y-4">
          <div className="flex items-start gap-3">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-8 h-8 rounded-full object-cover flex-shrink-0"
            />
            <div className="flex-1 space-y-2">
              <Input
                placeholder="Share your thoughts about this work..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-[80px]"
              />
              <div className="flex justify-end">
                <Button 
                  type="submit" 
                  disabled={!newComment.trim() || createCommentMutation.isPending}
                >
                  {createCommentMutation.isPending ? 'Posting...' : 'Post Comment'}
                </Button>
              </div>
            </div>
          </div>
        </form>

        {/* Comments List */}
        <div className="space-y-6">
          {isLoading && comments.length === 0 ? (
            // Loading skeletons
            Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="w-8 h-8 bg-muted rounded-full animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded animate-pulse w-1/4" />
                  <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
                  <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
                </div>
              </div>
            ))
          ) : error ? (
            <div className="text-center py-8 text-destructive">
              <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Failed to load comments. Please try again.</p>
            </div>
          ) : comments.length > 0 ? (
            comments.map(comment => renderComment(comment))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No comments yet. Be the first to share your thoughts!</p>
            </div>
          )}
        </div>

        {/* Load More Button */}
        {pagination.hasMore && (
          <div className="text-center">
            <Button
              variant="outline"
              onClick={handleLoadMore}
              disabled={isLoading}
            >
              {isLoading ? 'Loading...' : 'Load More Comments'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}