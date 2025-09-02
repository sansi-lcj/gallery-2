/**
 * Test page for work discovery functionality
 * This page demonstrates the work discovery and filtering components
 */

import { WorkDiscovery } from '@/components/pages/work-discovery';

export default function TestDiscoveryPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <WorkDiscovery
        title="Test Work Discovery"
        description="Testing the work discovery and filtering functionality"
        showSearch={true}
        showFilters={true}
      />
    </div>
  );
}