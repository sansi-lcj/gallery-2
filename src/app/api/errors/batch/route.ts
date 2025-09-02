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
}

interface BatchErrorRequest {
  errors: ErrorData[];
}

export async function POST(request: NextRequest) {
  try {
    const { errors }: BatchErrorRequest = await request.json();
    
    if (!Array.isArray(errors) || errors.length === 0) {
      return NextResponse.json(
        { error: 'Invalid errors array' },
        { status: 400 }
      );
    }

    // Validate each error
    const validErrors = errors.filter(error => 
      error.message && error.timestamp && error.level
    );

    if (validErrors.length === 0) {
      return NextResponse.json(
        { error: 'No valid errors found' },
        { status: 400 }
      );
    }

    // Process errors in batches to avoid overwhelming the monitoring service
    const batchSize = 10;
    const results = [];

    for (let i = 0; i < validErrors.length; i += batchSize) {
      const batch = validErrors.slice(i, i + batchSize);
      
      try {
        await processBatch(batch);
        results.push({ 
          batch: Math.floor(i / batchSize) + 1, 
          processed: batch.length, 
          success: true 
        });
      } catch (error) {
        console.error(`Failed to process batch ${Math.floor(i / batchSize) + 1}:`, error);
        results.push({ 
          batch: Math.floor(i / batchSize) + 1, 
          processed: 0, 
          success: false,
          error: (error as Error).message
        });
      }
    }

    const totalProcessed = results.reduce((sum, result) => 
      sum + (result.success ? result.processed : 0), 0
    );

    return NextResponse.json({ 
      success: true, 
      totalErrors: validErrors.length,
      totalProcessed,
      batches: results
    });
  } catch (error) {
    console.error('Failed to process batch error log:', error);
    return NextResponse.json(
      { error: 'Failed to process batch error log' },
      { status: 500 }
    );
  }
}

async function processBatch(errors: ErrorData[]) {
  // Log batch info
  console.log(`Processing batch of ${errors.length} errors`);

  // Group errors by type for better analysis
  const errorsByType = errors.reduce((acc, error) => {
    if (!acc[error.level]) {
      acc[error.level] = [];
    }
    acc[error.level].push(error);
    return acc;
  }, {} as Record<string, ErrorData[]>);

  // Log summary
  Object.entries(errorsByType).forEach(([level, levelErrors]) => {
    console.log(`${level.toUpperCase()} errors: ${levelErrors.length}`);
  });

  // Process each error (in production, send to monitoring service)
  for (const error of errors) {
    await logErrorToService(error);
  }
}

async function logErrorToService(errorData: ErrorData) {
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
    context: errorData.context
  };

  // In development, just log to console
  if (process.env.NODE_ENV === 'development') {
    console.error('Batch error logged:', logEntry);
    return;
  }

  // In production, send to your monitoring service
  // This is where you would integrate with services like:
  // - Sentry
  // - LogRocket  
  // - DataDog
  // - Custom logging service
  // - Database storage

  // Example implementations:
  
  // Sentry batch processing
  // if (process.env.SENTRY_DSN) {
  //   const Sentry = require('@sentry/node');
  //   Sentry.captureException(new Error(errorData.message), {
  //     tags: { level: errorData.level, batch: true },
  //     extra: logEntry
  //   });
  // }

  // Custom webhook with retry logic
  // if (process.env.ERROR_WEBHOOK_URL) {
  //   let retries = 3;
  //   while (retries > 0) {
  //     try {
  //       await fetch(process.env.ERROR_WEBHOOK_URL, {
  //         method: 'POST',
  //         headers: { 'Content-Type': 'application/json' },
  //         body: JSON.stringify(logEntry),
  //         signal: AbortSignal.timeout(5000) // 5 second timeout
  //       });
  //       break;
  //     } catch (error) {
  //       retries--;
  //       if (retries === 0) throw error;
  //       await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second before retry
  //     }
  //   }
  // }
}