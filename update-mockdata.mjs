import fs from 'fs';

let content = fs.readFileSync('src/data/mockData.ts', 'utf8');

content = `import mock1 from '../assets/images/mock-1.webp';
import mock2 from '../assets/images/mock-2.webp';
import mock3 from '../assets/images/mock-3.webp';
import mock2Large from '../assets/images/mock-2-large.webp';\n` + content;

content = content.replace(/cover_image_url: 'https:\/\/images\.unsplash\.com\/photo-[^']*w=1200[^']*'/g, 'cover_image_url: mock2Large');
content = content.replace(/cover_image_url: 'https:\/\/images\.unsplash\.com\/photo-[^']*w=800[^']*'/g, (match, offset) => {
  if (offset % 3 === 0) return 'cover_image_url: mock3';
  if (offset % 2 === 0) return 'cover_image_url: mock2';
  return 'cover_image_url: mock1';
});

fs.writeFileSync('src/data/mockData.ts', content);
console.log('Updated mockData.ts');
