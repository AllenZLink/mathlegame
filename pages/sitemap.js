import ContentPage from '../components/ContentPage';
import content from '../content/sitemap.json';

export default function Sitemap() {
  return <ContentPage content={content} canonicalPath="/sitemap" />;
}
