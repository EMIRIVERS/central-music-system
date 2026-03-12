import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';
import google from 'googlethat';

const items = [
  "Universal Audio Apollo x4",
  "Universal Audio Apollo x8",
  "Universal Audio Volt 276",
  "Universal Audio Apollo x8P",
  "Arturia Keylab 61 MKII",
  "Arturia Keylab 61 MKIII",
  "Roland Juno 106",
  "Sequential Prophet 5",
  "Moog Matriarch",
  "Behringer Poly D",
  "Behringer UB Xa",
  "Behringer Model D",
  "Yamaha DM2000",
  "Neve 1073 SPX",
  "TL Audio C-1 Dual Valve",
  "Shure SM7B",
  "Neumann KM184",
  "AKG C414 Stereo",
  "Manley Reference Cardioid Mic",
  "Electro-Voice RE 20",
  "Adam Audio A8H",
  "Adam Audio T5V",
  "Adam Audio A4V",
  "Focal Shape 40",
  "Audio-Technica ATH-M50x",
  "Boss GT1000",
  "Roland Space Echo RE-201",
  "Gibson Les Paul",
  "Martin D-X2E",
  "Fender Jazzmaster",
  "Takamine Docerola"
];

const downloadImage = (url, filepath) => {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const req = client.get(url, { headers: { "User-Agent": "Mozilla/5.0" }, timeout: 5000 }, (res) => {
      if (res.statusCode === 200 || res.statusCode === 301 || res.statusCode === 302) {
         if (res.headers.location) {
             return resolve(downloadImage(res.headers.location, filepath));
         }
        res.pipe(fs.createWriteStream(filepath))
           .on('error', reject)
           .once('close', () => resolve(filepath));
      } else {
        res.resume();
        reject(new Error(`Status Code: ${res.statusCode}`));
      }
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
  });
};

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

const outputDir = path.join(process.cwd(), 'src', 'assets', 'equipment');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

(async () => {
  console.log("Starting image search...");
  for (const item of items) {
    const slug = slugify(item);
    const dest = path.join(outputDir, `${slug}.jpg`);
    if (fs.existsSync(dest)) {
      console.log(`Skipping ${item}, already exists.`);
      continue;
    }
    
    console.log(`Searching for: ${item}...`);
    try {
      const results = await google.image(item, { safe: false });
      if (results && results.length > 0) {
          let downloaded = false;
          for (const img of results) {
              try {
                  console.log(`Trying ${img.url}`);
                  await downloadImage(img.url, dest);
                  console.log(`Success: ${item}`);
                  downloaded = true;
                  break;
              } catch (e) {
                  // try next
              }
          }
          if(!downloaded) console.log(`Failed all for ${item}`);
      } else {
          console.log(`No results for ${item}`);
      }
    } catch (e) {
      console.error(`Error searching ${item}:`, e.message);
    }
    await new Promise(r => setTimeout(r, 1000)); // be nice to google
  }
  console.log("Done fetching images.");
})();
