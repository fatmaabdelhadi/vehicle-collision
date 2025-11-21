# Deployment Guide for Large CSV Files

⚠️ **Important**: This project uses a **2.5GB CSV file** which:
- Exceeds GitHub's 100MB file size limit
- **Exceeds GitHub's Git LFS 2GB per-file limit** (even Git LFS won't work!)

**You MUST use external storage** for this file size. Git LFS is not an option.

## ✅ Option 1: Host CSV Externally (REQUIRED for 2.5GB file)

Store your CSV file on external cloud storage and load it via URL:

### Quick Setup Steps:

1. **Upload your CSV to cloud storage:**
   - **AWS S3** (Recommended)
   - **Google Cloud Storage**
   - **Azure Blob Storage**
   - **Dropbox** (Public link)
   - Any file hosting service

2. **Make the file publicly accessible** and get the URL

3. **Set environment variable in Vercel:**
   - Go to Vercel Dashboard → Your Project → Settings → Environment Variables
   - Add: `CSV_DATA_URL` = `https://your-bucket.s3.amazonaws.com/integrated_cleaned_persons.csv`
   - Click "Save"

4. **The API route will automatically use the external URL** when the local file doesn't exist

### Example: AWS S3 Setup

1. Create an S3 bucket
2. Upload `integrated_cleaned_persons.csv` to the bucket
3. Make it public (or use signed URLs)
4. Get the public URL: `https://your-bucket.s3.amazonaws.com/integrated_cleaned_persons.csv`
5. Add to Vercel environment variables as `CSV_DATA_URL`

### Benefits:
- ✅ Works with files of any size
- ✅ Faster deployments (no large files in repo)
- ✅ Better performance (CDN hosting)
- ✅ Easier updates (update file without redeploying)

## Option 2: Use a Sample Dataset for Demo

For demo/testing purposes, you can use a smaller sample:

1. **Create a sample CSV** (first 100k rows):
   ```bash
   # On Linux/Mac:
   head -n 100001 public/data/integrated_cleaned_persons.csv > public/data/sample_integrated_cleaned_persons.csv
   
   # On Windows (PowerShell):
   Get-Content public/data/integrated_cleaned_persons.csv -Head 100001 | Set-Content public/data/sample_integrated_cleaned_persons.csv
   ```

2. **Update API route** to use the sample file (or commit the sample to Git)

3. **Use the sample file for GitHub/Vercel**, keep full file locally

## Current Setup

The API route (`pages/api/loadData.js`) **already supports external URLs**:

1. **First** checks for local file: `public/data/integrated_cleaned_persons.csv`
2. **If not found**, checks for `CSV_DATA_URL` environment variable
3. **Loads from external URL** automatically if configured

## Vercel Deployment Steps

1. **Push code to GitHub** (CSV file is ignored via `.gitignore`)
   ```bash
   git add .
   git commit -m "Vehicle Collisions Dashboard - ready for Vercel"
   git push -u origin main
   ```

2. **Import to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Select your GitHub repository

3. **Add Environment Variable:**
   - In Vercel project settings → Environment Variables
   - Add: `CSV_DATA_URL` = `https://your-cloud-storage-url.com/integrated_cleaned_persons.csv`

4. **Deploy!** Vercel will automatically use the external URL

## Environment Variables for Vercel

Add these in **Vercel Dashboard → Settings → Environment Variables**:

- **`CSV_DATA_URL`** (Required): Public URL to your CSV file
  - Example: `https://your-bucket.s3.amazonaws.com/integrated_cleaned_persons.csv`

- **`NEXT_PUBLIC_MAPBOX_TOKEN`** (Optional): For enhanced map visuals
  - Get token from: https://account.mapbox.com/

## Troubleshooting

### File Not Loading on Vercel?
- Check that `CSV_DATA_URL` environment variable is set correctly
- Verify the URL is publicly accessible
- Check Vercel function logs for errors

### Need Help Choosing Storage?
- **AWS S3**: Most popular, easy setup, pay-per-use
- **Google Drive**: Free option, share as public link
- **Dropbox**: Free option, get public link
- **GitHub Releases**: Not recommended for 2.5GB files
