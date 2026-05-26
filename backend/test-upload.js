const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse'); // Need a dummy pdf

async function createDummyPdf() {
    // A very simple valid PDF 1.4
    const validPdf = Buffer.from(
        "%PDF-1.4\n" +
        "1 0 obj\n" +
        "<< /Type /Catalog /Pages 2 0 R >>\n" +
        "endobj\n" +
        "2 0 obj\n" +
        "<< /Type /Pages /Kids [3 0 R] /Count 1 >>\n" +
        "endobj\n" +
        "3 0 obj\n" +
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\n" +
        "endobj\n" +
        "4 0 obj\n" +
        "<< /Length 44 >>\n" +
        "stream\n" +
        "BT\n" +
        "/F1 24 Tf\n" +
        "100 700 Td\n" +
        "(Hello World) Tj\n" +
        "ET\n" +
        "endstream\n" +
        "endobj\n" +
        "5 0 obj\n" +
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\n" +
        "endobj\n" +
        "xref\n" +
        "0 6\n" +
        "0000000000 65535 f \n" +
        "0000000009 00000 n \n" +
        "0000000058 00000 n \n" +
        "0000000115 00000 n \n" +
        "0000000242 00000 n \n" +
        "0000000336 00000 n \n" +
        "trailer\n" +
        "<< /Size 6 /Root 1 0 R >>\n" +
        "startxref\n" +
        "424\n" +
        "%%EOF"
    );
    fs.writeFileSync('dummy.pdf', validPdf);
    console.log('Created dummy.pdf');
}

async function testUpload() {
    const filePath = path.join(__dirname, 'dummy.pdf');
    if (!fs.existsSync(filePath)) {
        await createDummyPdf();
    }
    
    // Test the upload route
    const FormData = require('form-data');
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath));
    

    try {
        const http = require('http');
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: '/api/knowledge/upload',
            method: 'POST',
            headers: form.getHeaders()
        };
        
        const req = http.request(options, (res) => {
            console.log(`STATUS: ${res.statusCode}`);
            res.setEncoding('utf8');
            res.on('data', (chunk) => {
                console.log(`BODY: ${chunk}`);
            });
        });
        
        req.on('error', (e) => {
            console.error(`problem with request: ${e.message}`);
        });
        
        form.pipe(req);
    } catch(e) {
        console.error(e);
    }
}

testUpload();
