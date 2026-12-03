import fs from 'fs';
import path from 'path';
import process from 'process';
import { fileURLToPath } from 'url';
import { isDryRun, writeGenerated } from './dryRun.js';
import { componentMetadata } from '../src/constants/Information.js';
import { getComponentCatalog } from '../src/utils/catalog.js';
import { CHANGELOG_DESCRIPTION, getChangelogEntries } from '../src/utils/changelog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE = 'https://kinora.dev';
const PUBLIC_DIR = path.join(__dirname, '../public');
const OUTPUT = path.join(PUBLIC_DIR, 'rss.xml');
const FEED_DIR = path.join(PUBLIC_DIR, 'rss');
const LIMIT = 100;
const dryRun = isDryRun();

const CATEGORY_LABELS = {
  animations: 'Animations',
  components: 'Components',
  backgrounds: 'Backgrounds',
  'text-animations': 'Text Animations',
  micro: 'Micro',
  pricing: 'Pricing',
  buttons: 'Buttons',
  navigation: 'Navigation',
  galleries: 'Galleries',
  agents: 'Agents'
};

const escapeXml = value =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const toRfc822 = date => new Date(`${date}T12:00:00Z`).toUTCString();

const undated = Object.entries(componentMetadata)
  .filter(([, meta]) => !/^\d{4}-\d{2}-\d{2}$/.test(meta.added || ''))
  .map(([key]) => key);
if (undated.length) {
  console.warn(`[rss] Add an "added" date (YYYY-MM-DD) in Information.js for: ${undated.join(', ')}`);
}

const allEntries = getChangelogEntries();
const entries = allEntries.slice(0, LIMIT);
const catalogByPath = new Map(getComponentCatalog().map(item => [item.path, item]));

const TITLE_PREFIX = { launch: 'New category', added: 'New', updated: 'Updated' };

const describe = entry =>
  entry.type === 'launch'
    ? `${entry.note} Launched with ${entry.components.length} components: ${entry.components.map(component => component.name).join(', ')}.`
    : entry.note;

const imageFor = entry => {
  const item = entry.type === 'launch' ? null : catalogByPath.get(entry.path);
  const imagePath = item ? `/og/${item.categorySlug}/${item.slug}.jpg` : '/og.jpg';
  const file = path.join(PUBLIC_DIR, imagePath.replace(/^\//, ''));
  return {
    path: fs.existsSync(file) ? imagePath : '/og.jpg',
    length: fs.existsSync(file) ? fs.statSync(file).size : 0
  };
};

const renderItems = feedEntries =>
  feedEntries
    .map(entry => {
      const image = imageFor(entry);
      const imageUrl = `${SITE}${image.path}`;
      return [
        '    <item>',
        `      <title>${escapeXml(`${TITLE_PREFIX[entry.type]}: ${entry.name}`)}</title>`,
        `      <link>${SITE}${entry.path}</link>`,
        `      <guid isPermaLink="false">kinora:${escapeXml(entry.id)}</guid>`,
        `      <pubDate>${toRfc822(entry.date)}</pubDate>`,
        `      <category>${escapeXml(entry.category)}</category>`,
        `      <description>${escapeXml(describe(entry))}</description>`,
        `      <enclosure url="${escapeXml(imageUrl)}" length="${image.length}" type="image/jpeg" />`,
        `      <media:content url="${escapeXml(imageUrl)}" medium="image" type="image/jpeg" />`,
        '    </item>'
      ].join('\n');
    })
    .join('\n');

const buildFeed = ({ title, link, description, self, feedEntries }) => {
  const latest = feedEntries[0]?.date ?? new Date().toISOString().slice(0, 10);
  const imageUrl = `${SITE}/og.jpg`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${link}</link>
    <description>${escapeXml(description)}</description>
    <language>en-us</language>
    <lastBuildDate>${toRfc822(latest)}</lastBuildDate>
    <atom:link href="${self}" rel="self" type="application/rss+xml" />
    <image>
      <url>${imageUrl}</url>
      <title>${escapeXml(title)}</title>
      <link>${link}</link>
    </image>
${renderItems(feedEntries)}
  </channel>
</rss>
`;
};

writeGenerated(
  OUTPUT,
  buildFeed({
    title: 'Kinora changelog',
    link: `${SITE}/get-started/changelog`,
    description: CHANGELOG_DESCRIPTION,
    self: `${SITE}/rss.xml`,
    feedEntries: entries
  }),
  dryRun
);

for (const [slug, category] of Object.entries(CATEGORY_LABELS)) {
  const categoryEntries = allEntries.filter(entry => entry.category === category).slice(0, LIMIT);
  writeGenerated(
    path.join(FEED_DIR, `${slug}.xml`),
    buildFeed({
      title: `Kinora ${category.toLowerCase()} changelog`,
      link: `${SITE}/c/${slug}`,
      description: `New and updated Kinora ${category.toLowerCase()}.`,
      self: `${SITE}/rss/${slug}.xml`,
      feedEntries: categoryEntries
    }),
    dryRun
  );
}

console.log(
  `${dryRun ? '[dry-run] ' : ''}RSS feed ${dryRun ? 'would be written' : 'written'} with ${entries.length} entries to ${path.relative(process.cwd(), OUTPUT)}`
);
console.log(
  `${dryRun ? '[dry-run] ' : ''}Category RSS feeds ${dryRun ? 'would be written' : 'written'} to ${path.relative(process.cwd(), FEED_DIR)}`
);
