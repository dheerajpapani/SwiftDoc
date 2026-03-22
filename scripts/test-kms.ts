import { encryptData, decryptData } from "../src/lib/kms";
import dotenv from "dotenv";
import path from "path";

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

async function runKMSTest() {
    console.log("🚀 INITIALIZING AWS KMS ROUND-TRIP TEST...");

    const testString = "sk-ant-api03-test-key-12345-MASTERPIECE-SECURITY";
    console.log(`\n[1] ORIGINAL STRING:  ${testString}`);

    try {
        console.log("\n[2] ENCRYPTING DATA via AWS KMS...");
        const ciphertext = await encryptData(testString);
        console.log(`[+] CIPHERTEXT (B64): ${ciphertext.substring(0, 50)}...`);

        console.log("\n[3] DECRYPTING DATA via AWS KMS...");
        const decrypted = await decryptData(ciphertext);
        console.log(`[+] DECRYPTED STRING: ${decrypted}`);

        if (testString === decrypted) {
            console.log("\n✅ SUCCESS: Cryptographical Round-Trip Verified!");
            console.log("Your AWS KMS configuration is 100% operational.");
        } else {
            console.log("\n❌ FAILURE: Decrypted string does not match original.");
        }
    } catch (error: any) {
        console.error("\n❌ FATAL TEST ERROR:");
        console.error(error.message);
        if (error.name === "UnrecognizedClientException") {
            console.error("   Tip: Check your AWS_ACCESS_KEY_ID / SECRET_ACCESS_KEY in .env.local");
        } else if (error.name === "AccessDeniedException") {
            console.error("   Tip: Ensure your IAM user has 'kms:Encrypt' and 'kms:Decrypt' permissions.");
        }
    }
}

runKMSTest();
