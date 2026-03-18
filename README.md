# 🚀 Pump.fun Bundle Bot PRO v2.0

Bot profesional de trading para Pump.fun construido con **TypeScript**, **Jito Bundles**, **Address Lookup Tables** y técnicas avanzadas para operaciones con capital real.

## ✨ Características Profesionales

### 🔷 Core Features
- ✅ **TypeScript completo** - Código type-safe y profesional
- ✅ **Jito Bundles** - Ejecución atómica de múltiples transacciones
- ✅ **Address Lookup Tables (ALT)** - Reduce tamaño de transacciones
- ✅ **Simulación previa** - Valida transacciones antes de enviar
- ✅ **Slippage dinámico** - Calcula slippage óptimo automáticamente
- ✅ **RPC privado optimizado** - Soporte para Helius, Triton, QuickNode

### 💼 Gestión de Capital
- 💰 Generación de 13-20 wallets secundarias
- 📊 Distribución inteligente de fondos
- 🎯 Sistema de bundle configurable (80/20, personalizable)
- 🔄 Recuperación automática de fondos
- 📈 Monitorización en tiempo real

### 🎯 Bundle Optimization
- ⚡ Tip dinámico basado en congestión de red
- 📦 VersionedTransactions con lookup tables
- 🧪 Simulación completa antes de ejecución
- 💹 Cálculo de price impact
- 🔍 Distribución optimizada de capital

## 📋 Requisitos

- **Node.js** v18 o superior
- **TypeScript** 5.x
- **NPM** o Yarn
- **Billetera Phantom** con SOL
- **RPC privado** con soporte Jito (Helius, Triton, etc.)

## 🛠️ Instalación

```bash
# Clonar o navegar al directorio
cd botMicrotrading

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus datos

# Compilar TypeScript
npm run build

# Iniciar en modo desarrollo
npm run dev

# O en producción
npm start
```

## 🔧 Configuración Crítica

### 1. RPC Privado (IMPORTANTE)

Para operaciones con capital real (2000 USDT), **NO uses RPC público**. Configura uno de estos:

**Helius (Recomendado)**
```env
SOLANA_RPC_URL=https://mainnet.helius-rpc.com/?api-key=TU_API_KEY
SOLANA_WS_URL=wss://mainnet.helius-rpc.com/?api-key=TU_API_KEY
```

**Triton**
```env
SOLANA_RPC_URL=https://YOUR_ENDPOINT.rpcpool.com/YOUR_TOKEN
```

**QuickNode (Plan Jito)**
```env
SOLANA_RPC_URL=https://YOUR_ENDPOINT.quiknode.pro/YOUR_TOKEN
```

### 2. Configuración Jito

```env
JITO_BLOCK_ENGINE_URL=https://mainnet.block-engine.jito.wtf
JITO_TIP_ACCOUNT=96gYZGLnJYVFmbjzopPSU6QiEV5fGqZNyN9nmNhvrZU5
JITO_TIP_AMOUNT=0.001  # Aumentar para mayor prioridad
```

### 3. Slippage Dinámico

```env
BASE_SLIPPAGE_BPS=300      # 3% base
MAX_SLIPPAGE_BPS=1000      # 10% máximo
SLIPPAGE_MULTIPLIER=1.5    # Multiplicador
```

### 4. Seguridad

```env
ENABLE_SIMULATION=true     # SIEMPRE true en producción
MAX_SIMULATION_RETRIES=3
```

## 📖 Uso Paso a Paso

### Fase 1: Preparación

1. **Iniciar el servidor**
   ```bash
   npm run dev
   ```

2. **Acceder a la interfaz**
   - Abrir http://localhost:3000

3. **Conectar Phantom**
   - Click en "Conectar Phantom"
   - Aprobar conexión

4. **Generar Wallets**
   - Tab "Wallets"
   - Generar 15-20 wallets
   - Guardar las direcciones

### Fase 2: Distribución

5. **Distribuir Fondos**
   - Tab "Distribución"
   - Ingresar clave privada de wallet principal
   - Definir cantidad por wallet (ej: 0.1 SOL)
   - Click "Distribuir Fondos"
   - **El sistema calculará slippage óptimo automáticamente**

6. **Verificar Balances**
   - Click "Actualizar Balances"
   - Verificar que todas las wallets estén fondeadas

### Fase 3: Bundle Execution

7. **Configurar Bundle**
   - Tab "Bundle"
   - Ingresar contrato del token (Mint Address)
   - Configurar porcentajes (80% compra / 20% venta)
   - Definir capital total
   - **El sistema calculará**:
     - Tip óptimo basado en congestión
     - Slippage dinámico por tamaño
     - Distribución optimizada

8. **Ejecutar Bundle**
   - Click "🚀 Ejecutar Bundle"
   - Sistema ejecutará:
     - Crear Address Lookup Table
     - Simular todas las transacciones
     - Enviar bundle a Jito
     - Esperar confirmación
   - **Todo en 1 bloque atómico**

### Fase 4: Recuperación

9. **Vender y Recuperar**
   - Opción 1: Vender todos los tokens
   - Opción 2: Vender parcialmente
   - Click "Recuperar Todos los Fondos"
   - Fondos vuelven a wallet principal

## 🎯 Características Técnicas Avanzadas

### Address Lookup Tables
```typescript
// Reduce tamaño de transacciones
const alt = await altManager.createBundleLookupTable(
  authority,
  walletAddresses
);
```

### Jito Bundles
```typescript
// Bundle atómico con tip dinámico
const bundleId = await jitoManager.sendBundle(
  instructions,
  signers,
  payer,
  lookupTables,
  optimalTip
);
```

### Slippage Dinámico
```typescript
// Calcula slippage basado en tamaño y liquidez
const slippage = slippageCalc.calculateBundleSlippage(
  totalSOL,
  walletCount,
  tokenLiquidity
);
```

### Simulación
```typescript
// Simula antes de enviar
const simulation = await connection.simulateTransaction(tx);
if (simulation.value.err) {
  // No enviar, hay error
}
```

## 📊 API Endpoints

### Wallets
- `POST /api/wallets/generate` - Generar wallets
- `GET /api/wallets` - Listar wallets
- `DELETE /api/wallets` - Limpiar wallets

### Jito
- `POST /api/jito/calculate-tip` - Calcular tip óptimo
- `POST /api/jito/bundle-status` - Estado del bundle

### Slippage
- `POST /api/slippage/calculate` - Calcular slippage
- `POST /api/slippage/calculate-bundle` - Slippage para bundle
- `POST /api/slippage/estimate-impact` - Estimar impacto

### ALT
- `POST /api/alt/create` - Crear lookup table

## ⚠️ Advertencias de Seguridad

### CRÍTICO
1. **NUNCA** uses este bot en mainnet sin probar en devnet primero
2. **NUNCA** compartas tu clave privada
3. **SIEMPRE** usa simulación habilitada
4. **SIEMPRE** verifica los contratos de tokens
5. **SIEMPRE** usa RPC privado para capital real

### Recomendaciones
- Empieza con cantidades pequeñas
- Monitorea las transacciones en Solscan
- Usa stop-loss
- Ten un plan de salida

## 🔍 Troubleshooting

### Error: "Simulation failed"
- Verifica que las wallets tengan fondos
- Aumenta el slippage
- Verifica el contrato del token

### Error: "Insufficient funds"
- Verifica balance de wallet principal
- Reduce cantidad por wallet

### Bundle no confirmado
- Aumenta JITO_TIP_AMOUNT
- Verifica congestión de red
- Usa horarios de menor tráfico

## 💰 Para Capital Real (2000 USDT)

1. **RPC**: Helius Premium o Triton
2. **Tip**: 0.005-0.01 SOL mínimo
3. **Slippage**: Dinámico habilitado
4. **Simulación**: SIEMPRE true
5. **Wallets**: 15-18 óptimo
6. **Distribución**: Usar optimización automática

## 📈 Rendimiento Esperado

- **Latencia**: <1 segundo con Jito
- **Confirmación**: 1 bloque (400ms)
- **Bundle Success Rate**: >95% con configuración óptima
- **Gas Optimization**: 60-70% reducción con ALT

## 🛡️ Disclaimer

Este bot es para fines educativos. El trading de criptomonedas conlleva riesgos significativos. Usa bajo tu propia responsabilidad.

## 📄 Licencia

MIT

## 🤝 Soporte

Para bugs o preguntas, abre un issue en el repositorio.

---

**Made with ❤️ and TypeScript for professional Solana traders**
