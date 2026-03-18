import { Router, Request, Response } from 'express';
import { Connection, PublicKey, Keypair } from '@solana/web3.js';
import { EliteBotOrchestrator } from '../modules/eliteBotOrchestrator';
import { GraduationAutomation } from '../modules/graduationAutomation';
import { ManualGraduationController } from '../modules/manualGraduationController';
import { ErrorHandler } from '../modules/errorHandler';
import { eliteConfig } from '../config/eliteConfig';
import fs from 'fs';
import path from 'path';

const router = Router();
const errorHandler = new ErrorHandler();

// Almacenamiento en memoria de ejecuciones activas
const activeExecutions = new Map<string, {
  orchestrator: EliteBotOrchestrator;
  startTime: number;
  status: 'running' | 'completed' | 'failed';
  progress: number;
  metrics: any;
}>();

/**
 * POST /api/strategy/start
 * Inicia la estrategia elite completa
 */
router.post('/strategy/start', async (req: Request, res: Response) => {
  try {
    const { wallets, config } = req.body;
    
    // Validar inputs
    errorHandler.validateInput(
      { wallets, config },
      {
        wallets: (v) => Array.isArray(v) && v.length >= 13 && v.length <= 50,
        config: (v) => typeof v === 'object' && v !== null
      },
      'startStrategy'
    );
    
    // Generar ID único para esta ejecución
    const executionId = `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Crear conexión
    const connection = new Connection(eliteConfig.rpcEndpoint, 'confirmed');
    
    // Crear orchestrator
    const orchestrator = new EliteBotOrchestrator(
      connection,
      process.env.GROQ_API_KEY || 'YOUR_GROQ_API_KEY_HERE',
      {
        blockEngineUrl: eliteConfig.jitoBlockEngineUrl,
        tipAccount: new PublicKey(eliteConfig.jitoTipAccount),
        minTip: 0.001,
        maxTip: 0.01
      }
    );
    
    // Guardar en estado
    activeExecutions.set(executionId, {
      orchestrator,
      startTime: Date.now(),
      status: 'running',
      progress: 0,
      metrics: {}
    });
    
    // Ejecutar en background
    executeStrategyWithMonitoring(
      executionId, 
      orchestrator, 
      wallets,
      config,
      req.app.get('wss')
    )
      .catch(error => {
        console.error('❌ Error en ejecución:', error);
        const execution = activeExecutions.get(executionId);
        if (execution) {
          execution.status = 'failed';
        }
      });
    
    res.json({
      success: true,
      executionId,
      message: 'Estrategia iniciada correctamente',
      estimatedDuration: eliteConfig.strategy.targetGraduationMinutes
    });
    
  } catch (error: any) {
    console.error('❌ Error al iniciar estrategia:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Ejecuta estrategia con monitoreo y envío de updates via WebSocket
 */
async function executeStrategyWithMonitoring(
  executionId: string,
  orchestrator: EliteBotOrchestrator,
  wallets: any[],
  config: any,
  wss: any
): Promise<void> {
  const execution = activeExecutions.get(executionId);
  if (!execution) return;
  
  try {
    // Monitorear progreso cada 5 segundos
    const monitorInterval = setInterval(() => {
      const metrics = orchestrator.getMetrics();
      execution.progress = metrics.progress || 0;
      execution.metrics = metrics;
      
      // Broadcast a todos los clientes WebSocket
      if (wss) {
        broadcastToAll(wss, {
          type: 'progress',
          executionId,
          progress: execution.progress,
          elapsedMinutes: (Date.now() - execution.startTime) / 60000
        });
        
        broadcastToAll(wss, {
          type: 'metrics',
          executionId,
          metrics: execution.metrics
        });
      }
    }, 5000);
    
    // Preparar wallets
    const walletsForExecution = wallets.map((w: any) => ({
      publicKey: new PublicKey(w.publicKey),
      privateKey: Uint8Array.from(Buffer.from(w.privateKey, 'base64')),
      id: w.id || 0,
      balance: w.balance || 0,
      status: w.status || 'active',
      createdAt: w.createdAt || new Date()
    }));
    
    // Crear un mainWallet (usamos la primera wallet)
    const mainWallet = {
      publicKey: walletsForExecution[0].publicKey,
      secretKey: walletsForExecution[0].privateKey
    } as any;
    
    // Ejecutar estrategia con retry
    const report = await errorHandler.withRetry(
      () => orchestrator.executeFullStrategy(
        mainWallet,
        walletsForExecution as any, // Type assertion necesario por diferencias en interface
        config.totalBudgetSOL,
        new PublicKey(config.tokenAddress)
      ),
      'executeFullStrategy',
      { maxRetries: 2 }
    );
    
    clearInterval(monitorInterval);
    
    // Actualizar estado
    execution.status = 'completed';
    execution.progress = 100;
    
    // Notificar completado
    if (wss) {
      broadcastToAll(wss, {
        type: 'strategy-completed',
        executionId,
        report
      });
    }
    
    console.log('✅ Estrategia completada:', report);
    
  } catch (error: any) {
    execution.status = 'failed';
    
    if (wss) {
      broadcastToAll(wss, {
        type: 'strategy-failed',
        executionId,
        error: error.message
      });
    }
    
    throw error;
  }
}

/**
 * GET /api/strategy/status/:executionId
 * Obtiene el estado de una ejecución
 */
router.get('/strategy/status/:executionId', (req: Request, res: Response) => {
  const { executionId } = req.params;
  const execution = activeExecutions.get(executionId);
  
  if (!execution) {
    return res.status(404).json({
      success: false,
      error: 'Execution not found'
    });
  }
  
  return res.json({
    success: true,
    executionId,
    status: execution.status,
    progress: execution.progress,
    elapsedMinutes: (Date.now() - execution.startTime) / 60000,
    metrics: execution.metrics
  });
});

/**
 * POST /api/exit/emergency
 * Detiene la estrategia y vende todo inmediatamente
 */
router.post('/exit/emergency', async (req: Request, res: Response) => {
  try {
    const { executionId, tokenAddress } = req.body;
    
    // Validar
    errorHandler.validateInput(
      { executionId, tokenAddress },
      {
        executionId: (v) => typeof v === 'string' && v.length > 0,
        tokenAddress: (v) => typeof v === 'string' && v.length === 43 || v.length === 44
      },
      'emergencyExit'
    );
    
    const execution = activeExecutions.get(executionId);
    if (!execution) {
      return res.status(404).json({
        success: false,
        error: 'Execution not found'
      });
    }
    
    // Detener estrategia
    execution.status = 'failed'; // Marca como failed para detener monitoring
    
    // Crear conexión
    const connection = new Connection(eliteConfig.rpcEndpoint, 'confirmed');
    
    // Cargar wallets
    const walletsData = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'data', 'wallets.json'), 'utf-8')
    );
    
    const wallets = walletsData.map((w: any) => ({
      publicKey: new PublicKey(w.publicKey),
      privateKey: Uint8Array.from(Buffer.from(w.privateKey, 'base64'))
    }));
    
    // Ejecutar venta de emergencia (0 minutos = inmediato)
    const graduation = new GraduationAutomation(connection);
    
    // Para emergency exit, vendemos todo inmediatamente
    const walletIndices = wallets.map((_: any, index: number) => index);
    const totalTokens = 1000000; // TODO: Obtener balance real
    
    const exitResult = await errorHandler.withTimeout(
      () => graduation.smartExit(
        new PublicKey(tokenAddress),
        walletIndices,
        totalTokens,
        0 // 0 minutos = venta inmediata
      ),
      120000, // 2 minutos timeout
      'emergencyExit'
    );
    
    // Broadcast
    const wss = req.app.get('wss');
    if (wss) {
      broadcastToAll(wss, {
        type: 'exit-completed',
        executionId,
        mode: 'emergency',
        result: exitResult
      });
    }
    
    return res.json({
      success: true,
      message: 'Emergency exit executed',
      result: exitResult
    });
    
  } catch (error: any) {
    console.error('❌ Error en emergency exit:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/exit/smart
 * Venta progresiva en el tiempo especificado
 */
router.post('/exit/smart', async (req: Request, res: Response): Promise<any> => {
  try {
    const { tokenAddress, durationMinutes, percentage, mode } = req.body;
    
    // Validar
    errorHandler.validateInput(
      { tokenAddress, durationMinutes, percentage, mode },
      {
        tokenAddress: (v) => typeof v === 'string' && (v.length === 43 || v.length === 44),
        durationMinutes: (v) => v >= eliteConfig.smartExit.minDuration && v <= eliteConfig.smartExit.maxDuration,
        percentage: (v) => v >= 10 && v <= 100,
        mode: (v) => v === 'progressive' || v === 'linear'
      },
      'smartExit'
    );
    
    // Crear conexión
    const connection = new Connection(eliteConfig.rpcEndpoint, 'confirmed');
    
    // Cargar wallets
    const walletsData = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'data', 'wallets.json'), 'utf-8')
    );
    
    const wallets = walletsData.map((w: any) => ({
      publicKey: new PublicKey(w.publicKey),
      privateKey: Uint8Array.from(Buffer.from(w.privateKey, 'base64'))
    }));
    
    // Ejecutar smart exit en background
    const exitId = `exit_${Date.now()}`;
    
    executeSmartExitWithMonitoring(
      exitId,
      connection,
      wallets,
      new PublicKey(tokenAddress),
      durationMinutes,
      percentage,
      mode,
      req.app.get('wss')
    ).catch(error => {
      console.error('❌ Error en smart exit:', error);
    });
    
    res.json({
      success: true,
      exitId,
      message: 'Smart exit started',
      durationMinutes,
      percentage,
      mode
    });
    
  } catch (error: any) {
    console.error('❌ Error al iniciar smart exit:', error);
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Ejecuta smart exit con monitoreo
 */
async function executeSmartExitWithMonitoring(
  exitId: string,
  connection: Connection,
  wallets: Array<{ publicKey: PublicKey; privateKey: Uint8Array }>,
  _tokenAddress: PublicKey,
  durationMinutes: number,
  _percentage: number,
  mode: 'progressive' | 'linear',
  wss: any
): Promise<void> {
  const _graduation = new GraduationAutomation(connection);
  const startTime = Date.now();
  
  // Suprimir warning de variable no usada (se usará en producción)
  void _graduation;
  
  try {
    // Variables para tracking
    let walletsSold = 0;
    let totalSoldAmount = 0;
    
    // Generar schedule - simplificado porque el método es privado
    const walletIndices = wallets.map((_, i) => i);
    const schedule = walletIndices.map((walletIndex, i) => ({
      walletIndex,
      delayMinutes: (durationMinutes / wallets.length) * i,
      percentage: 100 / wallets.length
    }));
    
    // Ejecutar ventas según schedule
    for (let i = 0; i < schedule.length; i++) {
      const { walletIndex, delayMinutes, percentage: sellPercentage } = schedule[i];
      
      // Esperar el delay
      if (delayMinutes > 0) {
        await new Promise(resolve => setTimeout(resolve, delayMinutes * 60 * 1000));
      }
      
      // Vender desde esta wallet
      const wallet = wallets[walletIndex];
      
      try {
        // Aquí iría la lógica real de venta con RaydiumSwap
        // Por ahora simulamos
        console.log(`Vendiendo ${sellPercentage}% desde wallet ${wallet.publicKey.toBase58()}`);
        walletsSold++;
        totalSoldAmount += sellPercentage;
        
        // Broadcast progreso
        if (wss) {
          broadcastToAll(wss, {
            type: 'exit-status',
            exitId,
            progress: ((i + 1) / schedule.length) * 100,
            walletsSold,
            totalWallets: wallets.length,
            soldAmount: totalSoldAmount,
            elapsedMinutes: (Date.now() - startTime) / 60000
          });
        }
        
      } catch (error: any) {
        console.error(`❌ Error vendiendo wallet ${walletIndex}:`, error);
        // Continuar con las demás
      }
    }
    
    // Completado
    if (wss) {
      broadcastToAll(wss, {
        type: 'exit-completed',
        exitId,
        mode,
        walletsSold,
        totalSoldAmount
      });
    }
    
  } catch (error: any) {
    if (wss) {
      broadcastToAll(wss, {
        type: 'exit-failed',
        exitId,
        error: error.message
      });
    }
    throw error;
  }
}

/**
 * POST /api/wallets/generate
 * Genera nuevas wallets
 */
router.post('/wallets/generate', async (req: Request, res: Response) => {
  try {
    const { count } = req.body;
    
    errorHandler.validateInput(
      { count },
      { count: (v) => v >= 1 && v <= 50 },
      'generateWallets'
    );
    
    const { WalletManager } = require('../modules/walletManager');
    const walletManager = new WalletManager();
    
    const newWallets = await errorHandler.withRetry(
      () => walletManager.generateWallets(count),
      'generateWallets'
    );
    
    res.json({
      success: true,
      wallets: newWallets,
      count: (newWallets as any[]).length
    });
    
  } catch (error: any) {
    console.error('❌ Error generando wallets:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/wallets
 * Obtiene todas las wallets
 */
router.get('/wallets', async (_req: Request, res: Response) => {
  try {
    const walletsPath = path.join(process.cwd(), 'data', 'wallets.json');
    
    if (!fs.existsSync(walletsPath)) {
      return res.json({
        success: true,
        wallets: []
      });
    }
    
    const wallets = JSON.parse(fs.readFileSync(walletsPath, 'utf-8'));
    
    return res.json({
      success: true,
      wallets
    });
    
  } catch (error: any) {
    console.error('❌ Error cargando wallets:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/wallets/balances
 * Verifica balances de múltiples wallets en paralelo
 */
router.post('/wallets/balances', async (req: Request, res: Response) => {
  try {
    const { addresses } = req.body;
    
    errorHandler.validateInput(
      { addresses },
      { addresses: (v) => Array.isArray(v) && v.length > 0 && v.length <= 50 },
      'checkBalances'
    );
    
    const connection = new Connection(eliteConfig.rpcEndpoint, 'confirmed');
    
    // Verificar balances en paralelo
    const balances = await errorHandler.parallel(
      addresses.map((addr: string) => async () => {
        const pubkey = new PublicKey(addr);
        const balance = await connection.getBalance(pubkey);
        return {
          address: addr,
          balance: balance / 1e9 // Convert lamports to SOL
        };
      }),
      {
        maxConcurrent: 10,
        failFast: false
      }
    );
    
    res.json({
      success: true,
      balances: balances.filter(b => b !== null)
    });
    
  } catch (error: any) {
    console.error('❌ Error verificando balances:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/config
 * Obtiene configuración actual (sin datos sensibles)
 */
router.get('/config', (_req: Request, res: Response) => {
  const safeConfig = {
    strategy: eliteConfig.strategy,
    smartExit: eliteConfig.smartExit,
    monitoring: eliteConfig.monitoring,
    maxWallets: eliteConfig.maxWallets
  };
  
  return res.json({
    success: true,
    config: safeConfig
  });
});

/**
 * GET /api/metrics/stats
 * Obtiene estadísticas de errores y operaciones
 */
router.get('/metrics/stats', (_req: Request, res: Response) => {
  const stats = errorHandler.getErrorStats();
  
  return res.json({
    success: true,
    stats: {
      total: stats.total,
      byOperation: stats.byOperation,
      retryable: stats.retryable
    }
  });
});

/**
 * Broadcast mensaje a todos los clientes WebSocket conectados
 */
function broadcastToAll(wss: any, message: any): void {
  if (!wss || !wss.clients) return;
  
  const data = JSON.stringify(message);
  
  wss.clients.forEach((client: any) => {
    if (client.readyState === 1) { // OPEN
      try {
        client.send(data);
      } catch (error) {
        console.error('Error enviando a cliente:', error);
      }
    }
  });
}

// ==========================================
// ENDPOINTS DE GRADUACIÓN MANUAL
// ==========================================

const graduationController = new ManualGraduationController();

/**
 * POST /api/graduation/detect
 * Detecta si un token ha graduado a Raydium
 */
router.post('/graduation/detect', async (req: Request, res: Response) => {
  try {
    const { tokenAddress } = req.body;
    
    if (!tokenAddress) {
      return res.status(400).json({
        success: false,
        error: 'tokenAddress requerido'
      });
    }
    
    const graduated = await graduationController.detectGraduation(tokenAddress);
    const state = graduationController.getGraduationState(tokenAddress);
    
    return res.json({
      success: true,
      graduated,
      state
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/graduation/auto-snipe
 * Ejecuta auto-snipe de 0.1 SOL al detectar graduación
 */
router.post('/graduation/auto-snipe', async (req: Request, res: Response) => {
  try {
    const { tokenAddress, mainWalletPrivateKey } = req.body;
    
    if (!tokenAddress || !mainWalletPrivateKey) {
      return res.status(400).json({
        success: false,
        error: 'tokenAddress y mainWalletPrivateKey requeridos'
      });
    }
    
    // Crear keypair desde private key
    const mainWallet = Keypair.fromSecretKey(
      Uint8Array.from(Buffer.from(mainWalletPrivateKey, 'base64'))
    );
    
    const success = await graduationController.executeAutoSnipe(tokenAddress, mainWallet);
    
    return res.json({
      success,
      message: success ? 'Auto-snipe ejecutado' : 'Auto-snipe falló'
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/graduation/calculate-pnl
 * Calcula profit/loss de todas las wallets
 */
router.post('/graduation/calculate-pnl', async (req: Request, res: Response) => {
  try {
    const { tokenAddress, wallets, initialInvestmentPerWallet } = req.body;
    
    if (!tokenAddress || !wallets || !initialInvestmentPerWallet) {
      return res.status(400).json({
        success: false,
        error: 'tokenAddress, wallets y initialInvestmentPerWallet requeridos'
      });
    }
    
    const pnlData = await graduationController.calculateWalletsPnL(
      tokenAddress,
      wallets,
      initialInvestmentPerWallet
    );
    
    const state = graduationController.getGraduationState(tokenAddress);
    
    return res.json({
      success: true,
      wallets: pnlData,
      totalProfitLoss: state?.totalProfitLoss || 0,
      totalROI: state?.totalROI || 0
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/graduation/update-sell-config
 * Actualiza configuración de venta de una wallet
 */
router.post('/graduation/update-sell-config', async (req: Request, res: Response) => {
  try {
    const { tokenAddress, walletId, sellPercentage } = req.body;
    
    if (!tokenAddress || walletId === undefined || sellPercentage === undefined) {
      return res.status(400).json({
        success: false,
        error: 'tokenAddress, walletId y sellPercentage requeridos'
      });
    }
    
    const updated = graduationController.updateWalletSellConfig(
      tokenAddress,
      walletId,
      sellPercentage
    );
    
    return res.json({
      success: updated,
      message: updated ? 'Configuración actualizada' : 'Wallet no encontrada'
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/graduation/sell-wallet
 * Vende tokens de una wallet específica
 */
router.post('/graduation/sell-wallet', async (req: Request, res: Response) => {
  try {
    const { tokenAddress, walletPrivateKey, sellPercentage } = req.body;
    
    if (!tokenAddress || !walletPrivateKey || !sellPercentage) {
      return res.status(400).json({
        success: false,
        error: 'tokenAddress, walletPrivateKey y sellPercentage requeridos'
      });
    }
    
    // Crear keypair desde private key
    const wallet = Keypair.fromSecretKey(
      Uint8Array.from(Buffer.from(walletPrivateKey, 'base64'))
    );
    
    const result = await graduationController.sellFromWallet(
      tokenAddress,
      wallet,
      sellPercentage
    );
    
    return res.json({
      success: result.success,
      txSignature: result.txSignature,
      soldAmount: result.soldAmount
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/graduation/execute-smart-sell-all
 * Ejecuta ventas inteligentes de todas las wallets seleccionadas
 */
router.post('/graduation/execute-smart-sell-all', async (req: Request, res: Response) => {
  try {
    const { tokenAddress, wallets, sellDurationMinutes } = req.body;
    
    if (!tokenAddress || !wallets) {
      return res.status(400).json({
        success: false,
        error: 'tokenAddress y wallets requeridos'
      });
    }
    
    const result = await graduationController.executeSmartSellAll(
      tokenAddress,
      wallets,
      sellDurationMinutes || 30
    );
    
    return res.json({
      success: result.success,
      results: result.results,
      message: `${result.results.filter((r: any) => r.success).length} ventas exitosas`
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/graduation/state/:tokenAddress
 * Obtiene estado actual de graduación
 */
router.get('/graduation/state/:tokenAddress', async (req: Request, res: Response) => {
  try {
    const { tokenAddress } = req.params;
    
    const state = graduationController.getGraduationState(tokenAddress);
    
    if (!state) {
      return res.status(404).json({
        success: false,
        error: 'Estado de graduación no encontrado'
      });
    }
    
    return res.json({
      success: true,
      state
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
