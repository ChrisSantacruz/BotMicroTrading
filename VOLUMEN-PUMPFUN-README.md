# 🚀 GENERADOR DE VOLUMEN PUMP.FUN

Sistema automatizado de 3 wallets para generar volumen orgánico en tokens de Pump.fun usando PumpPortal API.

## 📋 Características

✅ **3 Wallets** con claves públicas y privadas reales  
✅ **Compras escalonadas** de 0.018-0.023 SOL ($4-$5 USD aprox)  
✅ **Intervalo variable** de 12-20 segundos entre compras  
✅ **Monitoreo en tiempo real** de balances y transacciones  
✅ **Integración directa** con PumpPortal API  
✅ **Tracking de gastos** por wallet y global  
✅ **Enlaces a Solscan** para cada transacción  

## 🔧 Archivos del Sistema

- **`wallets-volumen-escalonado.json`** - Configuración de wallets y parámetros
- **`volumen-pumpfun.js`** - Script principal de generación de volumen
- **`test-pumpfun-connection.js`** - Test de conexión y verificación
- **`pumpportal-api.js`** - Módulo de integración con PumpPortal

## ⚙️ Configuración Inicial

### 1. Editar Wallets (IMPORTANTE)

Abre `wallets-volumen-escalonado.json` y configura tus wallets:

```json
{
  "wallets": [
    {
      "id": 1,
      "name": "Wallet Volumen 1",
      "publicKey": "TU_PUBLIC_KEY_AQUI",
      "privateKey": "TU_PRIVATE_KEY_AQUI",
      "initialBalance": 100,
      "currentBalance": 100
    }
    // ... 2 wallets más
  ]
}
```

### 2. Configurar Token Mint

En el mismo archivo JSON, configura el token:

```json
{
  "config": {
    "tokenMint": "CONTRACT_ADDRESS_DEL_TOKEN",
    "minPurchaseAmountSOL": 0.018,
    "maxPurchaseAmountSOL": 0.023,
    "slippage": 15,
    "priorityFee": 0.0005
  }
}
```

### 3. Fondear Wallets

**⚠️ CRÍTICO:** Cada wallet necesita tener SOL antes de empezar:

- Mínimo recomendado: **0.1 SOL por wallet**
- Para ~100 ciclos: **0.5-1 SOL por wallet**

Envía SOL a cada una de las 3 public keys configuradas.

## 🧪 Probar Conexión

Antes de ejecutar el bot, verifica que todo funcione:

```bash
node test-pumpfun-connection.js
```

Este test verifica:
- ✓ Conexión a Solana
- ✓ Balance de cada wallet
- ✓ API de PumpPortal
- ✓ Precio actual de SOL
- ✓ Estimación de ciclos posibles

## 🚀 Ejecución

### Modo Continuo (hasta agotar fondos)

```bash
node volumen-pumpfun.js <TOKEN_MINT>
```

**Ejemplo:**
```bash
node volumen-pumpfun.js 91WNez8D22NwBssQbkzjy4s2ipFrzpmn5hfvWVe2aY5p
```

### Modo Limitado (número específico de ciclos)

```bash
node volumen-pumpfun.js <TOKEN_MINT> <NUM_CICLOS>
```

**Ejemplo (10 ciclos):**
```bash
node volumen-pumpfun.js 91WNez8D22NwBssQbkzjy4s2ipFrzpmn5hfvWVe2aY5p 10
```

## 📊 Monitoreo

El bot muestra en consola:

```
╔════════════════════════════════════════════════════════════════╗
║                    CICLO #001 INICIADO                         ║
╚════════════════════════════════════════════════════════════════╝

⏳ Esperando 15 segundos...
✓ [10:30:45] Compra exitosa
  └─ Signature: 5KJ7x...
  └─ Explorer: https://solscan.io/tx/5KJ7x...
  └─ Balance restante: $95.23

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ESTADO DE LAS WALLETS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[Wallet Volumen 1]
  🔑 Public Key:       41EgMFUCqG9JbfzK2k...
  💰 Balance Real:     0.0450 SOL ($5.85)
  📊 Balance Trackeado: $95.23 (95.2%)
  💸 Total Gastado:    $4.77
  🛒 Total Compras:    1
  ▓ ████████████████████████████░░
```

## 🔄 Funcionamiento

### Ciclo Completo (3 wallets):

1. **Wallet 1** → Espera 15s → Compra 0.020 SOL ($2.60)
2. **Wallet 2** → Espera 18s → Compra 0.022 SOL ($2.86)  
3. **Wallet 3** → Espera 13s → Compra 0.019 SOL ($2.47)
4. **Resumen** → Muestra estado de las 3 wallets

**Tiempo total por ciclo:** ~46-60 segundos  
**Compras por minuto:** ~3 operaciones

## 📝 Parámetros de Configuración

| Parámetro | Valor | Descripción |
|-----------|-------|-------------|
| `minPurchaseAmountSOL` | 0.018 | Mínimo SOL por compra |
| `maxPurchaseAmountSOL` | 0.023 | Máximo SOL por compra |
| `minDelaySeconds` | 12 | Mínimo entre compras |
| `maxDelaySeconds` | 20 | Máximo entre compras |
| `slippage` | 15 | Slippage permitido (%) |
| `priorityFee` | 0.0005 | Fee de prioridad (SOL) |

## ⚠️ IMPORTANTE - Seguridad

1. **NUNCA** compartas tus private keys
2. **SIEMPRE** usa wallets dedicadas solo para volumen
3. **NO** guardes grandes cantidades en estas wallets
4. Las transacciones son **REALES** y gastan SOL real
5. **VERIFICA** el token mint antes de ejecutar

## 🛑 Detener Ejecución

Para detener el bot de forma segura:

```
Ctrl + C
```

El bot guardará el estado actual antes de cerrarse.

## 📈 Tracking

El sistema guarda:
- Balance actual de cada wallet
- Total gastado por wallet
- Número de compras realizadas
- Historial de transacciones con signatures
- Precio de SOL al momento de cada compra

Todo se guarda en `wallets-volumen-escalonado.json` automáticamente.

## 🔍 Verificar Transacciones

Cada compra muestra un enlace directo:

```
https://solscan.io/tx/SIGNATURE_AQUI
```

Copia el enlace en tu navegador para ver la transacción en el explorador.

## ❓ Troubleshooting

### Error: "Token mint no válido"
- Verifica que el contract address sea correcto
- Asegúrate de copiar la dirección completa del token

### Error: "Fondos insuficientes"
- Verifica el balance real con: `node test-pumpfun-connection.js`
- Envía más SOL a las wallets

### Error: "Transaction failed"
- Aumenta el slippage en la configuración
- Aumenta el priorityFee
- Verifica que el token esté activo en Pump.fun

### Compras muy lentas
- Es intencional (12-20s entre compras)
- Para hacerlo más rápido, reduce `minDelaySeconds` y `maxDelaySeconds`

## 📞 Soporte

Para issues técnicos:
1. Revisa los logs del bot
2. Verifica conexión con: `node test-pumpfun-connection.js`
3. Consulta la documentación de PumpPortal: https://pumpportal.fun

---

**🎯 Tip:** Comienza con pocos ciclos (5-10) para probar el sistema antes de dejar ejecutar de forma continua.

**⚡ Recuerda:** Este bot hace transacciones REALES en Solana. Usa con responsabilidad.
