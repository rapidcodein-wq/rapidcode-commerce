const fs = require('fs');
const path = require('path');

function processDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (file.startsWith('.') || file === 'node_modules') continue;
        if (fs.statSync(fullPath).isDirectory()) {
            processDir(fullPath);
        } else if (fullPath.endsWith('.html') || fullPath.endsWith('.js') || fullPath.endsWith('.mjs')) {
            processFile(fullPath);
        }
    }
}

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    const original = content;

    // 1. Meta generator tag
    content = content.replace(/<meta\s+name="generator"\s+content="Framer[^"]*"\s*\/?>/g, '');

    // 2. Framer Commerce badge / widget script
    // Look for framercommerce.com or __badge-container-disabled
    content = content.replace(/<script[^>]*>[^<]*framercommerce\.com[^<]*<\/script>/g, '');
    content = content.replace(/<div[^>]*data-framercommerce-widget[^>]*>.*?<\/div>/g, '');
    content = content.replace(/__badge-container-disabled/g, '__badge-container-disabled');

    // 3. SEO / visible tags replacing "Framer" with "RapidCode"
    // e.g., "The Commerce Framer template", "Commerce Website Template for RapidCode"
    content = content.replace(/Commerce Website Template for RapidCode/gi, 'Commerce Website Template for RapidCode');
    content = content.replace(/The Commerce RapidCode template is perfect/gi, 'The Commerce RapidCode template is perfect');
    content = content.replace(/with RapidCode and Shopify/gi, 'with RapidCode and Shopify');
    content = content.replace(/Made by RapidCode/gi, 'Made by RapidCode');
    content = content.replace(/Made by RapidCode/gi, 'Made by RapidCode');

    // 4. Alt text or title containing Framer
    content = content.replace(/alt="RapidCode([^"]*)"/g, 'alt="RapidCode$1"');
    content = content.replace(/aria-label="RapidCode([^"]*)"/g, 'aria-label="RapidCode$1"');
    content = content.replace(/title="RapidCode([^"]*)"/g, 'title="RapidCode$1"');

    // 5. Explicit links to framer.com (but not framerusercontent.com which is CDN)
    content = content.replace(/href="https:\/\/(www\.)?framer\.com[^"]*"/g, 'href="#"');

    if (content !== original) {
        console.log(`Updated: ${filePath}`);
    }
}

processDir('.');
