const fs = require('fs');
const data = JSON.parse(fs.readFileSync('src/lib/opensid-templates.json', 'utf8'));
const list = Array.isArray(data) ? data : Object.values(data);
const surat = list.find(s => s.url_surat === 'sistem-surat-biodata-penduduk');
if (surat && surat.template) {
  const tags = surat.template.match(/\[[A-Za-z0-9_]+\]/g) || [];
  const uniqueTags = [...new Set(tags)];
  console.log('All tags in sistem-surat-biodata-penduduk:');
  console.log(JSON.stringify(uniqueTags, null, 2));
}

