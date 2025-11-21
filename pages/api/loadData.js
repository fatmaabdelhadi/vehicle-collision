import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

export default async function handler(req, res) {
  // Increase timeout and memory
  res.setTimeout(600000); // 10 minutes

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const filePath = path.join(process.cwd(), 'public', 'data', 'integrated_cleaned_persons.csv');
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'CSV file not found at: ' + filePath });
    }

    // Check file size
    const stats = fs.statSync(filePath);
    const fileSizeInMB = stats.size / (1024 * 1024);
    
    console.log(`Loading CSV file: ${fileSizeInMB.toFixed(2)} MB`);

    // For very large files, read only a chunk from the beginning
    const MAX_ROWS = req.query.limit ? parseInt(req.query.limit) : 10000; // Very conservative: 10k rows default
    const isLargeFile = fileSizeInMB > 50; // Lower threshold - treat as large if > 50MB
    
    let parseResult;
    let fileContents;
    
    if (isLargeFile) {
      // For very large files, read only the first portion - more conservative approach
      console.log(`Large file detected (${fileSizeInMB.toFixed(2)} MB). Reading first portion...`);
      
      // Very conservative: read only 5MB at a time for very large files (2.3GB file)
      const bytesToRead = Math.min(5 * 1024 * 1024, 5 * 1024 * 1024); // Max 5MB chunk - very conservative
      
      const fd = fs.openSync(filePath, 'r');
      
      try {
        const buffer = Buffer.allocUnsafe(bytesToRead);
        const bytesRead = fs.readSync(fd, buffer, 0, bytesToRead, 0);
        fileContents = buffer.slice(0, bytesRead).toString('utf8');
        
        // Ensure we have complete lines by finding the last newline
        const lastNewline = fileContents.lastIndexOf('\n');
        if (lastNewline > 0) {
          fileContents = fileContents.substring(0, lastNewline);
        }
        
        // Also ensure we start from a valid line (skip partial first line if any)
        const firstNewline = fileContents.indexOf('\n');
        if (firstNewline > 0 && fileContents.substring(0, firstNewline).includes(',')) {
          // Likely a header or data row, keep it
        }
        
        console.log(`Read ${(bytesRead / 1024 / 1024).toFixed(2)} MB from file`);
      } catch (readError) {
        console.error('Error reading file chunk:', readError);
        throw new Error(`Failed to read file chunk: ${readError.message}`);
      } finally {
        fs.closeSync(fd);
      }
      
      // Parse with error handling
      try {
        parseResult = Papa.parse(fileContents, {
          header: true,
          skipEmptyLines: true,
          dynamicTyping: false, // Disable auto-typing for large files to save memory
          worker: false,
          transformHeader: (header) => {
            return header ? header.trim() : '';
          },
        });
        
        // Limit rows after parsing if needed
        if (parseResult.data && parseResult.data.length > MAX_ROWS) {
          parseResult.data = parseResult.data.slice(0, MAX_ROWS);
          console.log(`Limited to ${MAX_ROWS} rows`);
        }
        
        console.log(`Parsed ${parseResult.data ? parseResult.data.length : 0} rows`);
        
        // Validate we got data
        if (!parseResult.data || parseResult.data.length === 0) {
          throw new Error('No data parsed from CSV file');
        }
      } catch (parseError) {
        console.error('Error parsing CSV:', parseError);
        throw new Error(`Failed to parse CSV: ${parseError.message}`);
      }
    } else {
      // For smaller files, read normally
      console.log('Parsing CSV...');
      fileContents = fs.readFileSync(filePath, 'utf8');
      
      parseResult = Papa.parse(fileContents, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
        worker: false,
        preview: MAX_ROWS,
        transformHeader: (header) => {
          return header.trim();
        },
      });
      
      console.log(`Parsed ${parseResult.data ? parseResult.data.length : 0} rows`);
    }

    // Clear large variables from memory immediately
    fileContents = null;
    
    // Ensure we have valid data
    if (!parseResult || !parseResult.data) {
      throw new Error('Failed to parse CSV data');
    }

    // Limit the data array size to be safe
    const dataToSend = parseResult.data.slice(0, MAX_ROWS);
    
    console.log(`Sending ${dataToSend.length} rows to client`);

    // Return results - use res.json() which handles large responses better
    return res.status(200).json({ 
      data: dataToSend, 
      errors: parseResult.errors ? parseResult.errors.slice(0, 10) : [], // Limit errors too
      totalRows: dataToSend.length,
      limited: isLargeFile,
      maxRows: MAX_ROWS,
      fileSizeMB: fileSizeInMB.toFixed(2)
    });
  } catch (error) {
    console.error('Error loading CSV:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    return res.status(500).json({ 
      error: 'Failed to load CSV file', 
      details: error.message,
      type: error.constructor.name
    });
  }
}

