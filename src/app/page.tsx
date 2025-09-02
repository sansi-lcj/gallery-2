import { StructuredDataScript } from '@/components/seo/structured-data';
import { generateWebsiteStructuredData } from '@/lib/seo/structured-data';
import StandaloneHomepage from "./page-standalone";

export default function Home() {
  return (
    <>
      <StructuredDataScript data={generateWebsiteStructuredData()} />
      <StandaloneHomepage />
    </>
  );
}
