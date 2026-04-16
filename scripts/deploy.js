import dotenv from 'dotenv';
import { execSync } from 'child_process';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { CloudFrontClient, CreateInvalidationCommand } from '@aws-sdk/client-cloudfront';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

dotenv.config({ path: `.env.${process.env.NODE_ENV}` });

const {
  AWS_REGION,
  AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY,
  STAGING_BUCKET_NAME,
  PROD_BUCKET_NAME,
  STAGING_DISTRIBUTION_ID,
  PROD_DISTRIBUTION_ID
} = process.env;

const s3Client = new S3Client({
  region: AWS_REGION,
  credentials: {
    accessKeyId: AWS_ACCESS_KEY_ID,
    secretAccessKey: AWS_SECRET_ACCESS_KEY
  }
});

const cloudFrontClient = new CloudFrontClient({
  region: AWS_REGION,
  credentials: {
    accessKeyId: AWS_ACCESS_KEY_ID,
    secretAccessKey: AWS_SECRET_ACCESS_KEY
  }
});

async function deployToS3(environment) {
  const bucketName = environment === 'production' ? PROD_BUCKET_NAME : STAGING_BUCKET_NAME;
  const distributionId = environment === 'production' ? PROD_DISTRIBUTION_ID : STAGING_DISTRIBUTION_ID;

  console.log(`Deploying to ${environment}...`);

  try {
    // Build the application
    execSync(`npm run build:${environment}`, { stdio: 'inherit' });

    // Upload files to S3
    const distPath = join(process.cwd(), 'dist');
    const files = readdirSync(distPath, { recursive: true });

    for (const file of files) {
      const filePath = join(distPath, file);
      const fileContent = readFileSync(filePath);
      const contentType = getContentType(file);

      await s3Client.send(new PutObjectCommand({
        Bucket: bucketName,
        Key: file,
        Body: fileContent,
        ContentType: contentType,
        CacheControl: getCacheControl(file)
      }));

      console.log(`Uploaded ${file}`);
    }

    // Invalidate CloudFront cache
    await cloudFrontClient.send(new CreateInvalidationCommand({
      DistributionId: distributionId,
      InvalidationBatch: {
        CallerReference: String(new Date().getTime()),
        Paths: {
          Quantity: 1,
          Items: ['/*']
        }
      }
    }));

    console.log('CloudFront cache invalidated');
    console.log(`Deployment to ${environment} complete!`);

  } catch (error) {
    console.error('Deployment failed:', error);
    process.exit(1);
  }
}

function getContentType(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  const contentTypes = {
    html: 'text/html',
    css: 'text/css',
    js: 'application/javascript',
    json: 'application/json',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
    svg: 'image/svg+xml',
    ico: 'image/x-icon'
  };
  return contentTypes[ext] || 'application/octet-stream';
}

function getCacheControl(filename) {
  if (filename.includes('index.html')) {
    return 'no-cache';
  }
  if (filename.match(/\.(js|css|png|jpg|jpeg|gif|ico)$/)) {
    return 'public, max-age=31536000, immutable';
  }
  return 'public, max-age=0, must-revalidate';
}

// Run deployment
const environment = process.argv[2];
if (!environment || !['staging', 'production'].includes(environment)) {
  console.error('Please specify environment: staging or production');
  process.exit(1);
}

deployToS3(environment); 