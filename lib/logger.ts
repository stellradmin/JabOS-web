/**
 * Centralized Logging Utility
 * Uses Sentry in production, console in development
 */

import * as Sentry from "@sentry/nextjs";

type LogLevel = "info" | "warn" | "error" | "debug";

interface LogContext {
  [key: string]: any;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === "development";
  private isProduction = process.env.NODE_ENV === "production";

  /**
   * Log informational message
   */
  info(message: string, context?: LogContext) {
    if (this.isDevelopment) {
      console.log(`[INFO] ${message}`, context || "");
    }

    if (this.isProduction) {
      Sentry.addBreadcrumb({
        message,
        level: "info",
        data: context,
      });
    }
  }

  /**
   * Log warning message
   */
  warn(message: string, context?: LogContext) {
    if (this.isDevelopment) {
      console.warn(`[WARN] ${message}`, context || "");
    }

    if (this.isProduction) {
      Sentry.captureMessage(message, {
        level: "warning",
        extra: context,
      });
    }
  }

  /**
   * Log error with full context
   */
  error(error: Error | string, context?: LogContext) {
    const errorObj = typeof error === "string" ? new Error(error) : error;

    if (this.isDevelopment) {
      console.error(`[ERROR] ${errorObj.message}`, {
        error: errorObj,
        ...context,
      });
    }

    if (this.isProduction) {
      Sentry.captureException(errorObj, {
        extra: context,
      });
    }
  }

  /**
   * Log debug information (development only)
   */
  debug(message: string, context?: LogContext) {
    if (this.isDevelopment) {
      console.debug(`[DEBUG] ${message}`, context || "");
    }
  }

  /**
   * Set user context for error tracking
   */
  setUser(user: {
    id: string;
    email?: string;
    username?: string;
    organizationId?: string;
  }) {
    if (this.isProduction) {
      Sentry.setUser({
        id: user.id,
        email: user.email,
        username: user.username,
        organizationId: user.organizationId,
      });
    }
  }

  /**
   * Clear user context
   */
  clearUser() {
    if (this.isProduction) {
      Sentry.setUser(null);
    }
  }

  /**
   * Add custom context to error reports
   */
  setContext(key: string, context: LogContext) {
    if (this.isProduction) {
      Sentry.setContext(key, context);
    }
  }

  /**
   * Add tags for filtering in Sentry
   */
  setTag(key: string, value: string) {
    if (this.isProduction) {
      Sentry.setTag(key, value);
    }
  }
}

// Export singleton instance
export const logger = new Logger();

// Helper function for API route error logging
export function logApiError(
  error: Error | unknown,
  endpoint: string,
  context?: LogContext
) {
  const errorObj =
    error instanceof Error ? error : new Error(String(error));

  logger.error(errorObj, {
    endpoint,
    ...context,
  });
}

// Helper function for server action error logging
export function logServerActionError(
  error: Error | unknown,
  action: string,
  userId?: string,
  context?: LogContext
) {
  const errorObj =
    error instanceof Error ? error : new Error(String(error));

  logger.error(errorObj, {
    action,
    userId,
    ...context,
  });
}

// Helper function for email sending errors
export function logEmailError(
  error: Error | unknown,
  recipient: string,
  template: string,
  context?: LogContext
) {
  const errorObj =
    error instanceof Error ? error : new Error(String(error));

  logger.error(errorObj, {
    emailRecipient: recipient,
    emailTemplate: template,
    ...context,
  });
}
