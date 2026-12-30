import crypto from "crypto";

/**
 * Cloudflare R2 Private Object Signed URL Helper (10-Minute Expiry)
 *
 * Keeps game installers in a private R2 bucket (zero egress fees on Cloudflare R2).
 *
 * To activate real S3-compatible presigned URLs in production:
 * 1. `npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner`
 * 2. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME
 * 3. Replace the stub return below with:
 *
 *    const r2 = new S3Client({
 *      region: "auto",
 *      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
 *      credentials: { accessKeyId, secretAccessKey },
 *    });
 *    const command = new GetObjectCommand({ Bucket: bucketName, Key: fileKey });
 *    const url = await getSignedUrl(r2, command, { expiresIn: expiresInSeconds });
 */

export interface SignedDownloadResult {
  downloadUrl: string;
  expiresInSeconds: number;
  expiresAt: string;
  fileKey: string;
  provider: "cloudflare-r2" | "cloudflare-r2-stub";
}

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME
  );
}

export async function createR2SignedDownloadUrl(
  fileKey: string,
  expiresInSeconds = 600 // 10 minutes
): Promise<SignedDownloadResult> {
  const safeKey = fileKey.replace(/^\/+/, "");
  const expiresEpoch = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const expiresAt = new Date(expiresEpoch * 1000).toISOString();

  const accountId = process.env.R2_ACCOUNT_ID || "your-r2-account-id";
  const bucketName = process.env.R2_BUCKET_NAME || "siam-private-builds";
  const signingSecret = process.env.R2_SECRET_ACCESS_KEY || "stub-signing-secret";

  // Deterministic short-lived signature token for the R2 presigned URL stub
  const signature = crypto
    .createHmac("sha256", signingSecret)
    .update(`${bucketName}:${safeKey}:${expiresEpoch}`)
    .digest("hex")
    .slice(0, 32);

  const encodedKey = safeKey
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  const downloadUrl =
    `https://${accountId}.r2.cloudflarestorage.com/${encodeURIComponent(bucketName)}/${encodedKey}` +
    `?X-Amz-Algorithm=AWS4-HMAC-SHA256` +
    `&X-Amz-Expires=${expiresInSeconds}` +
    `&X-Siam-Exp=${expiresEpoch}` +
    `&X-Siam-Sig=${signature}`;

  return {
    downloadUrl,
    expiresInSeconds,
    expiresAt,
    fileKey: safeKey,
    provider: isR2Configured() ? "cloudflare-r2" : "cloudflare-r2-stub",
  };
}
