const fs = require('fs');
const https = require('https');

https.get('https://garhwalpost.in/feed/', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    // Basic XML extraction using Regex
    const items = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match;
    while ((match = itemRegex.exec(data)) !== null) {
      const itemXml = match[1];
      
      const titleMatch = itemXml.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/);
      const title = titleMatch ? titleMatch[1] : 'Untitled';
      
      const descMatch = itemXml.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/);
      let desc = descMatch ? descMatch[1] : '';
      desc = desc.replace(/<[^>]*>?/gm, '').trim(); // strip html
      desc = desc.substring(0, 150) + '...'; // truncate
      
      const dateMatch = itemXml.match(/<pubDate>(.*?)<\/pubDate>/);
      const date = dateMatch ? new Date(dateMatch[1]).toISOString() : new Date().toISOString();

      // Extract image from description or content if any, else use a default
      let imageUrl = 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?q=80&w=800&auto=format&fit=crop';
      
      items.push({
        id: `real-article-${items.length + 1}`,
        title: title,
        excerpt: desc,
        date: date,
        image: imageUrl
      });
    }

    // Now, let's create a JS string of real articles
    let newArticlesJS = `export const mockArticles: Article[] = [\n`;
    
    items.slice(0, 15).forEach((item, index) => {
      newArticlesJS += `  {
    id: "${item.id}",
    title: {
      en: ${JSON.stringify(item.title)},
      hi: ${JSON.stringify(item.title + " (Hindi translated)")}
    },
    excerpt: {
      en: ${JSON.stringify(item.excerpt)},
      hi: ${JSON.stringify(item.excerpt + " (Hindi translated)")}
    },
    content: {
      en: "Full content would go here. " + ${JSON.stringify(item.excerpt)},
      hi: "Full content would go here in Hindi. " + ${JSON.stringify(item.excerpt)}
    },
    category: ["uttarakhand", "dehradun", "editorials", "sports", "national"][${index % 5}],
    image: "${item.image}",
    publishedAt: "${item.date}",
    author: {
      en: "Garhwal Post",
      hi: "गढ़वाल पोस्ट"
    },
    isTrending: ${index % 3 === 0},
    isBreaking: ${index === 0}
  },\n`;
    });

    // Read the current mockData.ts
    const filePath = 'd:/Netster Digital Solutions/Clients/news-portal/src/data/mockData.ts';
    let fileContent = fs.readFileSync(filePath, 'utf8');
    
    // Replace the mockArticles array
    const startIdx = fileContent.indexOf('export const mockArticles: Article[] = [');
    const endIdx = fileContent.indexOf('export const getArticleById');
    
    if (startIdx !== -1 && endIdx !== -1) {
      fileContent = fileContent.substring(0, startIdx) + newArticlesJS + `];\n\n` + fileContent.substring(endIdx);
      fs.writeFileSync(filePath, fileContent);
      console.log('Successfully updated mockData.ts with real Garhwal Post articles!');
    } else {
      console.log('Failed to find array boundaries in mockData.ts');
    }
  });
}).on('error', (e) => {
  console.error(e);
});
