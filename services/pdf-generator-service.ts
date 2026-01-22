/**
 * PDF Generator Service
 * Handles PDF generation for certificates and reports
 */

import puppeteer from 'puppeteer';

export interface PDFGenerationOptions {
  html: string;
  filename?: string;
  format?: 'A4' | 'A3' | 'Letter';
  orientation?: 'portrait' | 'landscape';
  margin?: {
    top?: string;
    right?: string;
    bottom?: string;
    left?: string;
  };
}

export interface PDFResult {
  success: boolean;
  buffer?: Buffer;
  filename?: string;
  error?: string;
}

class PDFGeneratorService {
  private browser: any = null;

  /**
   * Initialize browser instance
   */
  private async initializeBrowser() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
    }
    return this.browser;
  }

  /**
   * Generate PDF from HTML content
   */
  async generatePDF(options: PDFGenerationOptions): Promise<PDFResult> {
    let page = null;
    
    try {
      const browser = await this.initializeBrowser();
      page = await browser.newPage();

      // Set content
      await page.setContent(options.html, {
        waitUntil: 'networkidle0'
      });

      // Generate PDF
      const pdfBuffer = await page.pdf({
        format: options.format || 'A4',
        landscape: options.orientation === 'landscape',
        margin: options.margin || {
          top: '20px',
          right: '20px',
          bottom: '20px',
          left: '20px'
        },
        printBackground: true
      });

      return {
        success: true,
        buffer: pdfBuffer,
        filename: options.filename
      };

    } catch (error) {
      console.error('PDF generation error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'PDF generation failed'
      };
    } finally {
      if (page) {
        await page.close();
      }
    }
  }

  /**
   * Generate certificate PDF
   */
  async generateCertificate(
    studentName: string,
    rollNumber: string,
    examName: string,
    score: number,
    totalMarks: number
  ): Promise<PDFResult> {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Certificate</title>
        <style>
          body {
            font-family: 'Arial', sans-serif;
            margin: 0;
            padding: 40px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
          }
          .certificate {
            background: white;
            padding: 60px;
            border-radius: 15px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            text-align: center;
            max-width: 800px;
            margin: 0 auto;
          }
          .header {
            border-bottom: 3px solid #667eea;
            padding-bottom: 30px;
            margin-bottom: 40px;
          }
          .title {
            font-size: 36px;
            font-weight: bold;
            color: #333;
            margin-bottom: 10px;
          }
          .subtitle {
            font-size: 18px;
            color: #666;
          }
          .content {
            margin: 40px 0;
          }
          .student-name {
            font-size: 28px;
            font-weight: bold;
            color: #667eea;
            margin: 20px 0;
          }
          .details {
            font-size: 16px;
            color: #555;
            line-height: 1.6;
          }
          .score {
            font-size: 24px;
            font-weight: bold;
            color: #28a745;
            margin: 30px 0;
          }
          .footer {
            margin-top: 50px;
            padding-top: 30px;
            border-top: 2px solid #eee;
            font-size: 14px;
            color: #888;
          }
        </style>
      </head>
      <body>
        <div class="certificate">
          <div class="header">
            <div class="title">CERTIFICATE OF ACHIEVEMENT</div>
            <div class="subtitle">Trident Academy</div>
          </div>
          
          <div class="content">
            <p class="details">This is to certify that</p>
            <div class="student-name">${studentName}</div>
            <p class="details">Roll Number: ${rollNumber}</p>
            <p class="details">has successfully completed</p>
            <div class="student-name">${examName}</div>
            
            <div class="score">
              Score: ${score} / ${totalMarks}
              <br>
              Percentage: ${Math.round((score / totalMarks) * 100)}%
            </div>
          </div>
          
          <div class="footer">
            <p>Generated on ${new Date().toLocaleDateString()}</p>
            <p>Trident Academy - Excellence in Education</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.generatePDF({
      html,
      filename: `certificate_${rollNumber}_${Date.now()}.pdf`,
      format: 'A4',
      orientation: 'landscape'
    });
  }

  /**
   * Close browser instance
   */
  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

// Export singleton instance
export const pdfGenerator = new PDFGeneratorService();

// Export wrapper function for backward compatibility
export const generateCertificatePDF = async (
  studentName: string,
  instituteName: string,
  course: string
): Promise<Buffer> => {
  const result = await pdfGenerator.generateCertificate(
    studentName,
    'N/A', // rollNumber - using placeholder
    `${course} Course at ${instituteName}`, // examName
    100, // score - using placeholder
    100  // totalMarks - using placeholder
  );
  
  if (result.success && result.buffer) {
    return result.buffer;
  } else {
    throw new Error(result.error || 'Failed to generate PDF');
  }
};