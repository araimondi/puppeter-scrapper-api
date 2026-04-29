import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';

const sqs = new SQSClient({ region: process.env.AWS_REGION || 'us-east-1' });
const SQS_QUEUE_URL = process.env.SQS_QUEUE_URL;

export async function enqueueTask(payload) {
  const command = new SendMessageCommand({
    QueueUrl: SQS_QUEUE_URL,
    MessageBody: JSON.stringify(payload),
  });

  await sqs.send(command);
}
