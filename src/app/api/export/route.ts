import { NextRequest, NextResponse } from "next/server";
import { withRateLimit } from "@/lib/withRateLimit";
import { uploadToS3, getPresignedDownloadUrl } from "@/lib/s3";
import { logAudit } from "@/lib/audit";
import generateDocx from "html-to-docx";
import PDFDocument from "pdfkit";
import { marked } from "marked";

export const POST = withRateLimit(async (req: NextRequest) => {
    try {
        const email = req.headers.get('x-user-email') || 'Unknown';
        const { documentId, format, content, title } = await req.json();

        if (!content || !format) {
            return NextResponse.json({ error: "Content and format are required" }, { status: 400 });
        }

        const timestamp = Date.now();
        const fileName = `${title.replace(/\s+/g, "_")}_${timestamp}.${format}`;
        const s3Key = `exports/${documentId}/${fileName}`;

        let buffer: Buffer;
        let contentType: string;

        if (format === "docx") {
            const htmlContent = await marked.parse(content);
            const docxBuffer = await generateDocx(htmlContent, null, {
                title: title,
                orientation: "portrait",
                margins: { top: 720, right: 720, bottom: 720, left: 720 },
            });
            buffer = Buffer.from(docxBuffer as ArrayBuffer);
            contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        } else if (format === "pdf") {
            buffer = await new Promise<Buffer>((resolve, reject) => {
                const doc = new PDFDocument();
                const chunks: Buffer[] = [];
                doc.on("data", (chunk) => chunks.push(chunk));
                doc.on("end", () => resolve(Buffer.concat(chunks)));
                doc.on("error", reject);

                doc.fontSize(20).text(title || "SwiftDoc Export", { align: "center" }).moveDown();
                doc.fontSize(12).text(content);
                doc.end();
            });
            contentType = "application/pdf";
        } else {
            return NextResponse.json({ error: "Unsupported format" }, { status: 400 });
        }

        // Upload to S3
        await uploadToS3(s3Key, buffer, contentType);

        // Get Presigned URL
        const downloadUrl = await getPresignedDownloadUrl(s3Key, 900); // 15 minutes

        logAudit({
            userId: email,
            action: 'DOCUMENT_EXPORT',
            status: 'SUCCESS',
            metadata: { documentId, format }
        });

        return NextResponse.json({ downloadUrl, fileName });
    } catch (error: any) {
        console.error("Export Error:", error);
        return NextResponse.json({ error: error.message || "Failed to export document" }, { status: 500 });
    }
});
