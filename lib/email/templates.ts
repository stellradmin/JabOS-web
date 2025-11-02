/**
 * Email Templates
 */

export interface WelcomeEmailData {
  userName: string;
  organizationName: string;
  loginUrl: string;
}

export function welcomeEmail(data: WelcomeEmailData): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to ${data.organizationName}</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #000; border-bottom: 3px solid #f59e0b; padding-bottom: 10px;">Welcome to ${data.organizationName}!</h1>

        <p>Hi ${data.userName},</p>

        <p>Welcome to ${data.organizationName}! Your account has been created successfully.</p>

        <p>You can now access your gym dashboard, book classes, log workouts, and connect with other members.</p>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.loginUrl}" style="background-color: #f59e0b; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">
            Go to Dashboard
          </a>
        </div>

        <p>Need help getting started? Check out our guide or contact your gym administrator.</p>

        <p style="color: #666; font-size: 14px; border-top: 1px solid #eee; margin-top: 30px; padding-top: 20px;">
          This email was sent by JabOS on behalf of ${data.organizationName}.
        </p>
      </body>
    </html>
  `;
}

export interface ClassReminderEmailData {
  userName: string;
  className: string;
  classDate: string;
  classTime: string;
  gymName: string;
  cancelUrl: string;
}

export function classReminderEmail(data: ClassReminderEmailData): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Class Reminder</title>
      </head>
      <body style="font-family: sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #000;">Class Reminder</h1>

        <p>Hi ${data.userName},</p>

        <p>This is a reminder that you're booked for <strong>${data.className}</strong> at ${data.gymName}.</p>

        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 5px 0;"><strong>Class:</strong> ${data.className}</p>
          <p style="margin: 5px 0;"><strong>Date:</strong> ${data.classDate}</p>
          <p style="margin: 5px 0;"><strong>Time:</strong> ${data.classTime}</p>
        </div>

        <p>See you there!</p>

        <p style="font-size: 14px; color: #666;">
          <a href="${data.cancelUrl}" style="color: #dc2626;">Cancel this booking</a>
        </p>
      </body>
    </html>
  `;
}

export interface PasswordResetEmailData {
  userName: string;
  resetUrl: string;
}

export function passwordResetEmail(data: PasswordResetEmailData): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Reset Your Password</title>
      </head>
      <body style="font-family: sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #000;">Reset Your Password</h1>

        <p>Hi ${data.userName},</p>

        <p>We received a request to reset your password. Click the button below to create a new password:</p>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.resetUrl}" style="background-color: #000; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">
            Reset Password
          </a>
        </div>

        <p style="color: #dc2626; font-size: 14px;">This link will expire in 1 hour.</p>

        <p style="color: #666; font-size: 14px;">If you didn't request this, you can safely ignore this email.</p>
      </body>
    </html>
  `;
}

export interface SparringRequestEmailData {
  recipientName: string;
  requesterName: string;
  requesterExperience: string;
  requesterWeightClass: string;
  preferredDate: string;
  notes: string;
  viewUrl: string;
  gymName: string;
}

export function sparringRequestEmail(data: SparringRequestEmailData): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>New Sparring Request</title>
      </head>
      <body style="font-family: sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #000; border-bottom: 3px solid #f59e0b; padding-bottom: 10px;">New Sparring Request</h1>

        <p>Hi ${data.recipientName},</p>

        <p><strong>${data.requesterName}</strong> would like to spar with you at ${data.gymName}.</p>

        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 5px 0;"><strong>Member:</strong> ${data.requesterName}</p>
          <p style="margin: 5px 0;"><strong>Experience:</strong> ${data.requesterExperience}</p>
          <p style="margin: 5px 0;"><strong>Weight Class:</strong> ${data.requesterWeightClass}</p>
          <p style="margin: 5px 0;"><strong>Preferred Date:</strong> ${data.preferredDate}</p>
          ${data.notes ? `<p style="margin: 10px 0;"><strong>Message:</strong> ${data.notes}</p>` : ''}
        </div>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.viewUrl}" style="background-color: #f59e0b; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">
            View Request & Respond
          </a>
        </div>

        <p style="color: #666; font-size: 14px;">
          You can accept or decline this request from your dashboard.
        </p>
      </body>
    </html>
  `;
}

export interface PaymentFailedEmailData {
  ownerName: string;
  gymName: string;
  amount: string;
  invoiceUrl: string;
  lastFour: string;
  nextRetry: string;
}

export function paymentFailedEmail(data: PaymentFailedEmailData): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Payment Failed</title>
      </head>
      <body style="font-family: sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #dc2626; border-bottom: 3px solid #dc2626; padding-bottom: 10px;">Payment Failed</h1>

        <p>Hi ${data.ownerName},</p>

        <p>We were unable to process the payment for your ${data.gymName} subscription.</p>

        <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 20px; margin: 20px 0;">
          <p style="margin: 5px 0;"><strong>Amount:</strong> ${data.amount}</p>
          <p style="margin: 5px 0;"><strong>Card ending in:</strong> ${data.lastFour}</p>
          <p style="margin: 5px 0;"><strong>Next retry:</strong> ${data.nextRetry}</p>
        </div>

        <p><strong>What happens next?</strong></p>
        <ul>
          <li>We'll automatically retry the payment on ${data.nextRetry}</li>
          <li>Your subscription remains active during the retry period</li>
          <li>You can update your payment method to avoid service interruption</li>
        </ul>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.invoiceUrl}" style="background-color: #dc2626; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">
            Update Payment Method
          </a>
        </div>

        <p style="color: #666; font-size: 14px;">
          If you have any questions, please contact our support team.
        </p>

        <p style="color: #666; font-size: 14px; border-top: 1px solid #eee; margin-top: 30px; padding-top: 20px;">
          This is an automated notification from JabOS.
        </p>
      </body>
    </html>
  `;
}
