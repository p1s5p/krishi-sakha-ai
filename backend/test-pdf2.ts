import * as fs from 'fs';
import * as path from 'path';
import * as pdf from 'pdf-parse';

async function testPdf() {
  try {
    const filePath = path.join(__dirname, 'dummy.pdf');
    const dataBuffer = fs.readFileSync(filePath);
    
    console.log('Parsing PDF with new API...');
    const parser = new (pdf as any).PDFParse({ data: dataBuffer });
    const result = await parser.getText();
    const content = result.text;
    await parser.destroy();
    console.log(`PDF parsed successfully, content length: ${content.length}`);
    console.log(`Content: ${content}`);
  } catch (e) {
    console.error('PDF Parse Error:', e);
  }
}

testPdf();
