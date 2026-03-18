/**
 * Sistema de Configuración Flexible
 * Soporta variables de entorno, archivos JSON y valores por defecto
 */

interface EliteConfig {
  // Config básica de Solana
  rpcEndpoint: string;
  jitoBlockEngineUrl: string;
  jitoTipAccount: string;
  jitoTipAmount: number;
  priorityFeeLamports: number;
  
  // Programas
  pumpFunProgram: string;
  raydiumProgram: string;
  
  // Wallets
  maxWallets: number;
  
  // Slippage
  defaultSlippage: {
    min: number;
    max: number;
    default: number;
  };
  
  // Address Lookup Tables
  addressLookupTables: string[];
  
  // Configuración de estrategia
  strategy: {
    targetGraduationMinutes: number;
    budgetAllocation: {
      trading: number;
      reserve: number;
    };
  };
  
  // Configuración de errores y reintentos
  resilience: {
    maxRetries: number;
    initialDelay: number;
    maxDelay: number;
    backoffMultiplier: number;
  };
  
  // Configuración de Smart Exit
  smartExit: {
    defaultDuration: number;
    minDuration: number;
    maxDuration: number;
    defaultMode: 'progressive' | 'linear';
  };
  
  // Configuración de monitoring
  monitoring: {
    enabled: boolean;
    checkIntervalSeconds: number;
    metricsRetentionHours: number;
  };
  
  // Configuración de API
  api: {
    port: number;
    corsEnabled: boolean;
    rateLimit: {
      windowMs: number;
      maxRequests: number;
    };
  };
}

// Configuración por defecto
const defaultConfig: EliteConfig = {
  // Config básica de Solana
  rpcEndpoint: process.env.RPC_ENDPOINT || 'https://api.mainnet-beta.solana.com',
  jitoBlockEngineUrl: process.env.JITO_URL || 'https://mainnet.block-engine.jito.wtf',
  jitoTipAccount: process.env.JITO_TIP_ACCOUNT || '96gYZGLnJYVFmbjzopPSU6QiEV5fGqZNyN9nmNhvrZU5',
  jitoTipAmount: parseFloat(process.env.JITO_TIP || '0.001'),
  priorityFeeLamports: parseInt(process.env.PRIORITY_FEE || '100000'),
  
  // Configuración de tokens
  pumpFunProgram: '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P',
  raydiumProgram: '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8',
  
  // Configuración de wallets
  maxWallets: parseInt(process.env.MAX_WALLETS || '50'),
  
  // Slippage
  defaultSlippage: {
    min: 450,
    max: 675,
    default: 550
  },
  
  // Address Lookup Tables
  addressLookupTables: [],
  
  // Estrategia Elite
  strategy: {
    targetGraduationMinutes: parseInt(process.env.TARGET_MINUTES || '45'),
    budgetAllocation: {
      trading: parseFloat(process.env.TRADING_ALLOCATION || '0.85'),
      reserve: parseFloat(process.env.RESERVE_ALLOCATION || '0.15')
    }
  },
  
  // Resiliencia
  resilience: {
    maxRetries: parseInt(process.env.MAX_RETRIES || '3'),
    initialDelay: parseInt(process.env.INITIAL_DELAY || '1000'),
    maxDelay: parseInt(process.env.MAX_DELAY || '30000'),
    backoffMultiplier: parseFloat(process.env.BACKOFF_MULTIPLIER || '2')
  },
  
  // Smart Exit
  smartExit: {
    defaultDuration: parseInt(process.env.EXIT_DURATION || '30'),
    minDuration: 5,
    maxDuration: 120,
    defaultMode: (process.env.EXIT_MODE as 'progressive' | 'linear') || 'progressive'
  },
  
  // Monitoring
  monitoring: {
    enabled: process.env.MONITORING_ENABLED !== 'false',
    checkIntervalSeconds: parseInt(process.env.CHECK_INTERVAL || '10'),
    metricsRetentionHours: parseInt(process.env.METRICS_RETENTION || '24')
  },
  
  // API
  api: {
    port: parseInt(process.env.PORT || '3000'),
    corsEnabled: process.env.CORS_ENABLED !== 'false',
    rateLimit: {
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || '60000'),
      maxRequests: parseInt(process.env.RATE_LIMIT_MAX || '100')
    }
  }
};

/**
 * Carga configuración desde archivo JSON si existe
 */
function loadConfigFromFile(filename: string = 'elite-config.json'): Partial<EliteConfig> {
  try {
    const fs = require('fs');
    const path = require('path');
    const configPath = path.join(process.cwd(), filename);
    
    if (fs.existsSync(configPath)) {
      const fileConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      console.log(`✅ Configuración cargada desde ${filename}`);
      return fileConfig;
    }
  } catch (error: any) {
    console.warn(`⚠️ No se pudo cargar ${filename}:`, error.message);
  }
  
  return {};
}

/**
 * Merge configuraciones con prioridad: ENV > File > Default
 */
function mergeConfigs(...configs: Array<Partial<EliteConfig>>): EliteConfig {
  // Empezar con defaultConfig completo
  const result = configs.reduce((merged, config) => {
    return deepMerge(merged, config);
  }, { ...defaultConfig });
  
  // Type assertion seguro después del merge
  return result as EliteConfig;
}

/**
 * Deep merge de objetos
 */
function deepMerge<T extends Record<string, any>>(target: T, source: Partial<T>): T {
  const result = { ...target };
  
  for (const key in source) {
    const sourceValue = source[key];
    const targetValue = result[key];
    
    if (sourceValue !== undefined) {
      if (typeof sourceValue === 'object' && !Array.isArray(sourceValue) && sourceValue !== null) {
        result[key] = deepMerge(targetValue || {} as any, sourceValue) as any;
      } else {
        result[key] = sourceValue as any;
      }
    }
  }
  
  return result;
}

/**
 * Valida la configuración
 */
function validateConfig(config: EliteConfig): void {
  const errors: string[] = [];
  
  // Validaciones críticas
  if (!config.rpcEndpoint) {
    errors.push('rpcEndpoint is required');
  }
  
  if (config.jitoTipAmount < 0 || config.jitoTipAmount > 1) {
    errors.push('jitoTipAmount must be between 0 and 1 SOL');
  }
  
  if (config.strategy.budgetAllocation.trading + config.strategy.budgetAllocation.reserve !== 1) {
    errors.push('Budget allocation must sum to 1.0 (100%)');
  }
  
  if (config.smartExit.minDuration > config.smartExit.maxDuration) {
    errors.push('smartExit.minDuration cannot be greater than maxDuration');
  }
  
  if (config.api.rateLimit.maxRequests <= 0) {
    errors.push('rateLimit.maxRequests must be positive');
  }
  
  if (errors.length > 0) {
    throw new Error(`Configuration validation failed:\n${errors.join('\n')}`);
  }
}

/**
 * Crea y valida la configuración final
 */
function createConfig(): EliteConfig {
  // Cargar desde archivo
  const fileConfig = loadConfigFromFile();
  
  // Merge: Default < File < ENV (implícito en defaultConfig)
  const config = mergeConfigs(defaultConfig, fileConfig);
  
  // Validar
  validateConfig(config);
  
  console.log('✅ Configuración validada correctamente');
  
  return config;
}

// Exportar configuración singleton
export const eliteConfig = createConfig();

/**
 * Actualiza configuración en runtime (para ciertos valores)
 */
export function updateConfig(updates: Partial<EliteConfig>): void {
  Object.assign(eliteConfig, deepMerge(eliteConfig, updates));
  validateConfig(eliteConfig);
  console.log('✅ Configuración actualizada');
}

/**
 * Obtiene un valor de configuración de forma segura
 */
export function getConfig<K extends keyof EliteConfig>(key: K): EliteConfig[K] {
  return eliteConfig[key];
}

/**
 * Exporta la configuración como JSON
 */
export function exportConfig(): string {
  return JSON.stringify(eliteConfig, null, 2);
}

export default eliteConfig;
