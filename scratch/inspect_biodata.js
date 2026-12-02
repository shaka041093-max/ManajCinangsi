const fs = require('fs');
const data = JSON.parse(fs.readFileSync('src/lib/opensid-templates.json', 'utf8'));
const list = Array.isArray(data) ? data : Object.values(data);
const surat = list.find(s => s.url_surat === 'sistem-surat-biodata-penduduk' || (s.nama && s.nama.toLowerCase().includes('biodata')));
if (surat) {
  console.log('nama:', surat.nama);
  console.log('url_surat:', surat.url_surat);
  console.log('kode_surat:', surat.kode_surat);
  console.log('lampiran:', surat.lampiran);
  console.log('template length:', surat.template ? surat.template.length : 0);
  console.log('template full:\n', surat.template);
  console.log('isian count:', surat.isian ? surat.isian.length : 0);
  if (surat.isian) {
    console.log('isian:', JSON.stringify(surat.isian, null, 2));
  }
} else {
  console.log('Surat not found');
}
