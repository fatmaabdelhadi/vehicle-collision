# Deployment Guide for Large CSV Files

This project uses a 2.3GB CSV file which exceeds GitHub's 100MB file size limit. Here are your deployment options:

## Option 1: Use Git LFS (Recommended for Full Dataset)

Git LFS (Large File Storage) allows you to store large files in Git:

### Setup Git LFS:

1. Install Git LFS:
   ```bash
   git lfs install
   ```

2. Track the CSV file with LFS:
   ```bash
   git lfs track "public/data/*.csv"
   ```

3. Add and commit:
   ```bash
   git add .gitattributes
   git add public/data/integrated_cleaned_persons.csv
   git commit -m "Add CSV file with Git LFS"
   ```

4. Push to GitHub (Git LFS handles large files automatically)

**Note**: Make sure Vercel has Git LFS support enabled in your deployment settings.

## Option 2: Host CSV Externally (Recommended for Production)

Store your CSV file on external storage (AWS S3, Google Cloud Storage, etc.) and load it via URL:

### Steps:

1. Upload your CSV to cloud storage:
   - AWS S3
   - Google Cloud Storage
   - Azure Blob Storage
   - Or any public file hosting service

2. Get a public URL or signed URL to your CSV file

3. Set environment variable in Vercel:
   - Go to Vercel Dashboard → Your Project → Settings → Environment Variables
   - Add: `CSV_DATA_URL` = `https://your-bucket.s3.amazonaws.com/integrated_cleaned_persons.csv`

4. The API route will automatically use the external URL if the local file doesn't exist

### Benefits:
- Faster deployments (no large files in repo)
- Better performance (CDN hosting)
- Easier updates (just update the file, no redeploy)

## Option 3: Use a Sample Dataset for Demo

For demo purposes, create a smaller sample of your data:

1. Create a sample CSV with first 100k rows:
   ```bash
   head -n 100001 public/data/integrated_cleaned_persons.csv > public/data/sample_integrated_cleaned_persons.csv
   ```

2. Rename or update the API route to use the sample file

3. Commit the sample file (should be under 100MB)

## Current Setup

The API route (`pages/api/loadData.js`) supports both:
- Local files (if file exists in `public/data/integrated_cleaned_persons.csv`)
- External URLs (via `CSV_DATA_URL` environment variable)

It automatically checks for the local file first, then falls back to the external URL if configured.

## Vercel Deployment

1. Push your code to GitHub (excluding large CSV if using external storage)
2. Import project to Vercel
3. If using external URL, add `CSV_DATA_URL` environment variable
4. Deploy!

## Environment Variables

Add these in Vercel Dashboard → Settings → Environment Variables:
- `CSV_DATA_URL`: URL to your CSV file (if hosting externally)
- `NEXT_PUBLIC_MAPBOX_TOKEN`: Optional, for enhanced map visuals

