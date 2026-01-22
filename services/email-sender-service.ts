/**
 * Email Sender Service
 * Handles email sending functionality for the application
 */

import FormData from 'form-data';

export interface EmailResult {
  success: boolean;
  message: string;
  messageId?: string;
  error?: string;
}

export interface EmailOptions {
  to: string;
  subject: string;
  html?: string;
  text?: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType?: string;
  }>;
}

class EmailSenderService {
  private readonly apiKey: string;
  private readonly domain: string;
  private readonly fromEmail: string;

  constructor() {
    this.apiKey = process.env.MAILGUN_API_KEY || '';
    this.domain = process.env.MAILGUN_DOMAIN || '';
    this.fromEmail = process.env.FROM_EMAIL || 'noreply@tridentacademy.co.in';
  }

  /**
   * Send email using Mailgun API
   */
  async sendEmail(options: EmailOptions): Promise<EmailResult> {
    try {
      if (!this.apiKey || !this.domain) {
        throw new Error('Email service not configured properly');
      }

      const form = new FormData();
      form.append('from', this.fromEmail);
      form.append('to', options.to);
      form.append('subject', options.subject);
      
      if (options.html) {
        form.append('html', options.html);
      }
      
      if (options.text) {
        form.append('text', options.text);
      }

      // Add attachments if provided
      if (options.attachments) {
        options.attachments.forEach((attachment, index) => {
          form.append(`attachment[${index}]`, attachment.content, {
            filename: attachment.filename,
            contentType: attachment.contentType || 'application/octet-stream'
          });
        });
      }

      const response = await fetch(`https://api.mailgun.net/v3/${this.domain}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(`api:${this.apiKey}`).toString('base64')}`,
          ...form.getHeaders()
        },
        body: form as any
      });

      const result = await response.json();

      if (response.ok) {
        return {
          success: true,
          message: 'Email sent successfully',
          messageId: result.id
        };
      } else {
        throw new Error(result.message || 'Failed to send email');
      }

    } catch (error) {
      console.error('Email sending error:', error);
      return {
        success: false,
        message: 'Failed to send email',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Send simple text email
   */
  async sendTextEmail(to: string, subject: string, text: string): Promise<EmailResult> {
    return this.sendEmail({ to, subject, text });
  }

  /**
   * Send HTML email
   */
  async sendHtmlEmail(to: string, subject: string, html: string): Promise<EmailResult> {
    return this.sendEmail({ to, subject, html });
  }

  /**
   * Send email with PDF attachment
   */
  async sendEmailWithPDF(
    to: string, 
    subject: string, 
    html: string, 
    pdfBuffer: Buffer, 
    pdfFilename: string
  ): Promise<EmailResult> {
    return this.sendEmail({
      to,
      subject,
      html,
      attachments: [{
        filename: pdfFilename,
        content: pdfBuffer,
        contentType: 'application/pdf'
      }]
    });
  }
  /**
   * Send exam completion email to student
   */
  async sendExamCompletionEmail(
    studentId: string, 
    studentName: string, 
    collegeName: string, 
    branch: string
  ): Promise<string> {
    try {
      const subject = 'Exam Completion Confirmation';
      const html = `
        <h2>Exam Completion Confirmation</h2>
        <p>Dear ${studentName},</p>
        <p>Your exam has been successfully submitted.</p>
        <p><strong>Details:</strong></p>
        <ul>
          <li>Student ID: ${studentId}</li>
          <li>College: ${collegeName}</li>
          <li>Branch: ${branch}</li>
        </ul>
        <p>Thank you for participating.</p>
        <p>Best regards,<br>Trident Academy</p>
      `;

      // Assuming student email can be derived from studentId or stored elsewhere
      // For now, using a placeholder - this should be updated based on your data structure
      const studentEmail = `${studentId}@student.edu`; // This needs to be updated with actual email logic
      
      const result = await this.sendHtmlEmail(studentEmail, subject, html);
      
      return result.success ? '1' : '2'; // Return '1' for success, '2' for failure
    } catch (error) {
      console.error('Error sending exam completion email:', error);
      return '2'; // Return '2' for failure
    }
  }
}

// Export singleton instance
export const emailSender = new EmailSenderService();

// Export the exam completion function for backward compatibility
export const sendExamCompletionEmail = (
  studentId: string, 
  studentName: string, 
  collegeName: string, 
  branch: string
): Promise<string> => {
  return emailSender.sendExamCompletionEmail(studentId, studentName, collegeName, branch);
};