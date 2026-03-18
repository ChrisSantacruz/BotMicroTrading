# 🔬 Ejemplos Avanzados de Código

## Ejemplo 1: Bundle Completo con TypeScript

```typescript
import { Connection, Keypair, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { AddressLookupTableManager } from './modules/addressLookupTable';
import { JitoBundleManager } from './modules/jitoBundleManager';
import { DynamicSlippageCalculator } from './modules/dynamicSlippage';
import WalletManager from './modules/walletManager';

async function executeProfessionalBundle() {
  // 1. Inicializar
  const connection = new Connection('YOUR_RPC_URL', 'confirmed');
  const walletManager = new WalletManager();
  const altManager = new AddressLookupTableManager(connection);
  const jitoManager = new JitoBundleManager(connection);
  const slippageCalc = new DynamicSlippageCalculator();

  // 2. Configuración
  const mainKeypair = Keypair.fromSecretKey(/* tu secret key */);
  const tokenMint = 'TOKEN_MINT_ADDRESS';
  const totalCapital = 10; // SOL

  // 3. Generar wallets
  walletManager.generateWallets(18);
  const wallets = walletManager.getSecondaryWallets();

  // 4. Crear Address Lookup Table
  const walletAddresses = wallets.map(w => new PublicKey(w.publicKey));
  const altAddress = await altManager.createBundleLookupTable(
    mainKeypair,
    walletAddresses
  );

  console.log('✅ ALT creada:', altAddress.toBase58());

  // 5. Calcular slippage óptimo
  const slippage = slippageCalc.calculateBundleSlippage(
    totalCapital,
    18,
    50 // liquidez estimada
  );

  console.log(`💹 Slippage calculado: ${slippage} bps`);

  // 6. Calcular tip óptimo
  const optimalTip = await jitoManager.calculateOptimalTip();

  console.log(`💰 Tip óptimo: ${optimalTip / LAMPORTS_PER_SOL} SOL`);

  // 7. Preparar instrucciones de compra
  const buyInstructions = []; // Array de TransactionInstruction[]
  const buySigners = []; // Array de Keypair[]

  // ... (aquí añadirías las instrucciones de Pump.fun)

  // 8. Obtener ALT Account
  const lookupTableAccount = await altManager.getLookupTable(altAddress);

  // 9. Enviar bundle
  const bundleId = await jitoManager.sendBundle(
    buyInstructions,
    buySigners,
    mainKeypair,
    lookupTableAccount ? [lookupTableAccount] : undefined,
    optimalTip
  );

  console.log('🚀 Bundle enviado:', bundleId);

  // 10. Esperar confirmación
  const confirmed = await jitoManager.waitForBundleConfirmation(bundleId, 60000);

  if (confirmed) {
    console.log('✅ Bundle confirmado!');
  } else {
    console.error('❌ Bundle no confirmado');
  }
}
```

## Ejemplo 2: Distribución Optimizada de Fondos

```typescript
import { Connection, SystemProgram, Transaction, sendAndConfirmTransaction } from '@solana/web3.js';
import WalletManager from './modules/walletManager';

async function distributeWithOptimization() {
  const connection = new Connection('YOUR_RPC_URL');
  const walletManager = new WalletManager();
  const slippageCalc = new DynamicSlippageCalculator();

  const mainKeypair = /* tu keypair */;
  const wallets = walletManager.getSecondaryWallets();
  const totalAmount = 10; // SOL

  // Obtener distribución optimizada
  const distribution = slippageCalc.optimizeDistribution(
    totalAmount,
    wallets.length
  );

  console.log('📊 Distribución optimizada:');
  distribution.forEach((amount, i) => {
    console.log(`  Wallet ${i + 1}: ${amount.toFixed(4)} SOL`);
  });

  // Enviar en lotes
  const batchSize = 5;
  for (let i = 0; i < wallets.length; i += batchSize) {
    const batch = wallets.slice(i, i + batchSize);

    const promises = batch.map((wallet, index) => {
      const globalIndex = i + index;
      const amount = distribution[globalIndex];

      return sendSOL(
        connection,
        mainKeypair,
        wallet.publicKey,
        amount
      );
    });

    await Promise.all(promises);
    console.log(`✅ Lote ${Math.floor(i / batchSize) + 1} completado`);

    // Pausa entre lotes
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}

async function sendSOL(
  connection: Connection,
  from: Keypair,
  to: string,
  amount: number
) {
  const transaction = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: from.publicKey,
      toPubkey: new PublicKey(to),
      lamports: Math.floor(amount * LAMPORTS_PER_SOL),
    })
  );

  return await sendAndConfirmTransaction(connection, transaction, [from]);
}
```

## Ejemplo 3: Simulación Avanzada

```typescript
import { Connection, VersionedTransaction } from '@solana/web3.js';

async function simulateWithRetries(
  connection: Connection,
  transaction: VersionedTransaction,
  maxRetries: number = 3
): Promise<boolean> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const simulation = await connection.simulateTransaction(transaction, {
        commitment: 'processed',
        replaceRecentBlockhash: true,
      });

      if (simulation.value.err) {
        console.error(`❌ Simulación falló (intento ${i + 1}):`, simulation.value.err);
        console.error('Logs:', simulation.value.logs);

        // Analizar error
        if (JSON.stringify(simulation.value.err).includes('InsufficientFunds')) {
          console.error('💰 Error: Fondos insuficientes');
          return false;
        }

        if (JSON.stringify(simulation.value.err).includes('Slippage')) {
          console.error('💹 Error: Slippage tolerance exceeded');
          // Podrías aumentar slippage automáticamente aquí
        }

        // Reintentar
        await new Promise(resolve => setTimeout(resolve, 1000));
        continue;
      }

      // Éxito
      console.log('✅ Simulación exitosa');
      console.log(`⚡ Compute units: ${simulation.value.unitsConsumed}`);
      return true;

    } catch (error) {
      console.error(`❌ Error en simulación (intento ${i + 1}):`, error);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  return false;
}
```

## Ejemplo 4: Monitoreo de Token en Tiempo Real

```typescript
import { Connection, PublicKey } from '@solana/web3.js';
import axios from 'axios';

class TokenMonitor {
  private connection: Connection;
  private tokenMint: string;
  private checkInterval: number;
  private intervalId?: NodeJS.Timeout;

  constructor(connection: Connection, tokenMint: string, checkInterval: number = 5000) {
    this.connection = connection;
    this.tokenMint = tokenMint;
    this.checkInterval = checkInterval;
  }

  async start(callbacks: {
    onPriceChange?: (price: number, change: number) => void;
    onTargetReached?: (price: number, target: number) => void;
    onStopLoss?: (price: number, stopLoss: number) => void;
  }) {
    let lastPrice = 0;

    this.intervalId = setInterval(async () => {
      try {
        // Obtener info del token
        const tokenInfo = await this.getTokenInfo();

        if (tokenInfo.price !== lastPrice) {
          const change = ((tokenInfo.price - lastPrice) / lastPrice) * 100;

          if (callbacks.onPriceChange) {
            callbacks.onPriceChange(tokenInfo.price, change);
          }

          lastPrice = tokenInfo.price;
        }

        // Verificar objetivos
        // ... lógica de targets

      } catch (error) {
        console.error('Error monitoreando token:', error);
      }
    }, this.checkInterval);

    console.log(`📊 Monitoreo iniciado para ${this.tokenMint}`);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      console.log('⏸️ Monitoreo detenido');
    }
  }

  private async getTokenInfo() {
    // Implementar según API de Pump.fun
    const response = await axios.get(`https://api.pumpfun.com/token/${this.tokenMint}`);
    return response.data;
  }
}
```

## Ejemplo 5: Cálculo de ROI y Métricas

```typescript
interface TradeMetrics {
  invested: number;
  received: number;
  roi: number;
  fees: number;
  netProfit: number;
  priceImpact: number;
}

function calculateTradeMetrics(
  invested: number,
  received: number,
  fees: {
    gas: number;
    jito: number;
    alt: number;
  },
  initialPrice: number,
  finalPrice: number
): TradeMetrics {
  const totalFees = fees.gas + fees.jito + fees.alt;
  const netReceived = received - totalFees;
  const netProfit = netReceived - invested;
  const roi = ((netProfit / invested) * 100);
  const priceImpact = ((finalPrice - initialPrice) / initialPrice) * 100;

  return {
    invested,
    received: netReceived,
    roi,
    fees: totalFees,
    netProfit,
    priceImpact,
  };
}

// Uso
const metrics = calculateTradeMetrics(
  10, // 10 SOL invertidos
  12.5, // 12.5 SOL recibidos
  {
    gas: 0.002,
    jito: 0.005,
    alt: 0.002,
  },
  0.00001, // precio inicial token
  0.000015 // precio final token
);

console.log(`
📊 Métricas del Trade:
💰 Invertido: ${metrics.invested} SOL
💵 Recibido: ${metrics.received} SOL
📈 ROI: ${metrics.roi.toFixed(2)}%
💸 Fees: ${metrics.fees} SOL
💎 Profit Neto: ${metrics.netProfit} SOL
📉 Price Impact: ${metrics.priceImpact.toFixed(2)}%
`);
```

## Ejemplo 6: Estrategia de Recuperación con Stop Loss

```typescript
async function executeWithStopLoss(
  tokenMint: string,
  config: {
    targetProfit: number; // 50 = 50%
    stopLoss: number; // -10 = -10%
    checkInterval: number;
  }
) {
  const walletManager = new WalletManager();
  const wallets = walletManager.getWalletsByStatus(WalletStatus.ACTIVE);

  let initialInvestment = 0;
  // ... calcular inversión inicial

  const monitor = new TokenMonitor(connection, tokenMint, config.checkInterval);

  await monitor.start({
    onPriceChange: async (price, change) => {
      const currentValue = 0; // calcular valor actual
      const profitPercent = ((currentValue - initialInvestment) / initialInvestment) * 100;

      console.log(`💹 Precio: $${price}, Cambio: ${change.toFixed(2)}%, Profit: ${profitPercent.toFixed(2)}%`);

      // Target alcanzado
      if (profitPercent >= config.targetProfit) {
        console.log('🎯 Target alcanzado! Vendiendo...');
        await sellAllTokens(tokenMint);
        monitor.stop();
      }

      // Stop loss
      if (profitPercent <= config.stopLoss) {
        console.log('🛑 Stop loss activado! Vendiendo...');
        await sellAllTokens(tokenMint);
        monitor.stop();
      }
    },
  });
}
```

## Ejemplo 7: Logging Profesional

```typescript
import fs from 'fs';
import path from 'path';

class Logger {
  private logFile: string;

  constructor(logDir: string = './logs') {
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }

    const date = new Date().toISOString().split('T')[0];
    this.logFile = path.join(logDir, `bundle-${date}.log`);
  }

  log(level: 'INFO' | 'WARN' | 'ERROR', message: string, data?: any) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      data,
    };

    // Console
    console.log(`[${timestamp}] ${level}: ${message}`);
    if (data) console.log(data);

    // File
    fs.appendFileSync(
      this.logFile,
      JSON.stringify(logEntry) + '\n'
    );
  }

  info(message: string, data?: any) {
    this.log('INFO', message, data);
  }

  warn(message: string, data?: any) {
    this.log('WARN', message, data);
  }

  error(message: string, data?: any) {
    this.log('ERROR', message, data);
  }
}

// Uso
const logger = new Logger();

logger.info('Bundle iniciado', {
  tokenMint: 'abc123...',
  wallets: 18,
  capital: 10,
});

logger.error('Bundle falló', {
  error: 'Simulation failed',
  details: '...',
});
```

---

## 🎯 Notas Finales

Estos ejemplos muestran patrones profesionales para:
- Manejo de errores robusto
- Reintentos inteligentes
- Monitoreo en tiempo real
- Métricas y logging
- Estrategias de salida

**Combina estos patrones con tu lógica de negocio para crear un bot de nivel producción.**
