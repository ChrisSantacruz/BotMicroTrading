import express from 'express';
import cors from 'cors';
import path from 'path';
import http from 'http';
import WebSocket from 'ws';
import { eliteConfig } from './config/eliteConfig';
import eliteRoutes from './api/routes';
import WalletManager from './modules/walletManager';
import { Connection } from '@solana/web3.js';
import { JitoBundleManager } from './modules/jitoBundleManager';
import { DynamicSlippageCalculator } from './modules/dynamicSlippage';

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = eliteConfig.api.port;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(path.join(__dirname, '../public')));

// Rate limiting simple
const requestCounts = new Map<string, { count: number; resetTime: number }>();

app.use((req, res, next) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  
  const record = requestCounts.get(ip);
  
  if (!record || now > record.resetTime) {
    requestCounts.set(ip, {
      count: 1,
      resetTime: now + eliteConfig.api.rateLimit.windowMs
    });
    next();
  } else if (record.count < eliteConfig.api.rateLimit.maxRequests) {
    record.count++;
    next();
  } else {
    res.status(429).json({
      success: false,
      error: 'Too many requests, please try again later'
    });
  }
});

// Limpiar rate limit cache cada 5 minutos
setInterval(() => {
  const now = Date.now();
  for (const [ip, record] of requestCounts.entries()) {
    if (now > record.resetTime) {
      requestCounts.delete(ip);
    }
  }
}, 5 * 60 * 1000);

// Inicializar conexión a Solana
console.log(`🔗 Conectando a: ${eliteConfig.rpcEndpoint}`);
const connection = new Connection(eliteConfig.rpcEndpoint, 'confirmed');

// Inicializar módulos
const walletManager = new WalletManager();
const jitoManager = new JitoBundleManager(connection);
const slippageCalc = new DynamicSlippageCalculator();

// Suprimir warnings de variables no usadas (se usan en el código)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _walletManager = walletManager;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _jitoManager = jitoManager;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _slippageCalc = slippageCalc;

// Hacer WebSocket disponible para las rutas
app.set('wss', wss);

// ==================== WEBSOCKET ====================

wss.on('connection', (ws: WebSocket, req) => {
  const ip = req.socket.remoteAddress;
  console.log(`✅ Cliente WebSocket conectado desde ${ip}`);
  
  // Enviar mensaje de bienvenida
  ws.send(JSON.stringify({
    type: 'connected',
    message: 'Elite Bot WebSocket Connected',
    timestamp: Date.now()
  }));
  
  // Ping cada 30 segundos para mantener conexión
  const pingInterval = setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.ping();
    }
  }, 30000);
  
  ws.on('message', (message: string) => {
    try {
      const data = JSON.parse(message.toString());
      console.log('📩 Mensaje recibido:', data.type);
      
      // Manejar diferentes tipos de mensajes
      switch (data.type) {
        case 'ping':
          ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
          break;
          
        case 'subscribe':
          // Suscribir a métricas específicas
          ws.send(JSON.stringify({ 
            type: 'subscribed', 
            channel: data.channel 
          }));
          break;
      }
    } catch (error) {
      console.error('❌ Error procesando mensaje:', error);
    }
  });
  
  ws.on('close', () => {
    clearInterval(pingInterval);
    console.log(`👋 Cliente WebSocket desconectado desde ${ip}`);
  });
  
  ws.on('error', (error) => {
    console.error('❌ Error WebSocket:', error);
  });
});

// Broadcast helper para enviar a todos los clientes
export function broadcastToAll(message: any): void {
  const data = JSON.stringify(message);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      try {
        client.send(data);
      } catch (error) {
        console.error('Error enviando broadcast:', error);
      }
    }
  });
}

// ==================== RUTAS ELITE ====================

app.use('/api', eliteRoutes);

// ==================== RUTAS ORIGINALES (BACKWARD COMPATIBILITY) ====================

app.post('/api/wallets/generate', (req, res) => {
  try {
    const { count = 15 } = req.body;

    if (count < 1 || count > 50) {
      res.status(400).json({ error: 'El número debe estar entre 1 y 50' });
      return;
    }

    walletManager.generateWallets(count);
    res.json({
      success: true,
      wallets: walletManager.exportPublicAddresses(),
      message: `${count} wallets generadas exitosamente`,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/wallets', (_req, res) => {
  try {
    const wallets = walletManager.exportPublicAddresses();
    const stats = walletManager.getStats();
    res.json({ success: true, wallets, stats });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/wallets', (_req, res) => {
  try {
    walletManager.clearWallets();
    res.json({ success: true, message: 'Wallets eliminadas' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/jito/calculate-tip', async (_req, res) => {
  try {
    const optimalTip = await jitoManager.calculateOptimalTip();
    res.json({
      success: true,
      tipLamports: optimalTip,
      tipSOL: optimalTip / 1e9,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/jito/bundle-status', async (req, res) => {
  try {
    const { bundleId } = req.body;

    if (!bundleId) {
      res.status(400).json({ error: 'Bundle ID requerido' });
      return;
    }

    const status = await jitoManager.getBundleStatus(bundleId);
    res.json({ success: true, status });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/slippage/calculate', (req, res) => {
  try {
    const { amountSOL, tokenLiquidity } = req.body;

    if (!amountSOL) {
      res.status(400).json({ error: 'amountSOL requerido' });
      return;
    }

    const slippageBps = slippageCalc.calculateSlippage(
      parseFloat(amountSOL),
      tokenLiquidity ? parseFloat(tokenLiquidity) : undefined
    );

    res.json({
      success: true,
      slippageBps,
      slippagePercent: slippageBps / 100,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== RUTAS GENERALES ====================

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    status: 'operational',
    version: '3.0.0-elite',
    features: {
      typescript: true,
      jito: true,
      addressLookupTables: true,
      dynamicSlippage: true,
      eliteStrategies: true,
      websocket: true,
      errorHandling: true,
      smartExit: true
    },
    connections: {
      websocket: wss.clients.size,
      activeStrategies: 0 // TODO: implement counter
    },
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/config', (_req, res) => {
  res.json({
    success: true,
    config: {
      rpcUrl: eliteConfig.rpcEndpoint,
      jitoUrl: eliteConfig.jitoBlockEngineUrl,
      pumpfunProgramId: eliteConfig.pumpFunProgram,
      maxWallets: eliteConfig.maxWallets,
      targetGraduationMinutes: eliteConfig.strategy.targetGraduationMinutes,
      smartExitDefaults: eliteConfig.smartExit
    },
  });
});

// Ruta principal - sirve el dashboard elite
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, '../public/index-elite.html'));
});

// Ruta alternativa para el dashboard original
app.get('/classic', (_req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// ==================== MÉTRICAS EN TIEMPO REAL ====================

// Enviar métricas cada 5 segundos
if (eliteConfig.monitoring.enabled) {
  setInterval(async () => {
    try {
      // Obtener métricas del sistema
      const tps = await connection.getRecentPerformanceSamples(1);
      const currentTPS = tps[0]?.numTransactions / tps[0]?.samplePeriodSecs || 0;
      
      broadcastToAll({
        type: 'metrics',
        data: {
          tps: Math.round(currentTPS),
          timestamp: Date.now(),
          websocketClients: wss.clients.size
        }
      });
    } catch (error) {
      // Silenciar errores de métricas
    }
  }, 5000);
}

// ==================== INICIO DEL SERVIDOR ====================

server.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║   🚀 ELITE Pump.fun Bot v3.0                          ║
║   ⚡ TypeScript + Elite Strategies                    ║
╠════════════════════════════════════════════════════════╣
║   📡 Servidor: http://localhost:${PORT}                   ║
║   🎮 Dashboard Elite: http://localhost:${PORT}/            ║
║   📊 Dashboard Classic: http://localhost:${PORT}/classic   ║
║   🔌 WebSocket: ws://localhost:${PORT}                    ║
║   🔧 API: http://localhost:${PORT}/api                    ║
╠════════════════════════════════════════════════════════╣
║   🌳 Tree Distribution: ✅                             ║
║   📊 Organic Volume Engine: ✅                         ║
║   💬 AI Social Proof: ✅                               ║
║   ⚡ Jito Dynamic Tips: ✅                             ║
║   🎯 Graduation Automation: ✅                         ║
║   🔄 Smart Exit System: ✅                             ║
║   🛡️  Error Handling: ✅                               ║
║   📡 WebSocket Real-time: ✅                           ║
╠════════════════════════════════════════════════════════╣
║   🎯 Target: Graduation in ${eliteConfig.strategy.targetGraduationMinutes} minutes                  ║
║   💰 Budget: ${(eliteConfig.strategy.budgetAllocation.trading * 100).toFixed(0)}% trading / ${(eliteConfig.strategy.budgetAllocation.reserve * 100).toFixed(0)}% reserve                       ║
║   👛 Max Wallets: ${eliteConfig.maxWallets}                                   ║
║   🔁 Max Retries: ${eliteConfig.resilience.maxRetries}                                    ║
╚════════════════════════════════════════════════════════╝
  `);
  console.log('✅ Sistema ELITE listo para dominar Pump.fun');
  console.log('💰 Optimizado para tu inversión de 2000 USDT');
  console.log('🚀 Abre http://localhost:3000 para comenzar');
});

// ==================== MANEJO DE ERRORES ====================

process.on('uncaughtException', (error) => {
  console.error('❌ Error no capturado:', error);
  broadcastToAll({
    type: 'system-error',
    error: error.message,
    timestamp: Date.now()
  });
});

process.on('unhandledRejection', (reason) => {
  console.error('❌ Promesa rechazada no manejada:', reason);
  broadcastToAll({
    type: 'system-error',
    error: String(reason),
    timestamp: Date.now()
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Recibida señal SIGTERM, cerrando servidor...');
  
  // Notificar a clientes
  broadcastToAll({
    type: 'server-shutdown',
    message: 'Server is shutting down',
    timestamp: Date.now()
  });
  
  // Cerrar WebSocket
  wss.close(() => {
    console.log('✅ WebSocket cerrado');
  });
  
  // Cerrar servidor HTTP
  server.close(() => {
    console.log('✅ Servidor HTTP cerrado');
    process.exit(0);
  });
  
  // Forzar cierre después de 10 segundos
  setTimeout(() => {
    console.error('❌ Forzando cierre del servidor');
    process.exit(1);
  }, 10000);
});

export default app;
