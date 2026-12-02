const fs = require('fs');

function inspectFile(file) {
  if (!fs.existsSync(file)) {
    console.log('File not found:', file);
    return;
  }
  const content = fs.readFileSync(file, 'utf8');
  console.log(`\n============================\nFILE: ${file} (${content.length} bytes)\n============================`);
  
  // Strip php tags and scripts
  const text = content
    .replace(/<\?php[\s\S]*?\?>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<script[\s\S]*?<\/script>/g, '');
  
  // Find tables and headers
  const lines = text.split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0 && !l.startsWith('<!--'));
  
  // Print clean preview of first 40 non-empty text lines
  console.log(lines.slice(0, 45).join('\n'));
}

inspectFile('lampiran_surat/f.1-21/view.php');
inspectFile('lampiran_surat/f-1.08/view.php');
inspectFile('lampiran_surat/f-2.12/view.php');
inspectFile('lampiran_surat/f-2.29/view.php');
inspectFile('lampiran_surat/f-2.30/view.php');
inspectFile('lampiran_surat/sps/view_individu.php');
inspectFile('lampiran_surat/swn/view.php');
