const pdf = require('pdf-parse');

async function testPdf() {
  try {
    const dataBuffer = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Title (Test) >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF');
    
    console.log('Using new PDFParse({ data: buffer }).getText()...');
    const parser = new pdf.PDFParse({ data: dataBuffer });
    const result = await parser.getText();
    console.log('PDF text:', result.text);
    console.log('Success!');
    
    await parser.destroy();
  } catch (e) {
    console.error('PDF Parse Error:', e);
  }
}

testPdf();
