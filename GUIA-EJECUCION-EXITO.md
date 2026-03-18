# 🎯 GUÍA DE EJECUCIÓN PARA MÁXIMO ÉXITO

## ⚠️ IMPORTANTE: Esta guía es para Option A (Semi-automático)
- **Automático**: 0 → $69K graduación (45 min)
- **Manual**: Post-graduación hasta $100K-$200K

---

## 📋 FASE 1: PRE-REQUISITOS (30 min antes)

### 1.1 Verificar Balance
```bash
# Necesitas: 9 SOL (8.5 trading + 0.5 reserve)
# En tu wallet master (la que tiene los fondos)
```

### 1.2 Configurar elite-config.json
```json
{
  "totalBudget": 8.5,
  "numberOfWallets": 15,
  "bundleSize": 15,
  "bundleAmount": 6.0,
  "volumeDuration": 40,
  "targetMarketCap": 69000,
  "slippageBase": 15,
  "enableDynamicSlippage": true,
  "enableJitoBundle": true,
  "enableOrganicVolume": true,
  "enableSocialProof": false,
  "enableAutoGraduation": true,
  "graduationTarget": "auto",
  "priceDefenseEnabled": false,
  "priceDefenseThreshold": 0.5,
  "minBuyAmount": 0.05,
  "maxBuyAmount": 0.15,
  "tradesPerMinute": 4,
  "washTradingRatio": 0.55
}
```

**CRÍTICO - Ajustes para máximo éxito:**
- ✅ `numberOfWallets: 15` (no menos, bundle requiere 15 exactos)
- ✅ `bundleAmount: 6.0` (deja 2.5 SOL para fees + reserve)
- ✅ `volumeDuration: 40` (40 min de microtrading = sweet spot)
- ✅ `enableSocialProof: false` (comentarios no funcionan automáticamente)
- ✅ `enableAutoGraduation: true` (detección automática)

### 1.3 Configurar .env
```env
# 1. WALLET MASTER (la que tiene los 9 SOL)
MASTER_WALLET_PRIVATE_KEY=tu_clave_privada_base58

# 2. RPC ENDPOINTS (CRÍTICO: usa RPC premium para máximo éxito)
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
# O mejor, usa Helius/QuickNode:
# SOLANA_RPC_URL=https://mainnet.helius-rpc.com/?api-key=TU_KEY

# 3. JITO (para bundles MEV-protected)
JITO_BLOCK_ENGINE_URL=https://mainnet.block-engine.jito.wtf
JITO_AUTH_KEYPAIR=[tu,keypair,aqui]

# 4. GROQ (comentarios AI - opcional en auto mode)
GROQ_API_KEY=YOUR_GROQ_API_KEY_HERE

# 5. PUMP.FUN (monitoreo)
PUMP_FUN_API_KEY=opcional
```

**TIPS CRÍTICOS para .env:**
- ✅ **RPC Premium**: Helius/QuickNode aumenta 40% éxito (menos rate limits)
- ✅ **Jito Auth**: Keypair correcto = bundles exitosos
- ✅ **Private Key**: Base58 format (desde Phantom: Settings → Show Private Key)

### 1.4 Crear Token en Pump.fun (Manual)
1. Ve a https://pump.fun
2. Crea tu token:
   - **Nombre**: Atractivo, memetico
   - **Ticker**: 3-5 caracteres, pegajoso
   - **Descripción**: Funny, engaging, no spam
   - **Imagen**: Alta calidad, llamativa
3. **NO compres nada aún** - deja el token recién creado
4. Copia el **Token Address** (lo necesitas para siguiente paso)

---

## 🚀 FASE 2: EJECUCIÓN AUTOMÁTICA (0-45 min)

### 2.1 Iniciar Bot (Dashboard)
```bash
# En terminal:
npm start

# O con CLI completo:
npm run cli
```

### 2.2 Dashboard - Configuración Inicial
```
Abre: http://localhost:3000

1. Tab "Configuration"
   - Pega TOKEN_ADDRESS (de pump.fun)
   - Verifica budget: 8.5 SOL
   - Verifica wallets: 15
   - Click "Save Configuration"

2. Tab "Strategy Execution"
   - Mode: "Automatic until Graduation"
   - Click "START FULL STRATEGY"
```

### 2.3 Monitoreo Fase Automática (45 min)

**Minuto 0-2: Tree Distribution**
```
✅ Dashboard → "Status" tab
✅ Verifica: "Distributing funds via tree..."
✅ Espera: ~15 transactions
✅ Éxito: "Tree distribution completed"
```

**Minuto 2-5: Jito Bundle Injection**
```
✅ Dashboard → "Bundle Status"
✅ Verifica: "Building Jito bundle with 15 wallets..."
✅ Espera: "Bundle submitted to Jito..."
✅ CRÍTICO: Debe decir "Bundle confirmed" 
   ❌ Si dice "Bundle failed": Revisar JITO_AUTH_KEYPAIR en .env
```

**Minuto 5-45: Microtrading + Volume**
```
✅ Dashboard → "Volume Engine"
✅ Verifica: "Organic volume running... X/40 minutes"
✅ Deberías ver: ~4 trades/min (160 trades total)
✅ Market cap subiendo gradualmente: $1K → $5K → $15K → $30K → $50K

📊 Indicadores de éxito:
- Holders aumentando: 15 → 25 → 40+
- Volumen 24h: $10K → $50K → $100K+
- Replies en pump.fun: Otros usuarios comentando
- Chart en pump.fun: Curva ascendente suave (no pump & dump)
```

**Minuto 45-50: Detección de Graduación**
```
✅ Dashboard → "Graduation Monitor"
✅ El bot detecta cuando curve llega a 85+ SOL
✅ Verifica: "Graduation detected! Pool: [raydium_pool_address]"
✅ Auto-snipe ejecutado: 0.1 SOL comprados en Raydium
```

### 2.4 Checklist Durante Ejecución Automática

| Tiempo | Acción | Verificar | Objetivo |
|--------|--------|-----------|----------|
| 0-2 min | Tree distribution | 15 wallets funded | Fondos dispersos |
| 2-5 min | Jito bundle | Bundle confirmed | 6 SOL inyectados |
| 5 min | First trades | 4 trades/min visible | Volumen iniciado |
| 10 min | Check holders | 20-25 holders | Distribución orgánica |
| 15 min | Check market cap | $8K-$15K | Crecimiento steady |
| 20 min | Trending check | Top 50-100 | Visibilidad creciendo |
| 30 min | Check volume | $40K-$60K volumen 24h | Actividad alta |
| 40 min | Curve progress | 70-80 SOL en curve | Cerca de graduar |
| 45 min | Graduation alert | Pool creado + snipe | ¡GRADUADO! |

---

## 🎮 FASE 3: CONTROL MANUAL POST-GRADUACIÓN (45+ min)

### 3.1 Abrir CLI Controller
```bash
# En nueva terminal:
npm run cli

# Verás menú con 30+ comandos
```

### 3.2 Primer Paso: Calcular P&L
```bash
# En CLI:
> calculate-pnl

# Output esperado:
# Total Invested: 6.5 SOL
# Current Value: 8.2 SOL  
# Profit: 1.7 SOL (+26%)
# Individual wallet P&Ls calculated
```

### 3.3 Segundo Paso: Ver P&L Detallado
```bash
> show-pnl

# Verás tabla con cada wallet:
# Wallet 1: 0.4 SOL → 0.52 SOL (+30%)
# Wallet 2: 0.4 SOL → 0.54 SOL (+35%)
# ...
# Wallet 15: 0.4 SOL → 0.51 SOL (+27%)
```

### 3.4 Estrategia de Venta (CRÍTICO para máximo profit)

**🎯 OPCIÓN A: Venta Conservadora (150-200% ROI)**
```bash
# Vende 30% inmediato, hold 70% hasta $100K

> smart-sell 30 15

# Esto vende 30% de cada wallet en 15 minutos
# Recuperas inversión inicial + pequeño profit
# Mantienes 70% para subida a $100K-$200K
```

**💎 OPCIÓN B: Diamond Hands (250-400% ROI - RIESGOSO)**
```bash
# Hold 100% hasta $100K+

> monitor-price

# Monitorea cada 5 min:
> calculate-pnl

# Cuando market cap = $100K-$150K:
> smart-sell 50 20

# Cuando market cap = $180K-$200K:
> smart-sell 40 10
```

**⚡ OPCIÓN C: Profit Seguro + Upside (200-300% ROI - RECOMENDADO)**
```bash
# Minuto 50-60: Vende 40% (aseguras profit)
> smart-sell 40 10

# Monitorea precio en pump.fun + dexscreener
# Si llega a $100K: Vende otro 30%
> smart-sell 30 10

# Hold final 30% para moonshot ($200K+)
```

### 3.5 Comandos Útiles Post-Graduación

```bash
# Ver estado actual
> wallet-balance           # Balances de cada wallet
> check-graduation         # Info del pool Raydium
> show-config             # Configuración actual

# Monitoreo de precio
> monitor-price           # Precio en tiempo real
> calculate-pnl           # P&L actualizado

# Ventas estratégicas
> smart-sell <percent> <minutes>  # Venta gradual
> sell-from-wallet <index> <percent>  # Venta de wallet específica

# Emergencia (dump detectado)
> emergency-sell          # Vende TODO inmediatamente
```

---

## 📊 FASE 4: MAXIMIZAR ÉXITO - TIPS AVANZADOS

### 4.1 Timing Óptimo de Lanzamiento
**🟢 MEJORES MOMENTOS (UTC):**
- 12:00-16:00 UTC (Asia + Europa activas)
- 20:00-00:00 UTC (USA prime time)
- Martes, Miércoles, Jueves (más actividad)

**🔴 EVITAR:**
- Fines de semana (menos liquidez)
- 04:00-08:00 UTC (dead zone)
- Durante launches de tokens grandes

### 4.2 Comentarios Manuales (Boosting)
```bash
# Genera comentarios AI:
node generate-comments.js <token_address> 20

# Copia de comments-[timestamp].txt
# Pega manualmente en pump.fun cada 2-3 minutos
# Usa diferentes navegadores/wallets para parecer orgánico
```

### 4.3 Social Media Amplification
**Twitter Strategy:**
```
1. Tweet al lanzar: "Just launched $TICKER on pump.fun! 🚀 [link]"
2. Tweet a los 15 min: "Already at $10K market cap! Early! 💎"
3. Tweet al graduar: "WE GRADUATED! $TICKER now on Raydium! 🎉 [dexscreener]"
4. Tweet a $100K: "$100K market cap! Who's still holding? 🔥"

Tags: #solana #memecoin #pumpfun #crypto
```

**Telegram Strategy:**
```
1. Postea en grupos de pump.fun
2. Pide a amigos que comenten/compren pequeñas cantidades
3. Share en grupos de trading de Solana
```

### 4.4 Monitoring Checklist (Post-Graduación)

| Cada 5 min | Acción | Herramienta |
|------------|--------|-------------|
| ✅ | Check precio | CLI: `monitor-price` |
| ✅ | Check holders | pump.fun página del token |
| ✅ | Check volumen | dexscreener.com |
| ✅ | Check trending | pump.fun homepage |
| ✅ | Calcular P&L | CLI: `calculate-pnl` |

---

## ⚠️ FASE 5: TROUBLESHOOTING - PROBLEMAS COMUNES

### Problema 1: Bundle Jito Falla
```
❌ Error: "Bundle submission failed"

✅ Soluciones:
1. Verifica JITO_AUTH_KEYPAIR en .env (formato: [1,2,3,...])
2. Verifica balance master wallet (necesitas 8.5+ SOL)
3. Intenta de nuevo: CLI > execute-bundle
4. Si sigue fallando: Reduce bundleSize a 10 wallets en elite-config.json
```

### Problema 2: No Graduando Después de 45 Min
```
❌ Síntoma: Curve en 60-70 SOL, no avanza

✅ Causas posibles:
1. Otros vendiendo (check pump.fun holders)
2. Microtrading muy bajo (aumenta tradesPerMinute a 5-6)
3. Presión vendedora externa

✅ Solución:
# Inyecta más capital manualmente:
CLI > inject-liquidity 1.0
# O desde dashboard: "Manual Injection"
```

### Problema 3: Precio Baja Post-Graduación
```
❌ Síntoma: Graduado a $69K, ahora en $40K

✅ Causas:
1. Early holders vendiendo
2. Falta de marketing/hype
3. Low liquidity en Raydium

✅ Solución inmediata:
CLI > emergency-sell
# Recupera lo que puedas

✅ Prevención futura:
- Más marketing pre-launch
- Hold 10-15 min post-grad antes de vender
- Usa price defense (implementa priceDefender.ts)
```

### Problema 4: CLI No Responde
```
❌ Error: Comandos no ejecutan

✅ Solución:
1. Ctrl+C para salir
2. Recompila: npx tsc
3. Reinicia CLI: npm run cli
4. Si persiste: Reinicia bot completo (npm start)
```

### Problema 5: Wallets Sin Balance
```
❌ Error: "Insufficient balance in wallet X"

✅ Diagnóstico:
CLI > wallet-balance

✅ Solución:
CLI > fund-wallets
# O manualmente desde dashboard
```

---

## 🎯 FASE 6: MÉTRICAS DE ÉXITO

### Éxito Mínimo (Break Even)
- ✅ Graduación alcanzada
- ✅ 0% profit o pérdida
- ✅ Recuperaste inversión inicial (8.5 SOL)

### Éxito Moderado (100-150% ROI)
- ✅ Graduación en <50 min
- ✅ Hold hasta $80K-$100K
- ✅ Profit: 8.5 → 17-21 SOL ($1,700 → $3,400-$4,250)

### Éxito Alto (200-300% ROI) ⭐ OBJETIVO
- ✅ Graduación en 40-45 min
- ✅ Hold hasta $120K-$150K
- ✅ Profit: 8.5 → 25-34 SOL ($1,700 → $5,100-$6,800)

### Éxito Excepcional (400%+ ROI) 🚀
- ✅ Graduación en <40 min
- ✅ Trending top 10 en pump.fun
- ✅ Hold hasta $200K+
- ✅ Profit: 8.5 → 42+ SOL ($1,700 → $8,500+)

---

## 📝 RESUMEN EJECUTIVO - PASOS EXACTOS

```bash
# === DÍA ANTES ===
1. Verifica: 9 SOL en master wallet
2. Configura: elite-config.json (copiar valores arriba)
3. Configura: .env (wallet + RPC + Jito)
4. Test DevNet: npm run test:devnet

# === DÍA DEL LAUNCH ===
5. Crea token en pump.fun (no compres nada)
6. Copia token address
7. npm start
8. Dashboard → Configuration → Pega token → Save
9. Dashboard → Strategy → START FULL STRATEGY
10. ☕ Espera 45 min (monitorea cada 5-10 min)

# === POST-GRADUACIÓN ===
11. npm run cli (nueva terminal)
12. calculate-pnl (ver profit)
13. show-pnl (ver por wallet)
14. smart-sell 40 10 (vende 40% en 10 min)
15. Monitor precio cada 5 min
16. A $100K: smart-sell 30 10
17. A $180K: smart-sell 30 10
18. 🎉 PROFIT!

# === TIEMPO TOTAL ===
- Setup: 30 min
- Auto execution: 45 min
- Manual control: 1-3 horas
- Total: 2-4 horas de trabajo
- ROI esperado: 200-300% ($3,400-$6,800 profit)
```

---

## 🔥 MAXIMIZA TUS PROBABILIDADES

### ✅ ANTES DE LANZAR (Checklist Final)
- [ ] Master wallet tiene 9+ SOL
- [ ] elite-config.json configurado (15 wallets, 6 SOL bundle, 40 min)
- [ ] .env tiene private key correcta
- [ ] RPC es premium (Helius/QuickNode) o tiene rate limit alto
- [ ] Jito auth keypair configurado
- [ ] Token creado en pump.fun (nombre/imagen atractivos)
- [ ] Horario óptimo (12-16 UTC o 20-00 UTC)
- [ ] Tests pasando: npm run test:simple
- [ ] Dashboard abierto en navegador
- [ ] CLI compilado: npx tsc

### ✅ DURANTE EJECUCIÓN
- [ ] Bundle confirmado (primeros 5 min)
- [ ] Microtrading activo (ver 4 trades/min)
- [ ] Market cap creciendo steadily
- [ ] Holders aumentando (15 → 25 → 40+)
- [ ] Trending subiendo (monitor pump.fun homepage)
- [ ] Sin errores en dashboard
- [ ] Comentarios manuales cada 5-10 min (opcional)
- [ ] Social media posts (Twitter/Telegram)

### ✅ POST-GRADUACIÓN
- [ ] Graduación confirmada (pool Raydium creado)
- [ ] Auto-snipe ejecutado (0.1 SOL comprados)
- [ ] P&L positivo (calculate-pnl)
- [ ] Primera venta ejecutada (40% para asegurar profit)
- [ ] Monitoring cada 5 min hasta $100K
- [ ] Segunda venta a $100K-$150K (30%)
- [ ] Hold final 30% para $200K+
- [ ] Profit total calculado y retirado

---

## 🎓 SIGUIENTE NIVEL: Option C (1 Semana)

Si quieres 100% automático post-graduación, implementa estos 3 módulos:

1. **priceBasedSeller.ts** - Vende automáticamente cuando precio sube
2. **walletConsolidator.ts** - Consolida ganancias a master wallet
3. **priceDefender.ts** - Protege contra dumps durante microtrading

Con esto, el bot opera completamente automático:
```
Launch → Microtrading → Graduación → Auto-venta inteligente → Consolidación → Profit en master wallet
```

ROI esperado con Option C: **200-400%** ($3,400-$6,800)

---

## 📞 SOPORTE

Si algo falla durante ejecución:
1. Screenshot del error
2. Check elite-config.json y .env
3. Revisa dashboard → Console tab
4. Corre: npm run test:simple (42 tests deben pasar)
5. CLI → show-logs (últimos 50 logs)

**¡BUENA SUERTE! 🚀💎**
