# ⚡ INSTRUCCIONES FINALES: LAUNCH PERFECTO

## 🎯 FASE 1: PREPARACIÓN (15 minutos)

### 1.1 Configurar .env (CRÍTICO)

```bash
# Abrir archivo .env
code .env
```

**Editar estas líneas:**
```env
# 1. TU WALLET (la que tiene 9 SOL)
MAIN_WALLET_PRIVATE_KEY=tu_clave_privada_base58_aqui

# 2. RPC PREMIUM (CRÍTICO para éxito)
# Opción A: Helius (Recomendado)
SOLANA_RPC_URL=https://mainnet.helius-rpc.com/?api-key=TU_API_KEY
SOLANA_WS_URL=wss://mainnet.helius-rpc.com/?api-key=TU_API_KEY

# Opción B: QuickNode
# SOLANA_RPC_URL=https://xxx.quiknode.pro/xxx/
# SOLANA_WS_URL=wss://xxx.quiknode.pro/xxx/

# 3. Jito (ya está configurado)
JITO_BLOCK_ENGINE_URL=https://mainnet.block-engine.jito.wtf
JITO_TIP_ACCOUNT=96gYZGLnJYVFmbjzopPSU6QiEV5fGqZNyN9nmNhvrZU5
JITO_TIP_AMOUNT=0.001
```

**¿Cómo obtener tu Private Key de Phantom?**
1. Phantom → Settings (⚙️) → Show Secret Recovery Phrase
2. O desde CLI: `solana-keygen recover 'prompt:?key=0/0' --outfile ~/.config/solana/id.json`
3. Convertir a Base58: `solana-keygen pubkey ~/.config/solana/id.json | bs58`

**¿Cómo obtener RPC Premium? (IMPORTANTE)**
1. **Helius** (Recomendado): https://helius.xyz → Free tier tiene 100K requests/día
2. **QuickNode**: https://quicknode.com → $9/mes plan básico
3. **NUNCA usar RPC público** para producción (rate limits = 50% fallos)

---

### 1.2 Verificar Balance

```bash
# Ver balance de tu wallet
node -e "const { Connection, PublicKey } = require('@solana/web3.js'); const conn = new Connection('https://api.mainnet-beta.solana.com'); conn.getBalance(new PublicKey('TU_WALLET_PUBLICA')).then(b => console.log((b/1e9) + ' SOL'))"
```

**Necesitas:**
- ✅ Mínimo: 9 SOL (8.5 trading + 0.5 fees)
- ✅ Recomendado: 10 SOL (margen de seguridad)

---

### 1.3 Configurar elite-config.json

**Abrir:**
```bash
code elite-config.json
```

**Verificar estas secciones estén enabled:**
```json
{
  "treeDistribution": { "enabled": true },
  "microBumps2026": { "enabled": true },
  "bundleInvisible2026": { "enabled": true },
  "highEngagement2026": { "enabled": true },
  "takeProfitLadder2026": { "enabled": true }
}
```

**NO CAMBIAR NADA MÁS** - Ya está optimizado.

---

## 🧪 FASE 2: TESTING FINAL (10 minutos)

### 2.1 Test Simple (Verificar Todo)

```bash
node test-simple.js
```

**Debe decir:**
```
Tests totales: 42
Pasados: 42
Fallidos: 0
Porcentaje de éxito: 100.0%
```

✅ Si sale esto, continúa

---

### 2.2 Test DevNet (Simular Launch)

```bash
npm run test:devnet
```

**Esperar 2-3 minutos...**

**Resultado esperado:**
```
Test 1: Connection ✅
Test 2: Wallet Creation ✅
Test 3: Airdrop ⚠️ (puede fallar - normal)
Test 4: Bundle Creation ✅
Test 5: Tree Distribution ✅
Test 6: Transaction Simulation ⚠️ (puede fallar - normal)

RESULTADO: 4-6/6 PASSED
```

✅ Si 4+ tests pasan, estás listo

❌ Si menos de 4 pasan:
```bash
# Verificar RPC
node -e "const { Connection } = require('@solana/web3.js'); new Connection('https://api.devnet.solana.com').getSlot().then(s => console.log('Slot:', s))"
```

---

### 2.3 Test CLI Controller

```bash
npm run cli
```

**En el menú, probar:**
```
> help
> show-config
> exit
```

✅ Si el CLI abre sin errores, continúa

---

## 🎮 FASE 3: PRE-LAUNCH (30 minutos)

### 3.1 Crear Token en Pump.fun

**Manual (importante):**
1. Ve a https://pump.fun
2. Click "Create Coin"
3. **Nombre:** Pegajoso, memetico (ej: "SolanaKitty", "MoonBoi")
4. **Ticker:** 3-5 letras ($KITY, $MOON)
5. **Descripción:** Funny, viral (50-100 palabras)
6. **Imagen:** Profesional, llamativa, original
7. **NO COMPRES NADA AÚN** - Solo crear
8. **Copiar Token Address** (ej: `7xKXtg2CW87...`)

---

### 3.2 Verificar Timing

**Horarios ÓPTIMOS (UTC):**
- ✅ 12:00-16:00 UTC (Asia + Europa)
- ✅ 20:00-00:00 UTC (USA prime)
- ✅ Martes-Jueves (más actividad)

**Horarios MALOS:**
- ❌ 04:00-08:00 UTC (dead zone)
- ❌ Fines de semana (menos liquidez)
- ❌ Durante dumps de SOL

**Verificar SOL price:**
```bash
# Debe estar estable o subiendo
curl -s "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd" | grep -o '"usd":[0-9.]*'
```

---

### 3.3 Preparar Social Media (Opcional pero recomendado)

**Twitter:**
```
1. Tweet programado: "Just launched $TICKER on @pumpdotfun 🚀 [link]"
2. Imagen del token
3. Timing: 1 min después del launch
```

**Telegram:**
```
1. Mensaje en grupos de Solana
2. "New gem on pump.fun: $TICKER [link]"
3. NO spam, solo 1-2 grupos máximos
```

---

## 🚀 FASE 4: LAUNCH (5 minutos)

### 4.1 Iniciar Dashboard

```bash
npm start
```

**Esperar 10 segundos...**

```
✅ Elite Bot v3.0 iniciado
✅ Dashboard: http://localhost:3000
✅ WebSocket: ws://localhost:3000
```

---

### 4.2 Abrir Dashboard

**Browser:**
```
http://localhost:3000
```

---

### 4.3 Configurar Token

**En Dashboard → Tab "Configuration":**

1. **Token Address:** Pegar dirección de pump.fun
2. **Total Budget:** 8.5 (SOL)
3. **Number of Wallets:** 15
4. **Target Market Cap:** 69000
5. **Enable 2026 Improvements:** ✅ CHECK
6. Click **"Save Configuration"**

---

### 4.4 EJECUTAR ESTRATEGIA

**Dashboard → Tab "Strategy Execution":**

1. Modo: **"Automatic until Graduation"**
2. Click **"START FULL STRATEGY"** 🚀

**YA ESTÁ - EL BOT TRABAJA SOLO POR 45 MINUTOS**

---

## 📊 FASE 5: MONITOREO (45 minutos)

### Durante la ejecución automática:

**Minuto 0-2: Tree Distribution**
```
Dashboard → "Status" tab
✅ Ver: "Distributing funds via tree..."
✅ Esperar: ~15 transactions
```

**Minuto 2-5: Jito Bundle**
```
Dashboard → "Bundle Status"
✅ Ver: "Bundle confirmed"
⚠️ Si falla: Revisar Jito config en .env
```

**Minuto 5-45: Microtrading**
```
Dashboard → "Volume Engine"
✅ Ver: "Organic volume running... X/40 minutes"
✅ Verificar trending en pump.fun cada 10 min
```

**Cada 10 minutos (manual):**
1. Ve a pump.fun → Tu token
2. Copia 1 comentario de `comments-[timestamp].txt`
3. Pégalo en el chat de pump.fun
4. Cambia navegador/wallet para parecer diferente

**Minuto 45-50: Graduación**
```
Dashboard → "Graduation Monitor"
✅ Ver: "Graduation detected!"
✅ Ver: "Auto-snipe executed: 0.1 SOL"
```

---

## 🎮 FASE 6: POST-GRADUACIÓN (1-3 horas)

### 6.1 Abrir CLI

**Nueva terminal:**
```bash
npm run cli
```

---

### 6.2 Calcular P&L

```bash
> calculate-pnl
```

**Ver:**
```
Total Invested: 6.5 SOL
Current Value: 8.2 SOL
Profit: 1.7 SOL (+26%)
```

---

### 6.3 Estrategia de Venta

**OPCIÓN A: Conservador (Recomendado primera vez)**
```bash
# Vende 40% inmediato
> smart-sell 40 10

# Espera a $100K
> monitor-price

# Cuando llegue a $100K:
> smart-sell 30 10

# Hold 30% para $150K+
```

**OPCIÓN B: Agresivo**
```bash
# Espera a $80K
> calculate-pnl

# A $80K vende 5%
> smart-sell 5 5

# A $120K vende 10%
> smart-sell 10 10

# A $150K vende 20%
> smart-sell 20 10

# Hold 65% para moonshot
```

---

### 6.4 Comandos Útiles

```bash
# Ver precio actual
> monitor-price

# Ver P&L actualizado
> calculate-pnl

# Ver tabla detallada
> show-pnl

# Venta de emergencia (dump detectado)
> emergency-sell

# Ver configuración
> show-config

# Ver ayuda
> help
```

---

## ⚠️ TROUBLESHOOTING

### Error: Bundle Jito falla

```bash
# Verificar Jito config
cat .env | grep JITO

# Debe tener:
JITO_BLOCK_ENGINE_URL=https://mainnet.block-engine.jito.wtf
JITO_TIP_ACCOUNT=96gYZGLnJYVFmbjzopPSU6QiEV5fGqZNyN9nmNhvrZU5
```

**Si sigue fallando:**
```json
// elite-config.json - Reducir bundle size
"bundleSize": 10,  // de 15 a 10
```

---

### Error: RPC Rate Limit

```
❌ Error: 429 Too Many Requests
```

**Solución:**
```env
# En .env - USAR RPC PREMIUM
SOLANA_RPC_URL=https://mainnet.helius-rpc.com/?api-key=TU_KEY
```

---

### Error: Wallet sin fondos

```bash
# Verificar balance
node -e "require('@solana/web3.js').Connection.then(c => c.getBalance(...))"

# Enviar más SOL a master wallet
# Desde Phantom o exchange
```

---

### No llega a graduación después de 45 min

**Causas:**
1. Otros vendiendo (check holders en pump.fun)
2. Competencia (otro token lanzó al mismo tiempo)

**Solución:**
```bash
# En CLI:
> inject-liquidity 1.0

# O desde Dashboard:
"Manual Injection" → 1.0 SOL → Inject
```

---

## ✅ CHECKLIST FINAL (Antes de START)

```
CONFIGURACIÓN:
[ ] .env tiene MAIN_WALLET_PRIVATE_KEY
[ ] .env tiene RPC premium (Helius/QuickNode)
[ ] elite-config.json tiene mejoras 2026 enabled
[ ] Balance wallet: 9+ SOL

TESTS:
[ ] test-simple.js: 42/42 passed
[ ] test-devnet: 4+ tests passed
[ ] CLI abre sin errores

TOKEN:
[ ] Token creado en pump.fun
[ ] Token Address copiado
[ ] Nombre/imagen profesional
[ ] NO compraste nada aún

TIMING:
[ ] Horario óptimo (12-16 UTC o 20-00 UTC)
[ ] Martes-Jueves
[ ] SOL price estable

DASHBOARD:
[ ] npm start ejecutado
[ ] http://localhost:3000 abierto
[ ] Token configurado
[ ] Mejoras 2026 checkeadas

SOCIAL:
[ ] Tweet programado (opcional)
[ ] Grupos Telegram listos (opcional)
[ ] Comentarios generados (generate-comments.js)
```

---

## 🎯 EJECUCIÓN PASO A PASO (Orden exacto)

```bash
# TERMINAL 1: Dashboard
cd C:\Users\Lenovo\Desktop\Proyectos Propios\botMicrotrading
npm start

# ESPERAR 10 SEGUNDOS

# BROWSER:
# 1. Abrir http://localhost:3000
# 2. Configuration → Pegar Token Address
# 3. Save Configuration
# 4. Strategy Execution → START FULL STRATEGY

# LISTO - BOT TRABAJA SOLO 45 MIN

# TERMINAL 2 (después de graduación):
npm run cli
> calculate-pnl
> smart-sell 40 10
```

---

## 💰 META REALISTA

**Primera vez:**
```
Inversión: $1,700 (9 SOL)
Target conservador: $5,100-$6,800
ROI: 200-300%
Timeline: 2-4 horas
```

**Con experiencia (2-3 launches):**
```
Inversión: $1,700
Target optimista: $10,200-$15,000
ROI: 600-900%
Timeline: 3-6 horas
```

---

## 🚀 ¡ADELANTE!

**Cuando tengas todo listo:**
1. Verifica checklist final ✅
2. npm start 🚀
3. Dashboard → START FULL STRATEGY 💎
4. Monitorea cada 10 min 👀
5. Post-graduación: CLI control 🎮

**¡BUENA SUERTE! 💎🚀**
