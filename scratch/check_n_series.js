const fs = require('fs');

['n-1', 'n-2', 'n-4', 'n-5', 'n-6'].forEach(dir => {
  const p = 'lampiran_surat/' + dir + '/view_pria.php';
  if (fs.existsSync(p)) {
    const c = fs.readFileSync(p, 'utf8');
    const lampiranMatch = c.match(/Lampiran [IVXLCDM]+/);
    const modelMatch = c.match(/Model N\d+/);
    const titleMatch = c.match(/<u>(.*?)<\/u>/);
    console.log(dir + ': ' + (lampiranMatch ? lampiranMatch[0] : '') + ' | ' + (modelMatch ? modelMatch[0] : '') + ' | ' + (titleMatch ? titleMatch[1] : ''));
  }
});
