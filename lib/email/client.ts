/**
 * Email Service Client (Resend)
 */

import { Resend } from "resend";
import { env } from "@/lib/env";
import { logEmailError } from "@/lib/logger";

let resendInstance: Resend | null = null;

export function getEmailClient(): Resend {
  if (resendInstance) {
    return resendInstance;
  }

  resendInstance = new Resend(env.RESEND_API_KEY);
  return resendInstance;
}

export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
  replyTo?: string;
}

export async function sendEmail(options: EmailOptions) {
  const resend = getEmailClient();

  try {
    const { data, error } = await resend.emails.send({
      from: options.from || env.RESEND_FROM_EMAIL,
      to: Array.isArray(options.to) ? options.to : [options.to],
      subject: options.subject,
      html: options.html,
      replyTo: options.replyTo,
    });

    if (error) {
      const errorObj = new Error(`Failed to send email: ${error.message}`);
      logEmailError(
        errorObj,
        Array.isArray(options.to) ? options.to.join(", ") : options.to,
        options.subject,
        { error }
      );
      throw errorObj;
    }

    return { success: true, data };
  } catch (error) {
    logEmailError(
      error,
      Array.isArray(options.to) ? options.to.join(", ") : options.to,
      options.subject
    );
    throw error;
  }
}
