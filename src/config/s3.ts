import { S3Client } from "@aws-sdk/client-s3";
import { env } from "./env";

export const isS3Configured = Boolean(env.awsRegion && env.awsBucket && env.awsAccessKeyId && env.awsSecretAccessKey);
export const s3 = new S3Client({
  region: env.awsRegion || "us-east-1",
  credentials: isS3Configured ? { accessKeyId: env.awsAccessKeyId!, secretAccessKey: env.awsSecretAccessKey! } : undefined
});
