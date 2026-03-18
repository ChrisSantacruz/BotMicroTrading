# 🧪 GUÍA COMPLETA DE TESTING EN DEVNET

Esta guía te ayudará a probar **TODAS** las funcionalidades del Elite Bot v3.0 en Devnet **ANTES** de arriesgar tu inversión de $1,700 USD en mainnet.

## 📋 Tabla de Contenidos

1. [Preparación del Entorno](#preparación-del-entorno)
2. [Obtener SOL de Devnet](#obtener-sol-de-devnet)
3. [Tests Unitarios](#tests-unitarios)
4. [Test de Integración Completa](#test-de-integración-completa)
5. [Test del Sistema de Graduación Manual](#test-del-sistema-de-graduación-manual)
6. [Test de Comentarios IA en Pump.fun](#test-de-comentarios-ia-en-pumpfun)
7. [Validación Final](#validación-final)

---

## 🔧 Preparación del Entorno

### 1. Configurar Devnet

El archivo `devnet-config.json` ya está creado con estos parámetros:

```json
{
  "network": "devnet",
  "rpcEndpoint": "https://api.devnet.solana.com",
  "jitoBlockEngineUrl": "https://devnet.block-engine.jito.wtf",
  "strategy": {
    "injectionSOL": 8.5,
    "reserveSOL": 0.5
  }
}
```

### 2. Variables de Entorno

Crea un archivo `.env` (si no existe):

```bash
# DevNet
SOLANA_RPC_DEVNET=https://api.devnet.solana.com

# Mainnet (para cuando estés listo)
SOLANA_RPC_MAINNET=https://api.mainnet-beta.solana.com

# IA Groq
GROQ_API_KEY=YOUR_GROQ_API_KEY_HERE
```

---

## 💰 Obtener SOL de Devnet

### Opción 1: Comando CLI

```bash
# Instalar Solana CLI (si no lo tienes)
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"

# Solicitar 2 SOL (máximo por request)
solana airdrop 2 <TU_WALLET_ADDRESS> --url devnet
```

### Opción 2: Faucet Web

Visita: **https://faucet.solana.com/**

1. Pega tu wallet address
2. Selecciona "Devnet"
3. Click en "Airdrop"
4. Recibirás 1-2 SOL

### Opción 3: Faucet Alternativo

Visita: **https://solfaucet.com/**

---

## 🧪 Tests Unitarios

### Ejecutar Suite Completa

```bash
npm run test:devnet
```

O manualmente:

```bash
npx ts-node test-devnet.ts
```

### Qué Tests Se Ejecutan:

#### ✅ TEST 1: Conectividad RPC
- Verifica conexión a Devnet
- Obtiene versión de Solana
- Verifica block height actual

#### ✅ TEST 2: Gestión de Wallets
- Genera 5 wallets de prueba
- Verifica balances
- Guarda en `test-wallets-devnet.json`

#### ✅ TEST 3: Interacción con IA (Groq)
- Genera 3 comentarios diferentes
- Verifica tiempo de respuesta
- Valida unicidad de respuestas

#### ✅ TEST 4: Solicitud de SOL desde Faucet
- Solicita 2 SOL desde faucet
- Confirma transacción
- Verifica balance actualizado

#### ✅ TEST 5: Performance de Red
- Analiza TPS (transacciones por segundo)
- Determina nivel de congestión
- Recomienda ajustes de fee

#### ✅ TEST 6: Simulación de Transacción
- Simula transferencia SOL
- Verifica logs de ejecución
- Valida sin errores

### Resultado Esperado:

```
==================================================
DEVNET TEST SUITE - ELITE BOT v3.0
==================================================

[TEST 1] Probando conectividad RPC...
✓ PASSED - RPC Connectivity (234ms)

[TEST 2] Probando gestión de wallets...
✓ PASSED - Wallet Management (567ms)

[TEST 3] Probando interacción con IA...
✓ PASSED - AI Interaction (1234ms)

[TEST 4] Solicitando SOL de devnet faucet...
✓ PASSED - Request Devnet SOL (5678ms)

[TEST 5] Probando performance de red...
✓ PASSED - Network Performance (890ms)

[TEST 6] Probando simulación de transacción...
✓ PASSED - Transaction Simulation (456ms)

==================================================
RESUMEN DE TESTS
==================================================

Tests ejecutados: 6
Pasados: 6
Fallidos: 0
Tiempo total: 9.06s

✓ TODOS LOS TESTS PASARON
✓ Sistema listo para pruebas en Devnet
```

---

## 🔗 Test de Integración Completa

### Flujo Completo: Crear Token → Inyectar → Graduar

#### Paso 1: Crear Token de Prueba en Pump.fun (Devnet)

**IMPORTANTE**: Pump.fun tiene versión devnet limitada. Alternativas:

1. Crear token SPL manualmente en Devnet
2. Usar token de prueba existente
3. Simular comportamiento con mocks

#### Paso 2: Configurar Bot para Devnet

```bash
# Copiar configuración devnet
cp devnet-config.json elite-config.json

# O especificar al iniciar
CONFIG_FILE=devnet-config.json npm start
```

#### Paso 3: Ejecutar Estrategia Completa

1. **Abrir dashboard**: http://localhost:3000

2. **Cargar wallets de prueba**:
   ```javascript
   // En consola del navegador
   fetch('/api/wallets/load', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({
       filePath: './test-wallets-devnet.json'
     })
   })
   ```

3. **Iniciar estrategia**:
   - Token Address: `<TU_TOKEN_DEVNET>`
   - Click "🚀 Iniciar Estrategia Elite"

4. **Monitorear Progreso**:
   - Fase 1: Distribución Tree (13-50 wallets)
   - Fase 2: Bundle Injection (compras simultáneas)
   - Fase 3: Organic Volume (micro-trading)
   - Fase 4: AI Social Proof (comentarios)
   - Fase 5: Monitoring → Graduación

### Verificación en Block Explorer

Devnet Explorer: **https://explorer.solana.com/?cluster=devnet**

Busca tus transacciones por:
- Wallet address
- Token address
- Transaction signature

---

## 🎓 Test del Sistema de Graduación Manual

### Escenario: Token Graduó a Raydium

#### Paso 1: Detectar Graduación

```bash
# Endpoint API
POST /api/graduation/detect
{
  "tokenAddress": "TU_TOKEN_ADDRESS"
}
```

**Respuesta esperada**:
```json
{
  "success": true,
  "graduated": true,
  "state": {
    "tokenAddress": "...",
    "raydiumPoolAddress": "...",
    "graduationTime": "2024-01-15T10:30:00.000Z",
    "autoSnipeExecuted": true
  }
}
```

#### Paso 2: Calcular P&L de Todas las Wallets

```bash
POST /api/graduation/calculate-pnl
{
  "tokenAddress": "TU_TOKEN_ADDRESS",
  "wallets": [...],
  "initialInvestmentPerWallet": 0.425
}
```

**Respuesta esperada**:
```json
{
  "success": true,
  "wallets": [
    {
      "walletId": 0,
      "address": "...",
      "tokenBalance": 1234567.89,
      "tokenValue": 0.85,
      "initialInvestment": 0.425,
      "profitLoss": 0.425,
      "profitLossPercent": 100.0,
      "status": "holding"
    }
  ],
  "totalProfitLoss": 8.5,
  "totalROI": 200.0
}
```

#### Paso 3: Probar Panel de Graduación Manual

1. **Verificar que aparezca el panel** cuando se detecta graduación
2. **Ver P&L de cada wallet** con colores (verde = profit, rojo = loss)
3. **Configurar % de venta** para cada wallet (0-100%)
4. **Vender wallet individual**:
   - Configurar % a vender
   - Click "Vender"
   - Verificar TX en explorer

5. **Venta inteligente masiva**:
   - Configurar % para varias wallets
   - Click "💎 Ejecutar Ventas Inteligentes"
   - Sistema vende en 30 min con intervalos
   - Verificar distribución temporal

#### Paso 4: Validar Ventas

```bash
# Ver estado de graduación
GET /api/graduation/state/TU_TOKEN_ADDRESS

# Ver wallets vendidas
{
  "wallets": [
    { "walletId": 0, "status": "sold", ... },
    { "walletId": 1, "status": "holding", ... }
  ]
}
```

---

## 💬 Test de Comentarios IA en Pump.fun

### Token de Ejemplo Real

URL: https://pump.fun/coin/EVtryUKT4bpYw97WKgG9GgR92B1DffHY368J5jKtpump

### Test Manual:

1. **Generar comentario**:
   ```javascript
   const Groq = require('groq-sdk');
   const groq = new Groq({
     apiKey: 'YOUR_GROQ_API_KEY_HERE'
   });

   const response = await groq.chat.completions.create({
     messages: [{
       role: 'user',
       content: 'Create a bullish comment about this Solana token: EVtryUKT4bpYw97WKgG9GgR92B1DffHY368J5jKtpump'
     }],
     model: 'llama-3.3-70b-versatile',
     temperature: 1.0,
     max_tokens: 100
   });

   console.log(response.choices[0].message.content);
   ```

2. **Verificar unicidad**: Generar 10 comentarios y verificar que sean diferentes

3. **Verificar relevancia**: Los comentarios deben ser coherentes y en contexto de crypto

### Test Automatizado:

```bash
# Ejecutar módulo de Social Proof
POST /api/social-proof/test
{
  "tokenAddress": "EVtryUKT4bpYw97WKgG9GgR92B1DffHY368J5jKtpump",
  "count": 5
}
```

---

## ✅ Validación Final

### Checklist Antes de Mainnet:

- [ ] ✅ Todos los tests unitarios pasaron
- [ ] ✅ Wallets se generan correctamente
- [ ] ✅ Tree distribution funciona
- [ ] ✅ Bundle injection ejecuta
- [ ] ✅ Organic volume genera trades
- [ ] ✅ IA genera comentarios únicos
- [ ] ✅ Graduación se detecta correctamente
- [ ] ✅ Auto-snipe funciona (0.1 SOL)
- [ ] ✅ P&L se calcula correctamente
- [ ] ✅ Panel de graduación manual aparece
- [ ] ✅ Venta individual funciona
- [ ] ✅ Venta inteligente masiva funciona
- [ ] ✅ Todas las TX aparecen en explorer
- [ ] ✅ Smart exit respeta configuración
- [ ] ✅ Error handling recupera de fallos

### Métricas de Éxito en Devnet:

**Target**:
- 0 errores críticos
- 100% de wallets reciben fondos
- 90%+ de bundles exitosos
- 95%+ de swaps exitosos
- <5 segundos de latencia promedio

**Si todo pasó**:
```
🎉 ¡SISTEMA VALIDADO!
✅ Listo para invertir $1,700 USD en mainnet
🚀 Target: 1,100% ROI como en el chart de pump.fun
```

---

## 🔥 Próximo Paso: Mainnet

Cuando estés listo:

1. **Cambiar configuración**:
   ```bash
   cp elite-config.json elite-config.json.backup
   # Editar elite-config.json: cambiar "network" a "mainnet"
   ```

2. **Fondear wallet principal**:
   - Enviar 9 SOL ($1,700 USD aprox)
   - 8.5 SOL para inyección
   - 0.5 SOL para fees/tips

3. **Ejecutar con confianza**:
   ```bash
   npm start
   # Abrir http://localhost:3000
   # Iniciar estrategia
   ```

4. **Monitorear en tiempo real**:
   - Dashboard muestra todo
   - WebSocket actualiza cada segundo
   - Graduación manual cuando llegue el momento

---

## 📞 Soporte

Si encuentras algún error:

1. Revisa logs en consola
2. Verifica `test-results-devnet.json`
3. Consulta Solana Explorer (devnet)
4. Verifica conexión a RPC

**Recuerda**: Devnet es GRATIS. Prueba TODO antes de mainnet.

---

## 🎯 Meta Final

**Inversión**: $1,700 USD (9 SOL)  
**Target**: $20,400 USD (1,100% ROI)  
**Tiempo**: <45 minutos hasta graduación  
**Estrategia**: Manual control en graduación para maximizar ganancias

¡Buena suerte! 🚀💎
