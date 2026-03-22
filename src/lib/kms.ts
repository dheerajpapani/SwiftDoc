import { KMSClient, EncryptCommand, DecryptCommand } from "@aws-sdk/client-kms";

const region = process.env.NEXT_PUBLIC_AWS_REGION || "ap-south-2";
const kmsKeyId = process.env.AWS_KMS_KEY_ID;

const kmsClient = new KMSClient({ region });

/**
 * Encrypts a string using AWS KMS and returns a Base64 encoded ciphertext.
 */
export async function encryptData(text: string): Promise<string> {
    if (!kmsKeyId) {
        throw new Error("AWS_KMS_KEY_ID is not defined in environment variables.");
    }

    const command = new EncryptCommand({
        KeyId: kmsKeyId,
        Plaintext: Buffer.from(text),
    });

    const { CiphertextBlob } = await kmsClient.send(command);

    if (!CiphertextBlob) {
        throw new Error("KMS Encryption failed: No ciphertext blob returned.");
    }

    // Convert Uint8Array to Base64 string for storage in DynamoDB
    return Buffer.from(CiphertextBlob).toString("base64");
}

/**
 * Decrypts a Base64 encoded ciphertext using AWS KMS and returns the original string.
 */
export async function decryptData(base64Ciphertext: string): Promise<string> {
    const ciphertextBlob = Buffer.from(base64Ciphertext, "base64");

    const command = new DecryptCommand({
        CiphertextBlob: ciphertextBlob,
    });

    const { Plaintext } = await kmsClient.send(command);

    if (!Plaintext) {
        throw new Error("KMS Decryption failed: No plaintext returned.");
    }

    return Buffer.from(Plaintext).toString();
}
