const fs = require('fs');
const path = require('path');

const dirs = [
  'f-1.01', 'f-1.02', 'f-1.03', 'f-1.06', 'f-1.08', 'f-1.15', 'f-1.16', 
  'f-1.25', 'f-1.27', 'f-2.01', 'f-2.12', 'f-2.29', 'f-2.30', 'f.1-21',
  'n-1', 'n-2', 'n-4', 'n-5', 'n-6', 'sps', 'swn'
];

dirs.forEach(d => {
  const dirPath = path.join('lampiran_surat', d);
  if (!fs.existsSync(dirPath)) return;
  const files = fs.readdirSync(dirPath);
  console.log(`\n=================== DIR: ${d} ===================`);
  files.forEach(f => {
    if (!f.endsWith('.php')) return;
    const filePath = path.join(dirPath, f);
    const content = fs.readFileSync(filePath, 'utf8');
    // Extract titles, headings, and important table markers
    const titles = content.match(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gi) || [];
    const uTitles = content.match(/<u[^>]*>(.*?)<\/u>/gi) || [];
    const strongTitles = content.match(/<strong[^>]*>(.*?)<\/strong>/gi) || [];
    const pTitles = content.match(/<p[^>]*class=["']title[^"']*["'][^>]*>(.*?)<\/p>/gi) || [];
    const pageOrientation = content.match(/<page[^>]*orientation=["'](\w+)["'][^>]*>/i);
    
    console.log(`- File: ${f} (${content.length} bytes, orientation: ${pageOrientation ? pageOrientation[1] : 'unknown'})`);
    if (titles.length) console.log(`  Titles: ${titles.slice(0, 3).map(t => t.replace(/<[^>]+>/g, '').trim()).join(' | ')}`);
    if (uTitles.length) console.log(`  Underlines: ${uTitles.slice(0, 3).map(t => t.replace(/<[^>]+>/g, '').trim()).join(' | ')}`);
    if (pTitles.length) console.log(`  P-Titles: ${pTitles.slice(0, 3).map(t => t.replace(/<[^>]+>/g, '').trim()).join(' | ')}`);
  });
});
