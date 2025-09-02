import { NextRequest, NextResponse } from 'next/server';

interface ErrorData {
  message: string;
  stack?: string;
  componentStack?: string;
  errorId?: string;
  timestamp: string;
  url: string;
  userAgent: string;
  level: 'page' | 'component' | 'api' | 'media';
  userId?: string;
  sessionId?: string;
  buildId?: string;
  context?: Record<string, any>;
  endpoint?: string;
  method?: string;
  statusCode?: number;
  responseTime?: number;
  mediaType?: string;
  mediaUrl?: string;
  fileSize?: number;
}

export async function POST(request: NextRequest) {
  try {
    const errorData: ErrorData = await request.json();
    
    // Validate required fields
    if (!errorData.message || !errorData.timestamp || !errorData.level) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Client Error Logged:', {
        level: errorData.level,
        message: errorData.message,
        url: errorData.url,
        timestamp: errorData.timestamp,
        errorId: errorData.errorId,
        context: errorData.context
      });
    }

    // In production, you would send this to your monitoring service
    // Examples:
    // - Sentry: Sentry.captureException(new Error(errorData.message), { extra: errorData })
    // - LogRocket: LogRocket.captureException(new Error(errorData.message))
    // - Custom logging service: await logToService(errorData)
    
    // For now, we'll store in a simple log format
    await logErrorToService(errorData);

    return NextResponse.json({ success: true, errorId: errorData.errorId });
  } catch (error) {
    console.error('Failed to process error log:', error);
    return NextResponse.json(
      { error: 'Failed to process error log' },
      { status: 500 }
    );
  }
}

async function logErrorToService(errorData: ErrorData) {
  // This is where you would integrate with your actual monitoring service
  // For demonstration, we'll just log to console and could store in database
  
  const logEntry = {
    timestamp: errorData.timestamp,
    level: errorData.level,
    message: errorData.message,
    errorId: errorData.errorId,
    url: errorData.url,
    userAgent: errorData.userAgent,
    userId: errorData.userId,
    sessionId: errorData.sessionId,
    buildId: errorData.buildId,
    stack: errorData.stack,
    context: errorData.context,
    // API-specific fields
    endpoint: errorData.endpoint,
    method: errorData.method,
    statusCode: errorData.statusCode,
    responseTime: errorData.responseTime,
    // Media-specific fields
    mediaType: errorData.mediaType,
    mediaUrl: errorData.mediaUrl,
    fileSize: errorData.fileSize
  };

  // Log to console (in production, send to your monitoring service)
  console.error('Error logged:', logEntry);

  // Example integrations:
  
  // Sentry
  // if (process.env.SENTRY_DSN) {
  //   const Sentry = require('@sentry/node');
  //   Sentry.captureException(new Error(errorData.message), {
  //     tags: {
  //       level: errorData.level,
  //       errorId: errorData.errorId
  //     },
  //     extra: logEntry
  //   });
  // }

  // Custom webhook
  // if (process.env.ERROR_WEBHOOK_URL) {
  //   await fetch(process.env.ERROR_WEBHOOK_URL, {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify(logEntry)
  //   });
  // }

  // Database storage (if you have error logging table)
  // if (process.env.DATABASE_URL) {
  //   await storeErrorInDatabase(logEntry);
  // }
}