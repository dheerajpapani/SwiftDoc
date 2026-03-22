import { marked } from 'marked';
import HTMLToDOCX from 'html-to-docx';

export interface ExportOptions {
  title?: string;
  margins?: { top: number; right: number; bottom: number; left: number };
}

export class ExportEngine {
  /**
   * Translates Markdown string into an HTML string.
   */
  static async markdownToHtml(markdown: string): Promise<string> {
    // marked.parse returns a string or Promise depending on config, usually string in sync mode
    const html = await marked.parse(markdown);

    // Wrap in standard HTML body for proper rendering
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            h1, h2, h3 { color: #111; }
            table { border-collapse: collapse; width: 100%; margin: 1em 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f4f4f4; }
            code { background-color: #f4f4f4; padding: 2px 4px; border-radius: 4px; }
            pre { background-color: #f4f4f4; padding: 1em; border-radius: 4px; overflow-x: auto; }
          </style>
        </head>
        <body>
          ${html}
        </body>
      </html>
    `;
  }

  /**
   * Converts Markdown to a DOCX Buffer.
   * This Buffer can be saved to file or sent as an HTTP response.
   */
  static async exportToDocx(markdown: string, options?: ExportOptions): Promise<Buffer> {
    const html = await this.markdownToHtml(markdown);

    const docxBuffer = await HTMLToDOCX(html, null, {
      table: { row: { cantSplit: true } },
      footer: true,
      pageNumber: true,
      title: options?.title || 'Document Export',
      margins: options?.margins || { top: 1440, right: 1440, bottom: 1440, left: 1440 } // 1 inch
    });

    return docxBuffer as unknown as Buffer;
  }

  /**
   * Converts Markdown to a PDF Buffer.
   * In a production environment, this should offload to an AWS Lambda running Puppeteer.
   * For MVP: We define the interface. Implementation will depend on the deployment target.
   */
  static async exportToPdf(markdown: string): Promise<Buffer> {
    // Note: Puppeteer is omitted here for lightweight MVP, but this is the hook.
    // Replace with a fetch to an AWS Lambda API endpoint:
    // const response = await fetch('https://[lambda-url]/render-pdf', { body: html });
    // return response.buffer();

    throw new Error('PDF export requires AWS Lambda rendering pipeline setup (Phase 5). Interface is ready.');
  }
}
