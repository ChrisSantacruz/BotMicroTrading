# 🚨 SCRIPT DE EMERGENCIA

## ¿Qué hace?

Este script ejecuta una **salida de emergencia completa**:

1. ✅ Vende **100% de tokens** de las 15 wallets
2. ✅ Transfiere **todo el SOL** a tu wallet principal
3. ✅ Consolidación automática de fondos

---

## 🔧 Configuración

### 1. Editar Wallet Principal

Abre `emergency-exit.js` y en la **línea 12** cambia:

```javascript
const MAIN_WALLET = 'TU_WALLET_AQUI';
```

Por tu wallet principal de Phantom/Solflare

### 2. Verificar Token

Si necesitas cambiar el token, edita la **línea 10**:

```javascript
const TOKEN_CA = '5yQ8sYpD4FEQeaeHZnhnxFPSdn7Npk8vJ3G1ZDihpump';
```

---

## 🚀 Ejecución

### Modo Normal
```bash
node emergency-exit.js
```

El script:
- ✅ Te da 5 segundos para cancelar (Ctrl+C)
- ✅ Vende todos los tokens primero
- ✅ Espera 5 segundos
- ✅ Transfiere todo el SOL a main

### Modo Rápido (Sin esperas)

Edita las líneas de delay en el script:
```javascript
await delay(5000);  // Cambiar a 0
```

---

## 📊 Qué esperar

### Fase 1: Venta de Tokens
```
🚨 MODO EMERGENCIA - VENDIENDO TODOS LOS TOKENS

[1/15] 🔴 VENTA 41EgMFUCqG9J
        ✅ signature...
        🔗 solscan.io/tx/...

[2/15] 🔴 VENTA 8WqqYAvfazut
        ✅ signature...
```

### Fase 2: Consolidación SOL
```
💸 CONSOLIDANDO SOL A WALLET PRINCIPAL

[1/15] 💸 41EgMFUCqG9J → 0.0135 SOL
        ✅ signature...
        🔗 solscan.io/tx/...
```

### Resumen Final
```
═══════════════════════════════════════════════════
🏁 EMERGENCIA COMPLETADA
═══════════════════════════════════════════════════
🔴 Tokens vendidos: 15 wallets
💸 SOL transferido: 1.4532 SOL
✅ Transferencias exitosas: 15/15
💼 Wallet principal: TuWallet...
═══════════════════════════════════════════════════

💰 Balance final: 1.4532 SOL
```

---

## ⚠️ Consideraciones

### Fees
- **Venta de tokens**: ~0.0005-0.001 SOL por wallet
- **Transferencia SOL**: ~0.000005 SOL por wallet
- **Total estimado**: ~0.015 SOL para 15 wallets

### Slippage
- Configurado a **20%** para asegurar ejecución
- Si el mercado está muy volátil, puede fallar
- En ese caso, ejecutar de nuevo

### Errores Comunes

**"Sin tokens"**
- ✅ Normal si una wallet ya vendió
- ✅ El script continúa con las demás

**"Balance muy bajo"**
- ✅ Wallet sin suficiente SOL para transferir
- ✅ Se salta automáticamente

**"Slippage exceeded"**
- ⚠️ Mercado muy volátil
- 🔄 Ejecutar de nuevo en 30 segundos

---

## 🎯 Casos de Uso

### 1. Exit de Emergencia
Token cayendo rápido, necesitas salir YA:
```bash
node emergency-exit.js
```

### 2. Fin de Estrategia
Completaste tu estrategia y quieres consolidar:
```bash
node emergency-exit.js
```

### 3. Problema en el Token
Token con issues, necesitas salir:
```bash
node emergency-exit.js
```

---

## 🔒 Seguridad

✅ **El script NO guarda ni envía las private keys**
✅ **Todo se ejecuta localmente**
✅ **Wallets siguen bajo tu control**
✅ **Puedes cancelar con Ctrl+C antes de ejecutar**

---

## 📝 Personalización

### Vender Solo un Porcentaje

Cambia en línea 33:
```javascript
const result = await sellToken(wallet, tokenCA, "100%", connection, {
```

Por:
```javascript
const result = await sellToken(wallet, tokenCA, "50%", connection, {
```

### No Transferir SOL

Comenta la Fase 2 (línea ~135):
```javascript
// const transferResult = await transferAllToMain(wallets, MAIN_WALLET, connection);
```

### Procesar Solo Algunas Wallets

Antes de `main()` añade:
```javascript
const wallets = JSON.parse(fs.readFileSync(WALLETS_FILE)).slice(0, 5); // Solo las 5 primeras
```

---

## 🆘 Soporte

Si tienes problemas:
1. Verifica que configuraste `MAIN_WALLET`
2. Verifica que tienes SOL para fees
3. Verifica la conexión RPC en `.env`
4. Checa los errores en la consola

---

## ✅ Checklist Pre-Ejecución

- [ ] `MAIN_WALLET` configurada correctamente
- [ ] `TOKEN_CA` es el token correcto
- [ ] `.env` tiene `SOLANA_RPC_URL` válida
- [ ] Wallets tienen SOL para fees (~0.001 cada una)
- [ ] Entiendes que venderá TODO (100%)
- [ ] Tienes 5 segundos para cancelar con Ctrl+C

**¡Listo para ejecutar!** 🚀
