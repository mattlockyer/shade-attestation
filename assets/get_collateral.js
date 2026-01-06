#!/usr/bin/env node
/**
 * Fetches quote collateral from proof.t16z.com API
 * Usage: node get_collateral.js <quote_hex_file>
 *
 * The quote_hex_file should contain the raw hex string of the quote.
 * Output will be the collateral JSON with CRL fields.
 */

const fs = require('fs');
const path = require('path');

async function getCollateral(quoteHex) {
    // Create form data with the quote
    const formData = new FormData();

    // Convert hex to binary
    const quoteBytes = Buffer.from(quoteHex, 'hex');
    const blob = new Blob([quoteBytes], { type: 'application/octet-stream' });
    formData.append('file', blob, 'quote.bin');

    console.log('Uploading quote to proof.t16z.com/api/upload...');
    console.log(`Quote length: ${quoteBytes.length} bytes`);

    const response = await fetch('https://proof.t16z.com/api/upload', {
        method: 'POST',
        body: formData,
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
}

async function main() {
    const args = process.argv.slice(2);

    let quoteHex;

    if (args.length === 0) {
        // Use the default quote_phala.hex file
        const defaultQuoteFile = path.join(__dirname, 'quote_phala.hex');
        if (fs.existsSync(defaultQuoteFile)) {
            quoteHex = fs.readFileSync(defaultQuoteFile, 'utf-8').trim();
            console.log(`Using default quote file: ${defaultQuoteFile}`);
        } else {
            console.error('Usage: node get_collateral.js [quote_hex_file]');
            console.error('Or place quote hex in assets/quote_phala.hex');
            process.exit(1);
        }
    } else {
        const quoteFile = args[0];
        if (!fs.existsSync(quoteFile)) {
            console.error(`Quote file not found: ${quoteFile}`);
            process.exit(1);
        }
        quoteHex = fs.readFileSync(quoteFile, 'utf-8').trim();
    }

    try {
        const collateral = await getCollateral(quoteHex);

        // Output the collateral JSON
        console.log('\n=== Collateral JSON ===\n');
        console.log(JSON.stringify(collateral, null, 2));

        // Also save to file
        const outputFile = path.join(__dirname, 'collateral_response.json');
        fs.writeFileSync(outputFile, JSON.stringify(collateral, null, 2));
        console.log(`\nSaved to: ${outputFile}`);
    } catch (error) {
        console.error('Error fetching collateral:', error.message);
        process.exit(1);
    }
}

main();
