import ContentPage from '../components/ContentPage';
import content from '../content/about.json';

export default function About() {
  return <ContentPage content={content} canonicalPath="/about" />;
}
