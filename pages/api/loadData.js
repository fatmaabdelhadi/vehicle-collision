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
    // Option 1: Try local file first (for development or if file is in repo with Git LFS)
    // Check for both possible filenames
    const possibleFileNames = [
      'integrated_cleaned_persons.csv',
      'integrated_cleaned_persons_crashes.csv'
    ];
    
    let filePath = null;
    let fileContents = null;
    let fileSizeInMB = 0;
    let usingExternalUrl = false;
    
    // Check if any of the possible files exist locally
    for (const fileName of possibleFileNames) {
      const testPath = path.join(process.cwd(), 'public', 'data', fileName);
      if (fs.existsSync(testPath)) {
        filePath = testPath;
        const stats = fs.statSync(filePath);
        fileSizeInMB = stats.size / (1024 * 1024);
        console.log(`Loading CSV from local file: ${fileName} (${fileSizeInMB.toFixed(2)} MB)`);
        break;
      }
    }
    
    if (!filePath) {
      // Option 2: Try loading from external URL (for Vercel deployment)
      let externalUrl = process.env.CSV_DATA_URL || process.env.NEXT_PUBLIC_CSV_DATA_URL;
      if (externalUrl) {
        // Convert Google Drive share link to direct download link
        // Support formats:
        // - https://drive.google.com/file/d/FILE_ID/view?usp=sharing
        // - https://drive.google.com/open?id=FILE_ID
        // - https://drive.google.com/uc?export=download&id=FILE_ID (already direct)
        if (externalUrl.includes('drive.google.com')) {
          let fileId = null;
          
          // Extract file ID from different Google Drive URL formats
          if (externalUrl.includes('/file/d/')) {
            // Format: https://drive.google.com/file/d/FILE_ID/view
            fileId = externalUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)?.[1];
          } else if (externalUrl.includes('id=')) {
            // Format: https://drive.google.com/open?id=FILE_ID
            fileId = new URL(externalUrl).searchParams.get('id');
          } else if (externalUrl.includes('uc?export=download&id=')) {
            // Already a direct download link
            fileId = new URL(externalUrl).searchParams.get('id');
          }
          
          if (fileId) {
            // Convert to direct download link
            // Use uc?export=download format for direct download
            externalUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
            console.log(`Converted Google Drive link to direct download URL`);
          }
        }
        
        console.log(`Loading CSV from external URL: ${externalUrl}`);
        usingExternalUrl = true;
        
        // Add headers to handle Google Drive downloads
        const fetchOptions = {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
          // For large files, we might need to handle streaming differently
        };
        
        const response = await fetch(externalUrl, fetchOptions);
        if (!response.ok) {
          throw new Error(`Failed to fetch CSV from URL: ${response.statusText} (Status: ${response.status})`);
        }
        
        // For large files, read in chunks to avoid memory issues
        // Note: For 2.5GB files, we'll still need to limit the download
        const contentType = response.headers.get('content-type') || '';
        
        // Check if response is actually HTML (Google Drive virus scan warning)
        if (contentType.includes('text/html')) {
          // For very large files, Google Drive might show a warning page
          // We need to confirm the download
          throw new Error('Google Drive returned HTML instead of file. This usually happens with large files. Please use a direct download link or confirm the download manually first.');
        }
        
        fileContents = await response.text();
        fileSizeInMB = fileContents.length / (1024 * 1024);
        console.log(`Downloaded CSV: ${fileSizeInMB.toFixed(2)} MB`);
      } else {
        return res.status(404).json({ 
          error: 'CSV file not found. Either place the file at public/data/integrated_cleaned_persons.csv (or integrated_cleaned_persons_crashes.csv) or set CSV_DATA_URL environment variable.' 
        });
      }
    }

    // For very large files, read only a chunk from the beginning
    const MAX_ROWS = req.query.limit ? parseInt(req.query.limit) : 10000; // Very conservative: 10k rows default
    const isLargeFile = fileSizeInMB > 50; // Lower threshold - treat as large if > 50MB
    
    let parseResult;
    
    if (usingExternalUrl) {
      // If loaded from URL, we already have fileContents
      // Parse with row limiting for large files
      console.log(`Parsing CSV from external URL...`);
      parseResult = Papa.parse(fileContents, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: false, // Disable auto-typing for large files to save memory
        worker: false,
        preview: MAX_ROWS, // Limit rows
        transformHeader: (header) => {
          return header ? header.trim() : '';
        },
      });
      
      console.log(`Parsed ${parseResult.data ? parseResult.data.length : 0} rows`);
    } else if (isLargeFile) {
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
