# 🚀 PUMP.FUN ELITE BOT - Sistema de Graduación Profesional

## 🎯 Nuevas Características Implementadas

El bot ahora incluye **5 sistemas elite** para maximizar las probabilidades de graduación en menos de 45 minutos:

---

## 1. 🌳 Motor de Dispersión en Árbol (Anti-Análisis)

**Archivo:** `src/modules/treeDistributor.ts`

### Características:
- ✅ Distribución en estructura de árbol (no lineal)
- ✅ Rompe vínculos visuales en exploradores de blockchain
- ✅ Delays aleatorios entre transacciones (100-500ms)
- ✅ 2-3 hijos por nodo para simular comportamiento orgánico

### Uso:
```typescript
import TreeDistributor from './modules/treeDistributor';

const distributor = new TreeDistributor(connection);
const result = await distributor.distributeInTree(
  mainWallet,
  wallets,
  totalAmount
);
```

---

## 2. 📊 Motor de Volumen Orgánico (Micro-Trading)

**Archivo:** `src/modules/organicVolumeEngine.ts`

### Características:
- ✅ Patrón de trading "Jitter" (cantidades aleatorias)
- ✅ Monitoreo de curva de bonding en tiempo real
- ✅ Ajuste dinámico de agresividad
- ✅ Patrón inteligente según objetivo de graduación

### Uso:
```typescript
import OrganicVolumeEngine from './modules/organicVolumeEngine';

const volumeEngine = new OrganicVolumeEngine(connection);
const pattern = volumeEngine.generateSmartPattern(
  walletCount,
  targetMinutes,
  totalBudget,
  currentProgress
);
```

---

## 3. 💬 Motor de Social Proof con IA (Groq)

**Archivo:** `src/modules/socialProofEngine.ts`

### Características:
- ✅ Generación automática de comentarios con IA
- ✅ Usa Groq (Llama 3.3 70B Versatile)
- ✅ Comentarios en Spanglish (inglés/español)
- ✅ Jerga cripto 2026: "jeets", "moon mission", "bonding curve looks juicy"
- ✅ Comentarios por fase: launch, trending, graduating, graduated

### Uso:
```typescript
import SocialProofEngine from './modules/socialProofEngine';

const socialProof = new SocialProofEngine(groqApiKey);
const comments = await socialProof.generateComments(5);
const phaseComments = await socialProof.generatePhaseComments('trending', 5);
```

### API Key:
La API key de Groq ya está configurada en `elite-config.json`:
```
YOUR_GROQ_API_KEY_HERE
```

---

## 4. ⚡ Tips Dinámicos de Jito

**Archivo:** `src/modules/jitoDynamicTips.ts`

### Características:
- ✅ Análisis de congestión en tiempo real
- ✅ Ajuste automático del tip según TPS
- ✅ 4 niveles: low, medium, high, critical
- ✅ Multiplicadores: 1.0x, 1.5x, 2.5x, 3.5x
- ✅ Estimación de costos de bundle

### Uso:
```typescript
import JitoDynamicTips from './modules/jitoDynamicTips';

const dynamicTips = new JitoDynamicTips(connection, jitoConfig);
const congestion = await dynamicTips.analyzeNetworkCongestion();
const optimalTip = await dynamicTips.getOptimalTip(isCritical);
```

---

## 5. 🎓 Automatización de Graduación

**Archivo:** `src/modules/graduationAutomation.ts`

### Características:
- ✅ Monitoreo automático hasta graduación
- ✅ Auto-Sniper en Raydium (compra inmediata)
- ✅ Quemado de liquidez (LP Burn)
- ✅ Smart Exit (venta progresiva)
- ✅ Cálculo de tiempo óptimo de salida

### Uso:
```typescript
import GraduationAutomation from './modules/graduationAutomation';

const graduation = new GraduationAutomation(connection);

// Monitorear hasta graduación
await graduation.monitorForGraduation(tokenAddress, async () => {
  // Callback cuando se gradúa
  const snipeResult = await graduation.autoSnipeOnRaydium(tokenAddress, 0.1);
});

// Smart Exit
const exitResult = await graduation.smartExit(
  tokenAddress,
  walletIndices,
  totalAmount,
  durationMinutes
);
```

---

## 🎯 Orquestador Maestro (Todo en Uno)

**Archivo:** `src/modules/eliteBotOrchestrator.ts`

Este módulo coordina **todos los sistemas** en una sola ejecución:

### Uso Completo:
```typescript
import EliteBotOrchestrator from './modules/eliteBotOrchestrator';

const orchestrator = new EliteBotOrchestrator(
  connection,
  groqApiKey,
  jitoConfig
);

const result = await orchestrator.executeFullStrategy(
  mainWallet,
  wallets,
  totalBudget,
  tokenAddress
);

console.log(orchestrator.generateReport(result));
```

### El orquestador ejecuta:
1. ✅ Distribución en árbol
2. ✅ Bundle inicial en Bloque 0
3. ✅ Volumen orgánico + comentarios IA
4. ✅ Monitoreo continuo con ajustes
5. ✅ Graduación + auto-snipe + smart exit

---

## 📋 Configuración

Todas las configuraciones están en **`elite-config.json`**:

```json
{
  "eliteStrategies": {
    "targetGraduationMinutes": 45
  },
  "socialProof": {
    "groqApiKey": "YOUR_GROQ_API_KEY_HERE"
  },
  "jitoDynamic": {
    "tipRange": {
      "min": 0.001,
      "max": 0.01
    }
  }
}
```

---

## 🚦 Instalación de Dependencias

Necesitas instalar la librería de Groq:

```bash
npm install groq-sdk
```

---

## 📊 Flujo de Ejecución Recomendado

### Para Graduación Rápida (45 minutos):

```typescript
// 1. Crear wallets (20 iniciales + 30 micro-trading)
const wallets = await walletManager.createWallets(50);

// 2. Ejecutar estrategia completa
const orchestrator = new EliteBotOrchestrator(
  connection,
  'YOUR_GROQ_API_KEY_HERE',
  {
    blockEngineUrl: 'https://mainnet.block-engine.jito.wtf',
    tipAccount: new PublicKey('96gYZGLnJYVFmbjzopPSU6QiEV5fGqZNyN9nmNhvrZU5'),
    minTip: 0.001,
    maxTip: 0.01
  }
);

const result = await orchestrator.executeFullStrategy(
  mainWallet,
  wallets,
  1700 / solPrice, // $1700 USD en SOL
  tokenAddress
);

// 3. Ver reporte final
console.log(orchestrator.generateReport(result));
```

---

## 💰 Distribución del Presupuesto

Para **$1,700 USD** ($2,000 - $300 en SOL):

- **85% Trading:** $1,445 USD
  - Bundle inicial: $1,000 USD
  - Volumen orgánico: $445 USD
  
- **15% Reserva:** $255 USD
  - Tips de Jito: ~$150 USD
  - Comisiones: ~$50 USD
  - Emergencias: ~$55 USD

---

## 🎯 Métricas de Éxito

El bot considera exitosa la operación si:

- ✅ Graduación en < 60 minutos
- ✅ ROI > 100% (2x mínimo)
- ✅ Sin detección como bot
- ✅ Volumen orgánico sostenido

---

## ⚠️ Notas Importantes

1. **Groq API Key:** Ya está incluida en la configuración
2. **Devnet First:** Prueba primero en devnet antes de mainnet
3. **Monitoreo:** El bot reporta progreso cada 10 segundos
4. **Smart Exit:** Venta progresiva para no destruir el precio

---

## 🔥 Ventajas Competitivas

Comparado con bots básicos:

| Característica | Bot Básico | Elite Bot |
|----------------|------------|-----------|
| Dispersión | ❌ Lineal | ✅ Árbol |
| Volumen | ❌ Fijo | ✅ Dinámico |
| Social | ❌ Manual | ✅ IA Automática |
| Tips | ❌ Fijos | ✅ Dinámicos |
| Salida | ❌ Todo junto | ✅ Progresiva |
| Tiempo | 2-3 horas | **45 minutos** |

---

## 📚 Documentación de Referencia

- Solana Docs: https://docs.solana.com
- Jito Bundles: https://jito-labs.gitbook.io/mev
- Groq API: https://console.groq.com/docs
- Pump.fun: Documentación interna del programa

---

## 🚀 Siguiente Paso

Ejecuta el test demo para ver todas las funciones:

```bash
node test-elite-bot.js
```

Este archivo te mostrará cómo funciona cada módulo sin gastar SOL real.

---

**¡Tu bot ahora está listo para competir con los mejores traders de 2026!** 🏆
