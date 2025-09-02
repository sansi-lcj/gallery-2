'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2, Send, CheckCircle } from 'lucide-react';
import type { LeadFormData } from '@/lib/types/models';
import { useFocusTrap, generateAccessibleId, announceToScreenReader } from '@/lib/utils/accessibility';
import { type Locale } from '@/lib/i18n/config';

interface ContactFormProps {
  isOpen: boolean;
  onClose: () => void;
  type?: 'global' | 'directed';
  workId?: string;
  authorId?: string;
  workTitle?: string;
  authorName?: string;
}

export function ContactForm({ 
  isOpen, 
  onClose, 
  type = 'global',
  workId,
  authorId,
  workTitle,
  authorName
}: ContactFormProps) {
  const [formData, setFormData] = useState<LeadFormData>({
    name: '',
    email: '',
    company: '',
    country: '',
    state: '',
    category: '',
    budgetRange: '',
    message: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const locale = useLocale() as Locale;
  const t = useTranslations('contact');
  const tCommon = useTranslations('common');
  const tCategories = useTranslations('categories');
  
  const focusTrapRef = useFocusTrap(isOpen);
  
  // Generate accessible IDs for form elements
  const formId = generateAccessibleId('contact-form');
  const nameId = generateAccessibleId('name');
  const emailId = generateAccessibleId('email');
  const companyId = generateAccessibleId('company');
  const countryId = generateAccessibleId('country');
  const stateId = generateAccessibleId('state');
  const categoryId = generateAccessibleId('category');
  const budgetId = generateAccessibleId('budget');
  const messageId = generateAccessibleId('message');

  const categories = [
    'architecture',
    'realEstate', 
    'retail',
    'hospitality',
    'office',
    'residential',
    'industrial',
    'other'
  ];

  const budgetRanges = [
    'Under $5,000', '$5,000 - $15,000', '$15,000 - $50,000', 
    '$50,000 - $100,000', '$100,000+', 'Not sure'
  ];

  const countries = [
    'United States', 'Canada', 'United Kingdom', 'Germany', 
    'France', 'Australia', 'Japan', 'Singapore', 'China', 'South Korea', 'Other'
  ];

  const handleInputChange = (field: keyof LeadFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      setError(`${t('name')} ${t('required').toLowerCase()}`);
      return false;
    }
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) {
      setError(`Valid ${t('email').toLowerCase()} ${t('required').toLowerCase()}`);
      return false;
    }
    if (!formData.country) {
      setError(`${t('country')} ${t('required').toLowerCase()}`);
      return false;
    }
    if (!formData.category) {
      setError(`${t('category')} ${t('required').toLowerCase()}`);
      return false;
    }
    if (!formData.message.trim()) {
      setError(`${t('message')} ${t('required').toLowerCase()}`);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    setError(null);

    try {
      // Submit lead using Supabase service
      const { supabaseServices } = await import('@/lib/api/services/supabase');
      
      const response = await supabaseServices.leads.submitLead({
        type,
        sourcePage: workId ? 'work' : authorId ? 'author' : 'global_fab',
        workId,
        authorId,
        form: formData,
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to submit form');
      }

      setIsSubmitted(true);
      
      // Announce success to screen readers
      announceToScreenReader(t('successMessage'), 'assertive');
      
      // Reset form after successful submission
      setTimeout(() => {
        setIsSubmitted(false);
        setFormData({
          name: '',
          email: '',
          company: '',
          country: '',
          state: '',
          category: '',
          budgetRange: '',
          message: ''
        });
        onClose();
      }, 2000);

    } catch (err) {
      const errorMessage = t('error');
      setError(errorMessage);
      announceToScreenReader(errorMessage, 'assertive');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFormTitle = () => {
    if (type === 'directed' && workTitle) {
      return t('contactAbout', { title: workTitle });
    }
    if (type === 'directed' && authorName) {
      return t('contactAuthor', { author: authorName });
    }
    return t('title');
  };

  const getFormDescription = () => {
    if (type === 'directed' && workTitle) {
      return t('interestedInWork');
    }
    return t('subtitle');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto"
        ref={focusTrapRef}
        aria-labelledby={`${formId}-title`}
        aria-describedby={`${formId}-description`}
      >
        <DialogHeader>
          <DialogTitle id={`${formId}-title`} className="flex items-center gap-2">
            {isSubmitted ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-500" aria-hidden="true" />
                {t('success')}
              </>
            ) : (
              getFormTitle()
            )}
          </DialogTitle>
          <DialogDescription id={`${formId}-description`}>
            {isSubmitted 
              ? t('successMessage')
              : getFormDescription()
            }
          </DialogDescription>
        </DialogHeader>

        {!isSubmitted ? (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Context Info */}
            {type === 'directed' && (workTitle || authorName) && (
              <div className="p-3 bg-muted rounded-lg" role="region" aria-label="Contact context">
                <div className="text-sm text-muted-foreground">
                  {workTitle && <div>{t('works.title')}: <span className="font-medium">{workTitle}</span></div>}
                  {authorName && <div>{t('works.author')}: <span className="font-medium">{authorName}</span></div>}
                </div>
              </div>
            )}

            {/* Personal Information */}
            <fieldset className="grid grid-cols-2 gap-4">
              <legend className="sr-only">Personal Information</legend>
              <div>
                <label htmlFor={nameId} className="text-sm font-medium mb-1 block">
                  {t('name')} *
                </label>
                <Input
                  id={nameId}
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder={t('name')}
                  required
                  aria-required="true"
                  aria-invalid={error && !formData.name.trim() ? 'true' : 'false'}
                />
              </div>
              <div>
                <label htmlFor={emailId} className="text-sm font-medium mb-1 block">
                  {t('email')} *
                </label>
                <Input
                  id={emailId}
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="your@email.com"
                  required
                  aria-required="true"
                  aria-invalid={error && (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) ? 'true' : 'false'}
                />
              </div>
            </fieldset>

            <div>
              <label className="text-sm font-medium mb-1 block">Company</label>
              <Input
                value={formData.company}
                onChange={(e) => handleInputChange('company', e.target.value)}
                placeholder="Your company name"
              />
            </div>

            {/* Location */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Country *</label>
                <select
                  value={formData.country}
                  onChange={(e) => handleInputChange('country', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md bg-background"
                  required
                >
                  <option value="">Select country</option>
                  {countries.map(country => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">State/Province</label>
                <Input
                  value={formData.state}
                  onChange={(e) => handleInputChange('state', e.target.value)}
                  placeholder="State or province"
                />
              </div>
            </div>

            {/* Project Details */}
            <div>
              <label className="text-sm font-medium mb-2 block">Project Category *</label>
              <div className="flex flex-wrap gap-2">
                {categories.map(category => (
                  <Badge
                    key={category}
                    variant={formData.category === category ? "default" : "outline"}
                    className="cursor-pointer hover:bg-primary/10"
                    onClick={() => handleInputChange('category', 
                      formData.category === category ? '' : category
                    )}
                  >
                    {tCategories(category)}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Budget Range</label>
              <div className="flex flex-wrap gap-2">
                {budgetRanges.map(range => (
                  <Badge
                    key={range}
                    variant={formData.budgetRange === range ? "default" : "outline"}
                    className="cursor-pointer hover:bg-primary/10"
                    onClick={() => handleInputChange('budgetRange', 
                      formData.budgetRange === range ? '' : range
                    )}
                  >
                    {range}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Message *</label>
              <textarea
                value={formData.message}
                onChange={(e) => handleInputChange('message', e.target.value)}
                placeholder="Tell us about your project needs, timeline, and any specific requirements..."
                className="w-full px-3 py-2 border rounded-md bg-background min-h-[100px] resize-y"
                required
              />
            </div>

            {error && (
              <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                {error}
              </div>
            )}

            <div className="text-xs text-muted-foreground">
              By submitting this form, you agree to our privacy policy and terms of service.
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Message
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <p className="text-muted-foreground">
              We've received your message and will respond within 24 hours.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}