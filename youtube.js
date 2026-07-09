export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const CHANNEL_ID = 'UCo82zu3wUU03QV0Z135UhVw';
  const RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

  try {
    const response = await fetch(RSS_URL);
    const xml = await response.text();

    // parse entries from RSS
    const entries = [];
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
    let match;

    while ((match = entryRegex.exec(xml)) !== null && entries.length < 5) {
      const entry = match[1];

      const titleMatch = entry.match(/<title>(.*?)<\/title>/);
      const linkMatch = entry.match(/<link rel="alternate" href="(.*?)"/);
      const publishedMatch = entry.match(/<published>(.*?)<\/published>/);
      const thumbnailMatch = entry.match(/url="(https:\/\/i\.ytimg\.com[^"]+)"/);

      if (titleMatch && linkMatch) {
        const published = publishedMatch ? new Date(publishedMatch[1]) : null;
        const date = published
          ? published.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          : '';

        entries.push({
          title: titleMatch[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&quot;/g, '"'),
          url: linkMatch[1],
          date,
          thumbnail: thumbnailMatch ? thumbnailMatch[1] : null,
        });
      }
    }

    return res.status(200).json({ videos: entries });
  } catch (e) {
    return res.status(200).json({ videos: [] });
  }
}
