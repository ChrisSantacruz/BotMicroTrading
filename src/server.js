const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const WalletManager = require('./modules/walletManager');
const FundsDistributor = require('./modules/fundsDistributor');
const PumpFunBundler = require('./modules/pumpFunBundler');
const TokenMonitor = require('./modules/tokenMonitor');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Inicializar módulos
const walletManager = new WalletManager();
const fundsDistributor = new FundsDistributor(walletManager);
const pumpFunBundler = new PumpFunBundler(walletManager);
const tokenMonitor = new TokenMonitor();

// ==================== RUTAS DE WALLETS ====================

// Generar nuevas wallets
app.post('/api/wallets/generate', (req, res) => {
  try {
    const { count = 15 } = req.body;
    
    if (count < 1 || count > 30) {
      return res.status(400).json({ error: 'El número debe estar entre 1 y 30' });
    }

    const wallets = walletManager.generateWallets(count);
    res.json({ 
      success: true, 
      wallets: walletManager.exportPublicAddresses(),
      message: `${count} wallets generadas exitosamente`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener todas las wallets
app.get('/api/wallets', (req, res) => {
  try {
    const wallets = walletManager.exportPublicAddresses();
    const stats = walletManager.getStats();
    res.json({ success: true, wallets, stats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Limpiar wallets
app.delete('/api/wallets', (req, res) => {
  try {
    walletManager.clearWallets();
    res.json({ success: true, message: 'Wallets eliminadas' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== RUTAS DE FONDOS ====================

// Distribuir fondos desde wallet principal
app.post('/api/funds/distribute', async (req, res) => {
  try {
    const { privateKey, amountPerWallet } = req.body;

    if (!privateKey || !amountPerWallet) {
      return res.status(400).json({ error: 'Faltan parámetros requeridos' });
    }

    const mainKeypair = walletManager.getKeypairFromPrivateKey(privateKey);
    const result = await fundsDistributor.distributeFromMain(mainKeypair, amountPerWallet);

    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Recuperar fondos a wallet principal
app.post('/api/funds/recover', async (req, res) => {
  try {
    const { mainWalletAddress } = req.body;

    if (!mainWalletAddress) {
      return res.status(400).json({ error: 'Falta la dirección de la wallet principal' });
    }

    const result = await fundsDistributor.recoverAllFunds(mainWalletAddress);
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Actualizar balances de todas las wallets
app.post('/api/funds/update-balances', async (req, res) => {
  try {
    const balances = await fundsDistributor.updateAllBalances();
    res.json({ success: true, balances });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener balance de una wallet específica
app.get('/api/funds/balance/:publicKey', async (req, res) => {
  try {
    const { publicKey } = req.params;
    const balance = await fundsDistributor.getBalance(publicKey);
    res.json({ success: true, publicKey, balance });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== RUTAS DE BUNDLE ====================

// Ejecutar bundle
app.post('/api/bundle/execute', async (req, res) => {
  try {
    const {
      tokenMint,
      buyPercentage = 80,
      sellPercentage = 20,
      totalAmountSOL,
      slippageBps = 500,
      priorityFee = 0.0001
    } = req.body;

    if (!tokenMint || !totalAmountSOL) {
      return res.status(400).json({ error: 'Faltan parámetros requeridos' });
    }

    const result = await pumpFunBundler.executeBundle({
      tokenMint,
      buyPercentage,
      sellPercentage,
      totalAmountSOL,
      slippageBps,
      priorityFee
    });

    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Vender todos los tokens
app.post('/api/bundle/sell-all', async (req, res) => {
  try {
    const { tokenMint, slippageBps = 500, priorityFee = 0.0001 } = req.body;

    if (!tokenMint) {
      return res.status(400).json({ error: 'Falta el token mint' });
    }

    const result = await pumpFunBundler.sellAllTokens(tokenMint, slippageBps, priorityFee);
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== RUTAS DE MONITORIZACIÓN ====================

// Añadir token al monitoreo
app.post('/api/monitor/add', (req, res) => {
  try {
    const { tokenMint, targetPrice, targetMcap, stopLoss } = req.body;

    if (!tokenMint) {
      return res.status(400).json({ error: 'Falta el token mint' });
    }

    tokenMonitor.addToken(tokenMint, {
      targetPrice,
      targetMcap,
      stopLoss
    });

    res.json({ success: true, message: 'Token añadido al monitoreo' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remover token del monitoreo
app.delete('/api/monitor/:tokenMint', (req, res) => {
  try {
    const { tokenMint } = req.params;
    tokenMonitor.removeToken(tokenMint);
    res.json({ success: true, message: 'Token removido del monitoreo' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener estado del monitoreo
app.get('/api/monitor/status', async (req, res) => {
  try {
    const status = await tokenMonitor.getMonitoringStatus();
    res.json({ success: true, status });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener alertas
app.get('/api/monitor/alerts', (req, res) => {
  try {
    const alerts = tokenMonitor.getAllAlerts();
    res.json({ success: true, alerts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Limpiar alertas de un token
app.delete('/api/monitor/:tokenMint/alerts', (req, res) => {
  try {
    const { tokenMint } = req.params;
    tokenMonitor.clearAlerts(tokenMint);
    res.json({ success: true, message: 'Alertas limpiadas' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener información de un token
app.get('/api/monitor/token/:tokenMint', async (req, res) => {
  try {
    const { tokenMint } = req.params;
    const info = await tokenMonitor.getTokenInfo(tokenMint);
    res.json({ success: true, info });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== RUTAS GENERALES ====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    status: 'operational',
    timestamp: new Date().toISOString()
  });
});

// Ruta principal - servir interfaz web
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Iniciar monitoreo de tokens (opcional)
tokenMonitor.startMonitoring((result) => {
  console.log('🔔 Alerta detectada:', result.alerts);
  // Aquí podrías agregar notificaciones, webhooks, etc.
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║   🚀 Pump.fun Bundle Bot Iniciado          ║
╠════════════════════════════════════════════╣
║   📡 Servidor: http://localhost:${PORT}       ║
║   🌐 Interfaz: http://localhost:${PORT}       ║
║   🔧 API: http://localhost:${PORT}/api        ║
╚════════════════════════════════════════════╝
  `);
  console.log('✅ Servidor listo para recibir solicitudes');
  console.log('📊 Monitoreo de tokens activo');
});

// Manejo de errores
process.on('uncaughtException', (error) => {
  console.error('❌ Error no capturado:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promesa rechazada no manejada:', reason);
});

module.exports = app;
