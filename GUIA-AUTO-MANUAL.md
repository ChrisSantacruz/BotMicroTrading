# 🎯 GUÍA DE USO: Automático hasta $69K → Manual después

## 📋 Resumen

**Tu bot está configurado para:**

✅ **AUTOMÁTICO (0 → $69K):**
1. Crear y distribuir wallets
2. Ejecutar bundle inicial
3. Generar volumen orgánico
4. Mantener trending
5. Graduar a Raydium

❌ **MANUAL ($69K → $100K+):**
6. Decidir si continuar micro-trading
7. Vender wallets selectivamente
8. Retirar todo de golpe
9. Calcular P&L y ROI

---

## 🚀 MODO AUTOMÁTICO (Hasta Graduación)

### Opción 1: Dashboard Web

```bash
# 1. Iniciar servidor
npm start

# 2. Abrir navegador
http://localhost:3000

# 3. Configurar:
   - Token address
   - Número de wallets (20-50)
   - Budget total (ej: 9 SOL)
   - Target: 45 minutos

# 4. Click "Start Elite Strategy"

# 5. El bot ejecuta TODO automáticamente:
   ✓ Distribución en árbol
   ✓ Bundle Jito
   ✓ Micro-trading (30-45 min)
   ✓ Generación comentarios
   ✓ Monitoreo trending
   ✓ Graduación automática

# 6. Dashboard muestra:
   - Progreso en tiempo real
   - Market cap actual
   - Volumen generado
   - Tiempo transcurrido
   - Estado de graduación
```

### Opción 2: CLI Controller

```bash
# 1. Iniciar CLI
npm run cli

# 2. Crear wallets
create-wallets 20

# 3. Iniciar estrategia completa
start <token-address>

# 4. Ver progreso
status         # Estado actual
metrics        # Métricas detalladas
watch          # Monitoreo continuo

# 5. El bot ejecuta automáticamente hasta graduación
```

### ¿Qué hace el bot automáticamente?

**Minuto 0-5: Lanzamiento**
- Distribuye fondos en árbol (anti-análisis)
- Ejecuta bundle de 20 compras con Jito
- Primeros comentarios IA

**Minuto 5-45: Construcción**
- Micro-trading continuo (2-5 trades/min)
- Genera volumen orgánico
- Publica comentarios aleatorios
- Mantiene precio estable
- Monitorea trending

**Minuto 45: Graduación**
- Detecta cuando llega a $69K
- Ejecuta cierre de curva
- Migra a Raydium
- Auto-snipe 0.1 SOL en pool
- **DETIENE OPERACIONES AUTOMÁTICAS**

---

## 🎮 MODO MANUAL (Post-Graduación)

### Dashboard: Panel de Graduación

Cuando el token gradúa, aparece automáticamente:

```
╔══════════════════════════════════════════════════════════╗
║           🎓 TOKEN GRADUADO A RAYDIUM                    ║
╚══════════════════════════════════════════════════════════╝

Pool Raydium: 9xK4mB1qHw9v...
Market Cap:   $69,000
Tiempo:       45 min 32 seg

┌──────────────────────────────────────────────────────────┐
│  PROFIT & LOSS POR WALLET                                │
├────┬──────────────────────┬─────────┬──────────┬─────────┤
│ ID │ Wallet               │ Balance │ P&L SOL  │ ROI %   │
├────┼──────────────────────┼─────────┼──────────┼─────────┤
│ 0  │ 8xK4mB1q...Hw9v     │ 125,450 │ +0.3600  │ +84.7%  │
│ 1  │ 3pLn7XzW...2nKj     │ 132,100 │ +0.3950  │ +92.9%  │
│ 2  │ 7mPq5NhL...5vKw     │ 98,200  │ +0.1850  │ +43.5%  │
...
│ 19 │ 2kXn9Rf4...8pLm     │ 110,800 │ +0.2650  │ +62.4%  │
└────┴──────────────────────┴─────────┴──────────┴─────────┘

Total P&L: +12.8500 SOL (+151.2%)

[Refresh P&L]  [Smart Sell All]

Por Wallet:
  Wallet 0: [50%] [Sell]
  Wallet 1: [75%] [Sell]
  ...
```

### CLI: Comandos Manuales

```bash
# El bot se detiene en graduación y muestra:
[🎓 GRADUATED] >

# 1. Ver P&L completo
calculate-pnl          # Calcula ganancias
show-pnl              # Muestra tabla detallada

# 2. OPCIÓN A: Continuar Micro-Trading
volume 30             # 30 minutos más de trading
status                # Monitorear progreso

# 3. OPCIÓN B: Vender Selectivamente
sell-wallet 0 50      # Vender 50% de wallet 0
sell-wallet 5 100     # Vender 100% de wallet 5
sell-wallet 12 75     # Vender 75% de wallet 12

# 4. OPCIÓN C: Venta Inteligente Distribuida
smart-sell 30         # Vende todo en 30 minutos
                      # Distribución temporal
                      # No crashea el precio

# 5. OPCIÓN D: Salida de Emergencia
emergency-exit        # Vende todo YA (rápido)
                      # Solo si detectas problema

# 6. OPCIÓN E: Retirar a Wallet Principal
# (Después de vender)
withdraw-all          # Consolida todo a main wallet
```

---

## 📊 Flujos Completos de Uso

### Flujo 1: Máximo ROI (Riesgo Alto)

```bash
# AUTO: Bot gradúa a $69K
npm run cli
start <token>
# ... esperar 45 minutos ...

# MANUAL: Continuar hasta $100K
[🎓 GRADUATED] > calculate-pnl
P&L Total: +12.8 SOL (+151%)

[🎓 GRADUATED] > volume 60
# Continuar micro-trading 1 hora más

# Monitorear cada 10 minutos
[📊 VOLUME] > status
Market Cap: $89,500  # Subiendo

# Cuando llegue a ~$100K
[📊 VOLUME] > pause
[📊 VOLUME] > calculate-pnl
P&L Total: +25.5 SOL (+300%)

# Vender progresivamente
[🎓 GRADUATED] > smart-sell 45
# Vende todo en 45 minutos
```

### Flujo 2: Seguro y Rápido (Riesgo Bajo)

```bash
# AUTO: Bot gradúa a $69K
npm start
# Dashboard → Start Elite Strategy
# ... esperar 45 minutos ...

# MANUAL: Vender inmediatamente
npm run cli

[🎓 GRADUATED] > calculate-pnl
P&L Total: +12.8 SOL (+151%)

# Vender todo distribuido en 30 min
[🎓 GRADUATED] > smart-sell 30

# Retirar fondos
[🎓 GRADUATED] > withdraw-all
✓ 21.8 SOL transferidos a wallet principal
```

### Flujo 3: Selectivo (Riesgo Medio)

```bash
# AUTO: Bot gradúa
[🎓 GRADUATED] > calculate-pnl
[🎓 GRADUATED] > show-pnl

# Analizar tabla:
# Wallets con ROI >100% → Vender 75%
# Wallets con ROI 50-100% → Vender 50%
# Wallets con ROI <50% → Vender 25%

[🎓 GRADUATED] > sell-wallet 0 75
[🎓 GRADUATED] > sell-wallet 1 75
[🎓 GRADUATED] > sell-wallet 2 50
...

# Continuar con resto
[🎓 GRADUATED] > volume 30

# Vender resto después
[🎓 GRADUATED] > smart-sell 20
```

---

## ⚙️ Configuración Inicial

### 1. Configurar Budget

**Archivo:** `elite-config.json`

```json
{
  "injection": {
    "totalBudget": 9.0,          // 9 SOL total
    "tradingBudget": 8.5,        // 8.5 para trading
    "reserveBudget": 0.5,        // 0.5 para tips
    "walletsCount": 20,          // 20 wallets
    "baseAmount": 0.425          // 8.5 / 20 = 0.425 SOL/wallet
  },
  "graduation": {
    "targetMinutes": 45,         // Graduar en 45 min
    "targetMarketCap": 69000,    // $69K USD
    "autoSnipe": true,           // Auto-comprar al graduar
    "autoSnipeAmount": 0.1       // 0.1 SOL
  },
  "manualControl": {
    "enabled": true,             // Activar control manual
    "stopAtGraduation": true,    // Detener en graduación
    "notifyGraduation": true     // Notificar cuando gradúe
  }
}
```

### 2. Configurar Wallet Principal

**Archivo:** `.env`

```env
MAIN_WALLET_PRIVATE_KEY=tu_clave_privada_base58
SOLANA_RPC_URL=https://mainnet.helius-rpc.com/?api-key=TU_API_KEY
GROQ_API_KEY=tu_groq_api_key
```

### 3. Verificar Fondos

```bash
# Verificar balance wallet principal
solana balance

# Necesitas:
# 9 SOL inversión
# + 0.5 SOL para fees
# = 9.5 SOL mínimo
```

---

## 🔔 Notificaciones y Alertas

### Eventos Automáticos

El bot te notifica (consola + dashboard):

```
✓ Distribución completada
✓ Bundle ejecutado
✓ Trending alcanzado (página 1)
✓ 50% de graduación
✓ 75% de graduación
⚠ Venta grande detectada (>1 SOL)
🎓 TOKEN GRADUADO - CONTROL MANUAL ACTIVADO
```

### Webhooks (Opcional)

Puedes agregar notificaciones a Discord/Telegram:

```bash
# Editar src/config/webhooks.json
{
  "discord": "https://discord.com/api/webhooks/...",
  "telegram": "https://api.telegram.org/bot.../sendMessage"
}
```

---

## 📈 Métricas y Monitoreo

### Durante Fase Automática

```bash
# CLI
[📊 VOLUME] > status

Fase:           📊 VOLUME
Market Cap:     $45,200 / $69,000 (65.5%)
Volumen 24h:    $12,500
Trades:         142
Tiempo:         28 min / 45 min
Progreso:       [███████████░░░░░] 62%

# Dashboard
- Gráfico de precio en tiempo real
- Lista de trades ejecutados
- Comentarios publicados
- Market cap vs target
- Tiempo restante
```

### Después de Graduación

```bash
[🎓 GRADUATED] > metrics

GRADUACIÓN:
  Pool Raydium:    9xK4mB1q...
  Tiempo total:    45 min 32 seg
  Market Cap:      $69,250

INVERSIÓN:
  Total invertido: 8.5 SOL ($1,521)
  Valor actual:    21.35 SOL ($3,822)
  P&L:             +12.85 SOL (+151.2%)
  ROI:             151.2%

WALLETS:
  Con ganancia:    20/20 (100%)
  ROI promedio:    +75.6%
  Mejor wallet:    +185% (Wallet #8)
  Peor wallet:     +28% (Wallet #14)
```

---

## 🎯 Checklist Pre-Lanzamiento

Antes de iniciar, verifica:

```
☐ Wallet principal tiene ≥9.5 SOL
☐ RPC configurado (Helius recomendado)
☐ Groq API key válida
☐ elite-config.json configurado
☐ Target token address correcto
☐ Dashboard corriendo (npm start)
☐ CLI listo (npm run cli)
☐ Plan de salida definido (¿vender todo? ¿parcial?)
```

---

## 💡 Tips y Mejores Prácticas

### Durante Fase Automática (0-45 min)

✅ **SÍ:**
- Monitorear dashboard cada 5-10 min
- Verificar que el volumen se mantiene
- Revisar que no haya errores en consola

❌ **NO:**
- Interrumpir el proceso
- Ejecutar comandos manuales
- Cerrar el servidor

### En Graduación (Minuto 45)

✅ **SÍ:**
- Calcular P&L inmediatamente
- Analizar tabla de wallets
- Decidir estrategia de salida

❌ **NO:**
- Vender todo de golpe (crashea precio)
- Panic sell sin calcular
- Cerrar sin guardar datos

### Post-Graduación

✅ **SÍ:**
- Usar `smart-sell` para ventas grandes
- Vender en múltiples etapas
- Monitorear precio constantemente

❌ **NO:**
- Dejar operaciones abiertas sin supervisión
- Olvidar retirar fondos finales
- Perder las private keys de las wallets

---

## 🚨 Problemas Comunes

### "Bot no inicia estrategia"
```bash
# Verificar:
1. Balance wallet principal
2. Token address válido
3. RPC funcionando

# Test:
solana balance
curl https://api.mainnet-beta.solana.com -X POST -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","id":1,"method":"getHealth"}'
```

### "No gradúa después de 45 min"
```bash
# Posibles causas:
1. Volumen insuficiente
2. Otras ballenas vendiendo
3. Market cap fluctuando cerca de $69K

# Solución:
[📊 VOLUME] > volume 15  # 15 min más
```

### "Ventas fallan"
```bash
# Verificar:
1. Slippage configurado (default: 5%)
2. Liquidez suficiente en pool
3. Jito tips suficientes

# Aumentar slippage:
set slippage.max 10
```

---

## 📞 Soporte

**Documentación:**
- `GUIA-100K-ANALISIS.md` - Análisis completo
- `CLI-GUIDE.md` - Guía CLI detallada
- `ELITE-V3-GUIDE.md` - Guía técnica

**Comandos útiles:**
```bash
help          # Ver todos los comandos
status        # Estado actual
metrics       # Métricas completas
config        # Ver configuración
```

---

## 🎉 Resumen Final

**TU BOT:**

1. ✅ Ejecuta TODO automáticamente hasta $69K
2. ✅ Se detiene en graduación
3. ✅ Te da control manual total
4. ✅ Herramientas CLI + Dashboard
5. ✅ Cálculos automáticos de P&L
6. ✅ Ventas inteligentes

**TÚ DECIDES:**
- Cuándo vender
- Cuánto vender
- Si continuar trading
- Cuándo retirar fondos

**¡Éxito en tu lanzamiento! 🚀**
