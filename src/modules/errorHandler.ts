/**
 * Sistema Avanzado de Manejo de Errores y Resiliencia
 * Implementa reintentos con backoff exponencial, validación y logging
 */

export interface RetryConfig {
  maxRetries: number;
  initialDelay: number; // ms
  maxDelay: number; // ms
  backoffMultiplier: number;
  retryableErrors?: string[];
}

export interface ErrorContext {
  operation: string;
  timestamp: number;
  error: any;
  retryCount?: number;
  metadata?: Record<string, any>;
}

export class ResilientError extends Error {
  constructor(
    message: string,
    public code: string,
    public isRetryable: boolean = false,
    public context?: ErrorContext
  ) {
    super(message);
    this.name = 'ResilientError';
  }
}

export class ErrorHandler {
  private errorLog: ErrorContext[] = [];
  private readonly defaultRetryConfig: RetryConfig = {
    maxRetries: 3,
    initialDelay: 1000,
    maxDelay: 30000,
    backoffMultiplier: 2,
    retryableErrors: [
      'NETWORK_ERROR',
      'TIMEOUT',
      'RATE_LIMIT',
      'TEMPORARY_FAILURE',
      'CONNECTION_RESET'
    ]
  };

  constructor(private config?: Partial<RetryConfig>) {
    this.config = { ...this.defaultRetryConfig, ...config };
  }

  /**
   * Ejecuta una operación con reintentos automáticos
   */
  async withRetry<T>(
    operation: () => Promise<T>,
    operationName: string,
    customConfig?: Partial<RetryConfig>
  ): Promise<T> {
    const config = { ...this.config, ...customConfig } as RetryConfig;
    let lastError: any;
    let delay = config.initialDelay;

    for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
      try {
        console.log(`[${operationName}] Intento ${attempt + 1}/${config.maxRetries + 1}`);
        
        const result = await operation();
        
        if (attempt > 0) {
          console.log(`✅ [${operationName}] Éxito después de ${attempt} reintento(s)`);
        }
        
        return result;

      } catch (error: any) {
        lastError = error;
        
        const errorContext: ErrorContext = {
          operation: operationName,
          timestamp: Date.now(),
          error: this.serializeError(error),
          retryCount: attempt
        };

        this.errorLog.push(errorContext);

        const isRetryable = this.isErrorRetryable(error, config);
        
        if (attempt === config.maxRetries || !isRetryable) {
          console.error(`❌ [${operationName}] Fallo final después de ${attempt + 1} intentos`);
          throw new ResilientError(
            `Operation "${operationName}" failed after ${attempt + 1} attempts: ${error.message}`,
            this.getErrorCode(error),
            false,
            errorContext
          );
        }

        console.warn(`⚠️ [${operationName}] Error en intento ${attempt + 1}: ${error.message}`);
        console.log(`   Reintentando en ${delay}ms...`);

        await this.sleep(delay);
        delay = Math.min(delay * config.backoffMultiplier, config.maxDelay);
      }
    }

    throw lastError;
  }

  /**
   * Valida datos de entrada antes de operaciones críticas
   */
  validateInput<T extends Record<string, any>>(
    data: T,
    schema: Record<keyof T, (value: any) => boolean>,
    operationName: string
  ): void {
    const errors: string[] = [];

    for (const [key, validator] of Object.entries(schema)) {
      const value = data[key as keyof T];
      
      try {
        if (!validator(value)) {
          errors.push(`Invalid value for field "${key}": ${value}`);
        }
      } catch (error: any) {
        errors.push(`Validation error for field "${key}": ${error.message}`);
      }
    }

    if (errors.length > 0) {
      throw new ResilientError(
        `Validation failed for ${operationName}: ${errors.join(', ')}`,
        'VALIDATION_ERROR',
        false
      );
    }
  }

  /**
   * Wrapper para operaciones de red con timeout
   */
  async withTimeout<T>(
    operation: () => Promise<T>,
    timeoutMs: number,
    operationName: string
  ): Promise<T> {
    return Promise.race([
      operation(),
      new Promise<T>((_, reject) =>
        setTimeout(() => {
          reject(new ResilientError(
            `Operation "${operationName}" timed out after ${timeoutMs}ms`,
            'TIMEOUT',
            true
          ));
        }, timeoutMs)
      )
    ]);
  }

  /**
   * Maneja múltiples operaciones en paralelo con control de fallos
   */
  async parallel<T>(
    operations: Array<() => Promise<T>>,
    options: {
      failFast?: boolean;
      maxConcurrent?: number;
    } = {}
  ): Promise<Array<T | null>> {
    const { failFast = false, maxConcurrent = operations.length } = options;
    const results: Array<T | null> = new Array(operations.length).fill(null);
    const errors: Array<Error | null> = new Array(operations.length).fill(null);

    const executeOperation = async (index: number): Promise<void> => {
      try {
        results[index] = await operations[index]();
      } catch (error: any) {
        errors[index] = error;
        if (failFast) {
          throw error;
        }
      }
    };

    // Ejecutar en lotes
    for (let i = 0; i < operations.length; i += maxConcurrent) {
      const batch = operations.slice(i, i + maxConcurrent)
        .map((_, idx) => executeOperation(i + idx));
      
      await Promise.all(batch);
    }

    const failedCount = errors.filter(e => e !== null).length;
    if (failedCount > 0) {
      console.warn(`⚠️ ${failedCount}/${operations.length} operaciones fallaron`);
    }

    return results;
  }

  /**
   * Guarda el log de errores
   */
  getErrorLog(): ErrorContext[] {
    return [...this.errorLog];
  }

  /**
   * Limpia el log de errores
   */
  clearErrorLog(): void {
    this.errorLog = [];
  }

  /**
   * Obtiene estadísticas de errores
   */
  getErrorStats(): {
    total: number;
    byOperation: Record<string, number>;
    retryable: number;
    recentErrors: ErrorContext[];
  } {
    const stats = {
      total: this.errorLog.length,
      byOperation: {} as Record<string, number>,
      retryable: 0,
      recentErrors: this.errorLog.slice(-10)
    };

    for (const context of this.errorLog) {
      stats.byOperation[context.operation] = (stats.byOperation[context.operation] || 0) + 1;
    }

    return stats;
  }

  /**
   * Verifica si un error es reintentable
   */
  private isErrorRetryable(error: any, config: RetryConfig): boolean {
    if (error instanceof ResilientError) {
      return error.isRetryable;
    }

    const errorCode = this.getErrorCode(error);
    return config.retryableErrors?.includes(errorCode) ?? false;
  }

  /**
   * Obtiene código de error
   */
  private getErrorCode(error: any): string {
    if (error.code) return error.code;
    if (error.message?.includes('timeout')) return 'TIMEOUT';
    if (error.message?.includes('network')) return 'NETWORK_ERROR';
    if (error.message?.includes('rate limit')) return 'RATE_LIMIT';
    return 'UNKNOWN_ERROR';
  }

  /**
   * Serializa un error para logging
   */
  private serializeError(error: any): any {
    return {
      name: error.name,
      message: error.message,
      code: this.getErrorCode(error),
      stack: error.stack?.split('\n').slice(0, 3).join('\n')
    };
  }

  /**
   * Utilidad de sleep
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Instancia global del manejador de errores
 */
export const globalErrorHandler = new ErrorHandler();

/**
 * Decorador para funciones que requieren manejo de errores
 */
export function withErrorHandling(operationName: string) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      try {
        return await globalErrorHandler.withRetry(
          () => originalMethod.apply(this, args),
          `${target.constructor.name}.${operationName}`
        );
      } catch (error) {
        console.error(`Error en ${operationName}:`, error);
        throw error;
      }
    };

    return descriptor;
  };
}

export default ErrorHandler;
