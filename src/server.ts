import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import config from './config';
import WalletManager from './modules/walletManager';
import { Connection, PublicKey } from '@solana/web3.js';
import { AddressLookupTableManager } from './modules/addressLookupTable';
import { JitoBundleManager } from './modules/jitoBundleManager';
import { DynamicSlippageCalculator } from './modules/dynamicSlippage';

const app = express();
const PORT = config.port;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Inicializar conexión a Solana
console.log(`🔗 Conectando a: ${config.solanaRpcUrl}`);
const connection = new Connection(config.solanaRpcUrl, 'confirmed');

// Inicializar módulos
const walletManager = new WalletManager();
const altManager = new AddressLookupTableManager(connection);
const jitoManager = new JitoBundleManager(connection);
const slippageCalc = new DynamicSlippageCalculator();

// ==================== RUTAS DE WALLETS ====================

app.post('/api/wallets/generate', (req: Request, res: Response) => {
  try {
    const { count = 15 } = req.body;

    if (count < 1 || count > 30) {
      res.status(400).json({ error: 'El número debe estar entre 1 y 30' });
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

app.get('/api/wallets', (_req: Request, res: Response) => {
  try {
    const wallets = walletManager.exportPublicAddresses();
    const stats = walletManager.getStats();
    res.json({ success: true, wallets, stats });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/wallets', (_req: Request, res: Response) => {
  try {
    walletManager.clearWallets();
    res.json({ success: true, message: 'Wallets eliminadas' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== RUTAS DE JITO & BUNDLES ====================

app.post('/api/jito/calculate-tip', async (_req: Request, res: Response) => {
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

app.post('/api/jito/bundle-status', async (req: Request, res: Response) => {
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

// ==================== RUTAS DE SLIPPAGE ====================

app.post('/api/slippage/calculate', (req: Request, res: Response) => {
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

app.post('/api/slippage/calculate-bundle', (req: Request, res: Response) => {
  try {
    const { totalAmountSOL, walletCount, tokenLiquidity } = req.body;

    if (!totalAmountSOL || !walletCount) {
      res.status(400).json({ error: 'totalAmountSOL y walletCount requeridos' });
      return;
    }

    const slippageBps = slippageCalc.calculateBundleSlippage(
      parseFloat(totalAmountSOL),
      parseInt(walletCount),
      tokenLiquidity ? parseFloat(tokenLiquidity) : undefined
    );

    const distribution = slippageCalc.optimizeDistribution(
      parseFloat(totalAmountSOL),
      parseInt(walletCount),
      tokenLiquidity ? parseFloat(tokenLiquidity) : undefined
    );

    res.json({
      success: true,
      slippageBps,
      slippagePercent: slippageBps / 100,
      recommendedDistribution: distribution,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/slippage/estimate-impact', (req: Request, res: Response) => {
  try {
    const { amountSOL, tokenLiquidity } = req.body;

    if (!amountSOL || !tokenLiquidity) {
      res.status(400).json({ error: 'amountSOL y tokenLiquidity requeridos' });
      return;
    }

    const impact = slippageCalc.estimatePriceImpact(
      parseFloat(amountSOL),
      parseFloat(tokenLiquidity)
    );

    res.json({
      success: true,
      priceImpactPercent: impact,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/slippage/config', (_req: Request, res: Response) => {
  try {
    const slippageConfig = slippageCalc.getConfig();
    res.json({ success: true, config: slippageConfig });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== RUTAS DE ALT ====================

app.post('/api/alt/create', async (req: Request, res: Response) => {
  try {
    const { privateKey, addresses } = req.body;

    if (!privateKey) {
      res.status(400).json({ error: 'privateKey requerido' });
      return;
    }

    const authority = walletManager.getKeypairFromPrivateKey(privateKey);
    const walletAddresses = addresses
      ? addresses.map((addr: string) => new PublicKey(addr))
      : walletManager.getPublicKeys();

    const altAddress = await altManager.createBundleLookupTable(authority, walletAddresses);

    res.json({
      success: true,
      lookupTableAddress: altAddress.toBase58(),
      message: 'Address Lookup Table creada exitosamente',
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== RUTAS GENERALES ====================

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    success: true,
    status: 'operational',
    version: '2.0.0',
    features: {
      typescript: true,
      jito: true,
      addressLookupTables: true,
      dynamicSlippage: true,
    },
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/config', (_req: Request, res: Response) => {
  res.json({
    success: true,
    config: {
      rpcUrl: config.solanaRpcUrl,
      jitoUrl: config.jitoBlockEngineUrl,
      pumpfunProgramId: config.pumpfunProgramId,
      defaultBuyPercentage: config.defaultBuyPercentage,
      defaultSellPercentage: config.defaultSellPercentage,
      simulationEnabled: config.enableSimulation,
    },
  });
});

// Ruta principal
app.get('/', (_req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════╗
║   🚀 Pump.fun Bundle Bot PRO v2.0               ║
║   🔷 TypeScript Edition                          ║
╠══════════════════════════════════════════════════╣
║   📡 Servidor: http://localhost:${PORT}             ║
║   🌐 Interfaz: http://localhost:${PORT}             ║
║   🔧 API: http://localhost:${PORT}/api              ║
╠══════════════════════════════════════════════════╣
║   ⚡ Jito Bundles: ENABLED                       ║
║   📊 Address Lookup Tables: ENABLED              ║
║   💹 Dynamic Slippage: ENABLED                   ║
║   🧪 Simulation: ${config.enableSimulation ? 'ENABLED ' : 'DISABLED'}                    ║
╚══════════════════════════════════════════════════╝
  `);
  console.log('✅ Sistema profesional listo para operar');
  console.log('💰 Perfecto para tus 2000 USDT');
});

// Manejo de errores
process.on('uncaughtException', (error) => {
  console.error('❌ Error no capturado:', error);
});

process.on('unhandledRejection', (reason) => {
  console.error('❌ Promesa rechazada no manejada:', reason);
});

export default app;
