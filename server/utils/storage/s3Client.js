import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import l from '../../common/logger.js';

const s3 = new S3Client({
  region: process.env.AWS_REGION ?? 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

export async function uploadToS3(
  bucketName,
  key,
  buffer,
  contentType = 'application/octet-stream'
) {
  const command = new PutObjectCommand({
    Bucket: bucketName || process.env.AWS_S3_BUCKET,
    Key: key,
    Body: buffer,
    ContentType: contentType,
  });

  await s3.send(command);
  l.info(`Uploaded to S3: ${key}`);
}
