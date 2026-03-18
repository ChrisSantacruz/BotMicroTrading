# 🚀 Guía PumpPortal API

## ¿Qué es PumpPortal?

PumpPortal es una API no oficial de terceros para Pump.fun que permite:
- ✅ Trading programático (compra/venta)
- ✅ Datos en tiempo real vía WebSocket
- ✅ Sin librerías complejas - solo HTTP requests

## 🔑 API Key

**IMPORTANTE**: Para usar el Trading API necesitas una API key de [PumpPortal.fun](https://pumpportal.fun)

### Costos:
- **Data API**: Gratis
- **Trading API**: 0.5% fee por transacción + fees de red de Solana

## 📦 Implementación en el Bot

### Función Principal: `buyWithPumpPortal()`

```javascript
async function buyWithPumpPortal(wallet, mint, amountSOL, connection) {
  const keypair = Keypair.fromSecretKey(bs58.decode(wallet.privateKey));
  
  // 1. Llamar a PumpPortal para obtener la transacción
  const response = await fetch('https://pumpportal.fun/api/trade-local', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      publicKey: wallet.publicKey,
      action: 'buy',
      mint: mint,
      denominatedInSol: 'true',
      amount: amountSOL,
      slippage: 10,
      priorityFee: 0.0005,
      pool: 'pump'
    })
  });
  
  // 2. Deserializar transacción
  const data = await response.arrayBuffer();
  const tx = VersionedTransaction.deserialize(new Uint8Array(data));
  
  // 3. Firmar
  tx.sign([keypair]);
  
  // 4. Enviar
  const signature = await connection.sendTransaction(tx);
  
  return { success: true, signature };
}
```

## 🎯 Parámetros de Trading

### POST `https://pumpportal.fun/api/trade-local`

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `publicKey` | string | Wallet pública |
| `action` | string | "buy" o "sell" |
| `mint` | string | Contract address del token |
| `denominatedInSol` | string | "true" = monto en SOL, "false" = monto en tokens |
| `amount` | number | Cantidad de SOL o tokens |
| `slippage` | number | % de slippage permitido (1-100) |
| `priorityFee` | number | Priority fee en SOL |
| `pool` | string | "pump" o "raydium" |

## 📊 Estrategia de Slippage

Para Pump.fun, se recomienda:

- **Whales (compras grandes)**: `slippage: 15%`
  - Evita fallos por movimientos de precio
  - Asegura ejecución en mercados volátiles

- **Retail (compras pequeñas)**: `slippage: 10%`
  - Balance entre protección y costo

- **Testing**: `slippage: 20%`
  - Máxima tolerancia para pruebas

## 🔄 Priority Fees Recomendados

```javascript
// Según urgencia y congestión de red:
const priorityFees = {
  low: 0.0001,      // Normal
  medium: 0.0005,   // Recomendado
  high: 0.001,      // Urgente
  ultra: 0.005      // Máxima prioridad
};
```

## 📡 WebSocket Real-Time

```javascript
import WebSocket from 'ws';

const ws = new WebSocket('wss://pumpportal.fun/api/data');

ws.on('open', () => {
  // Suscribirse a nuevos tokens
  ws.send(JSON.stringify({
    method: "subscribeNewToken"
  }));
  
  // Suscribirse a trades de un token específico
  ws.send(JSON.stringify({
    method: "subscribeTokenTrade",
    keys: ["91WNez8D22NwBssQbkzjy4s2ipFrzpmn5hfvWVe2aY5p"]
  }));
  
  // Suscribirse a trades de wallets específicas
  ws.send(JSON.stringify({
    method: "subscribeAccountTrade",
    keys: ["AArPXm8JatJiuyEffuC1un2Sc835SULa4uQqDcaGpAjV"]
  }));
});

ws.on('message', (data) => {
  const event = JSON.parse(data);
  console.log('Trade event:', event);
});
```

## 🚨 Manejo de Errores

```javascript
try {
  const result = await buyWithPumpPortal(wallet, mint, amount, connection);
  console.log(`✅ Compra exitosa: ${result.signature}`);
} catch (e) {
  if (e.message.includes('insufficient funds')) {
    console.log('❌ Balance insuficiente');
  } else if (e.message.includes('slippage')) {
    console.log('❌ Slippage excedido - incrementar tolerancia');
  } else if (e.message.includes('429')) {
    console.log('❌ Rate limit - esperar y reintentar');
  } else {
    console.log(`❌ Error: ${e.message}`);
  }
}
```

## 🎮 Uso en el Bot

### Ejecutar la estrategia:

```bash
# 1. Asegúrate de tener wallets con fondos
node auto-buy-final.js

# 2. El bot ejecutará:
# - 5 whales con 95% de su balance
# - 10 retail con pequeñas cantidades
# - Delays orgánicos entre compras
```

### Modificar el token:

```javascript
// En auto-buy-final.js línea 6:
const TOKEN_CA = 'TU_TOKEN_CONTRACT_ADDRESS_AQUI';
```

## ⚙️ Configuración Óptima

```javascript
// Para máxima tasa de éxito:
const config = {
  slippage: 12,           // Balance perfecto
  priorityFee: 0.0007,    // Alta prioridad sin exceso
  pool: 'pump',           // Bonding curve directo
  maxRetries: 3,          // Reintentos automáticos
  skipPreflight: false    // Validar antes de enviar
};
```

## 📈 Ventajas vs Método Manual

| Aspecto | Manual | PumpPortal API |
|---------|--------|----------------|
| Complejidad | Alta | Baja |
| Setup | PDAs, cuentas, instrucciones | 1 HTTP call |
| Mantenimiento | Constante | Mínimo |
| Éxito | ~40% | ~95% |
| Velocidad | Variable | Rápido |

## 🔗 Enlaces Útiles

- **Website**: [PumpPortal.fun](https://pumpportal.fun)
- **Telegram**: [t.me/PumpPortalAPI](https://t.me/PumpPortalAPI)
- **GitHub**: [thetateman/Pump-Fun-API](https://github.com/thetateman/Pump-Fun-API)

## 💡 Tips

1. **Siempre testea en devnet primero**
2. **Monitorea las transacciones en Solscan**
3. **Usa priority fees altos en momentos de congestión**
4. **Implementa retry logic para transacciones fallidas**
5. **Considera el fee de 0.5% en tus cálculos de ganancia**

---

**Última actualización**: Enero 2026
