const fs = require('fs');

const file = 'src/app/print/_components/opensid-print-template.tsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Perbarui applyDynamicOpenSidPrintStyle agar @page margin: 0 dan hilangkan lembar kosong
const oldFunc = content.slice(
  content.indexOf('function applyDynamicOpenSidPrintStyle('),
  content.indexOf('export function OpenSidPrintTemplate(')
);

const newFunc = `function applyDynamicOpenSidPrintStyle(mode: 'all' | 'pengantar' | 'lampiran', hasLandscapeLampiran: boolean) {
  if (typeof document === 'undefined') return;
  let styleEl = document.getElementById('dynamic-opensid-print-style') as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'dynamic-opensid-print-style';
    document.head.appendChild(styleEl);
  }

  const baseFontCss = \`
    .opensid-sheet-page,
    .opensid-sheet-page *,
    .opensid-sheet-page p,
    .opensid-sheet-page table,
    .opensid-sheet-page td,
    .opensid-sheet-page th,
    .opensid-sheet-page div,
    .opensid-sheet-page span,
    .opensid-sheet-page h1,
    .opensid-sheet-page h2,
    .opensid-sheet-page h3,
    .opensid-sheet-page h4 {
      font-family: Arial, Helvetica, sans-serif !important;
    }
  \`;

  let pageRule = '@page { size: auto; margin: 0 !important; }';
  if (mode === 'lampiran' && hasLandscapeLampiran) {
    pageRule = '@page { size: A4 landscape; margin: 0 !important; }';
  } else if (mode === 'pengantar') {
    pageRule = '@page { size: A4 portrait; margin: 0 !important; }';
  }

  styleEl.textContent = \`
    \${baseFontCss}
    @media print {
      html, body {
        background: #ffffff !important;
        margin: 0 !important;
        padding: 0 !important;
        width: 100% !important;
        height: auto !important;
        min-height: 0 !important;
        overflow: visible !important;
      }

      \${pageRule}

      .opensid-sheet-page {
        box-sizing: border-box !important;
        width: 100% !important;
        max-width: 100% !important;
        height: auto !important;
        min-height: 0 !important;
        max-height: 287mm !important;
        margin: 0 !important;
        margin-bottom: 0 !important;
        box-shadow: none !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        page-break-after: page !important;
        break-after: page !important;
        overflow: hidden !important;
      }

      .opensid-sheet-page:last-child {
        page-break-after: auto !important;
        break-after: auto !important;
      }
    }
  \`;
}\n\n`;

content = content.replace(oldFunc, newFunc);

// 2. Perbarui wrapper dan style inline di dalam komponen
content = content.replace(
  '<div className="min-h-screen bg-slate-200 pb-16 print:bg-white print:pb-0">',
  '<div className="min-h-screen bg-slate-200 pb-16 print:bg-white print:pb-0 print:min-h-0 print:h-auto print:m-0 print:p-0">'
);

content = content.replace(
  '<div className="pt-6 print:pt-0">',
  '<div className="pt-6 print:pt-0 print:m-0 print:p-0">'
);

// 3. Perbarui tag <style dangerouslySetInnerHTML...> di dalam JSX
const oldStyleJsx = `<style dangerouslySetInnerHTML={{ __html: \`
        @media print {
          body {
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .opensid-sheet-page {
            box-sizing: border-box !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }
      \`}} />`;

const newStyleJsx = `<style dangerouslySetInnerHTML={{ __html: \`
        @media print {
          html, body {
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
          }
          @page {
            size: auto;
            margin: 0 !important;
          }
          .opensid-sheet-page {
            box-sizing: border-box !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: 287mm !important;
            margin: 0 !important;
            margin-bottom: 0 !important;
            box-shadow: none !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: page !important;
            break-after: page !important;
            overflow: hidden !important;
          }
          .opensid-sheet-page:last-child {
            page-break-after: auto !important;
            break-after: auto !important;
          }
        }
      \`}} />`;

content = content.replace(oldStyleJsx, newStyleJsx);

// 4. Perbarui footer mt-10 menjadi mt-6 print:mt-2
content = content.replace(
  'className="mt-10"\n                  dangerouslySetInnerHTML={{ __html: rendered.footerRendered }}',
  'className="mt-6 print:mt-2"\n                  dangerouslySetInnerHTML={{ __html: rendered.footerRendered }}'
);

// 5. Perbarui inline style pageBreakAfter & breakAfter agar halaman terakhir auto
content = content.replace(
  "breakAfter: visibleIdx < visibleArr.length - 1 ? 'page' : 'avoid',",
  "breakAfter: visibleIdx < visibleArr.length - 1 ? 'page' : 'auto',"
);

fs.writeFileSync(file, content, 'utf8');
console.log('Successfully updated opensid-print-template.tsx');

