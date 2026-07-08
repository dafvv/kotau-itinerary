import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const assetsToDownload = [
  { url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&q=80', dest: 'src/assets/images/mock-1.webp' },
  { url: 'https://images.unsplash.com/photo-1596404746683-146603a1f81d?w=800&q=80', dest: 'src/assets/images/mock-2.webp' },
  { url: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800&q=80', dest: 'src/assets/images/mock-3.webp' },
  { url: 'https://images.unsplash.com/photo-1596404746683-146603a1f81d?w=1200&q=80', dest: 'src/assets/images/mock-2-large.webp' },
  { url: 'https://lh3.googleusercontent.com/p/AF1QipN38jC_U32-w29Tz0_l1Tf96L5_C0y25_m96Kj2=s1360-w1360-h1020', dest: 'src/assets/images/borobudur.webp' },
  { url: 'https://ui-avatars.com/api/?name=Budi&background=fff&color=FE0000', dest: 'src/assets/images/avatar-budi.webp' },
  { url: 'https://ui-avatars.com/api/?name=Siti&background=fff&color=0055C0', dest: 'src/assets/images/avatar-siti.webp' },
  { url: 'https://ui-avatars.com/api/?name=Agus&background=fff&color=E87031', dest: 'src/assets/images/avatar-agus.webp' },
];

async function downloadAndOptimize() {
  for (const asset of assetsToDownload) {
    try {
      console.log(`Downloading ${asset.url}...`);
      const response = await fetch(asset.url);
      if (!response.ok) throw new Error(`Failed to fetch: ${response.statusText}`);
      
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      await sharp(buffer).webp().toFile(asset.dest);
      console.log(`Saved optimized image to ${asset.dest}`);
    } catch (err) {
      console.error(`Error processing ${asset.url}:`, err);
    }
  }

  // Copy leaflet images
  const leafletImagesDir = 'node_modules/leaflet/dist/images';
  const targetLeafletDir = 'public/assets/leaflet/images';
  if (fs.existsSync(leafletImagesDir)) {
    const files = fs.readdirSync(leafletImagesDir);
    for (const file of files) {
      fs.copyFileSync(path.join(leafletImagesDir, file), path.join(targetLeafletDir, file));
      console.log(`Copied ${file} to ${targetLeafletDir}`);
    }
  } else {
    console.error(`Leaflet images directory not found at ${leafletImagesDir}`);
  }
}

downloadAndOptimize().then(() => console.log('Asset downloading complete!'));
