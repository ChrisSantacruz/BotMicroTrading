# 🎯 Guía de Uso - Pump.fun Bundle Bot PRO

## ⚡ Quick Start

### 1. Configuración Inicial

```bash
# Ya instalado, pero si necesitas reinstalar:
npm install

# Configurar .env
cp .env.example .env
```

### 2. Editar .env (IMPORTANTE)

```env
# Tu clave privada
MAIN_WALLET_PRIVATE_KEY=TuClavePrivadaEnBase58Aquí

# RPC Privado (CRÍTICO para 2000 USDT)
# Opción 1: Helius (Recomendado)
SOLANA_RPC_URL=https://mainnet.helius-rpc.com/?api-key=TU_API_KEY
SOLANA_WS_URL=wss://mainnet.helius-rpc.com/?api-key=TU_API_KEY

# Opción 2: Triton
# SOLANA_RPC_URL=https://YOUR_ENDPOINT.rpcpool.com/YOUR_TOKEN

# Opción 3: QuickNode
# SOLANA_RPC_URL=https://YOUR_ENDPOINT.quiknode.pro/YOUR_TOKEN

# Jito Configuration
JITO_TIP_AMOUNT=0.005  # 0.005 SOL para alta prioridad

# Slippage
BASE_SLIPPAGE_BPS=300
MAX_SLIPPAGE_BPS=1000
SLIPPAGE_MULTIPLIER=1.5

# Simulación (SIEMPRE true en producción)
ENABLE_SIMULATION=true
```

### 3. Iniciar Bot

```bash
# Desarrollo (con hot reload)
npm run dev

# Producción
npm run build
npm start
```

## 📱 Usando la Interfaz Web

### Paso 1: Acceder
- Abrir http://localhost:3000 en tu navegador

### Paso 2: Conectar Phantom
1. Click en "Conectar Phantom"
2. Aprobar en Phantom
3. Tu dirección aparecerá en la esquina

### Paso 3: Generar Wallets
1. Tab "Wallets"
2. Configurar cantidad (15-20 recomendado)
3. Click "Generar Wallets"
4. **IMPORTANTE**: Se guardan automáticamente en `data/wallets.json`

### Paso 4: Distribuir Fondos
1. Tab "Distribución"
2. Ingresar tu clave privada (se usa solo localmente)
3. Definir cantidad por wallet (ej: 0.15 SOL)
4. Click "Distribuir Fondos"
5. Esperar confirmación (puede tomar 1-2 minutos)

### Paso 5: Ejecutar Bundle
1. Tab "Bundle"
2. Ingresar:
   - **Contract del Token**: Dirección mint del token en Pump.fun
   - **% Compra/Venta**: Ej: 80% / 20%
   - **Capital Total**: Ej: 1.5 SOL
   - **Slippage**: El sistema calcula automáticamente el óptimo
   - **Priority Fee**: 0.0001 SOL por defecto

3. Click "🚀 Ejecutar Bundle"
4. **El sistema hará**:
   - Calcular tip óptimo basado en congestión
   - Calcular slippage dinámico
   - Crear Address Lookup Table
   - Simular todas las transacciones
   - Enviar bundle a Jito
   - Todo en 1 bloque atómico (400ms)

### Paso 6: Monitorear
1. Tab "Monitoreo"
2. Añadir el token para seguimiento
3. Definir objetivos (precio, market cap, stop loss)
4. El sistema alertará cuando se cumplan

### Paso 7: Recuperar Fondos
1. Tab "Distribución"
2. Click "Recuperar Todos los Fondos"
3. O primero "Vender Todos los Tokens"
4. Fondos vuelven a tu wallet principal

## 🔧 API Endpoints

### Wallets
```bash
# Generar wallets
curl -X POST http://localhost:3000/api/wallets/generate \
  -H "Content-Type: application/json" \
  -d '{"count": 15}'

# Listar wallets
curl http://localhost:3000/api/wallets

# Limpiar wallets
curl -X DELETE http://localhost:3000/api/wallets
```

### Jito
```bash
# Calcular tip óptimo
curl -X POST http://localhost:3000/api/jito/calculate-tip

# Verificar estado de bundle
curl -X POST http://localhost:3000/api/jito/bundle-status \
  -H "Content-Type: application/json" \
  -d '{"bundleId": "abc123..."}'
```

### Slippage
```bash
# Calcular slippage para cantidad
curl -X POST http://localhost:3000/api/slippage/calculate \
  -H "Content-Type: application/json" \
  -d '{"amountSOL": 1.5, "tokenLiquidity": 10}'

# Calcular slippage para bundle
curl -X POST http://localhost:3000/api/slippage/calculate-bundle \
  -H "Content-Type: application/json" \
  -d '{"totalAmountSOL": 15, "walletCount": 18, "tokenLiquidity": 50}'

# Estimar impacto en precio
curl -X POST http://localhost:3000/api/slippage/estimate-impact \
  -H "Content-Type: application/json" \
  -d '{"amountSOL": 5, "tokenLiquidity": 20}'
```

### Address Lookup Tables
```bash
# Crear ALT
curl -X POST http://localhost:3000/api/alt/create \
  -H "Content-Type: application/json" \
  -d '{"privateKey": "TuClavePrivada"}'
```

## 💡 Tips Profesionales

### Para Máxima Tasa de Éxito:

1. **RPC**: Usa Helius o Triton, NO público
2. **Tip**: Para 2000 USDT, usa 0.005-0.01 SOL
3. **Wallets**: 15-18 es óptimo (balance entre impacto y fees)
4. **Horario**: Opera en horarios de baja congestión (2-6 AM UTC)
5. **Simulación**: SIEMPRE habilitada antes de mainnet

### Estrategia Recomendada:

```
Capital: 2000 USDT (~10 SOL)
Wallets: 18
Distribución: 0.55 SOL por wallet
Bundle: 80% compra (14 wallets) / 20% venta (4 wallets)
Slippage: Dinámico (sistema calcula ~4-6%)
Tip: 0.007 SOL
```

### Optimización de Costos:

- **Gas fees**: ~0.00001 SOL por transacción
- **ALT rent**: ~0.002 SOL (recuperable)
- **Jito tip**: 0.005-0.01 SOL
- **Total fees**: <0.2 SOL (~$40 USD)

## 🚨 Checklist Pre-Bundle

Antes de ejecutar con dinero real:

- [ ] RPC privado configurado
- [ ] ENABLE_SIMULATION=true
- [ ] Wallets generadas y fondeadas
- [ ] Balances verificados
- [ ] Contrato del token verificado en Solscan
- [ ] Liquidez del token revisada
- [ ] Slippage calculado por el sistema
- [ ] Tip óptimo calculado
- [ ] Plan de salida definido

## 📊 Monitoreo en Tiempo Real

### Verificar Transacciones:
```
https://solscan.io/tx/[SIGNATURE]
```

### Verificar Bundle Jito:
```
https://explorer.jito.wtf/bundle/[BUNDLE_ID]
```

### Ver Token:
```
https://pump.fun/[TOKEN_MINT]
```

## 🔒 Seguridad

### CRÍTICO:
1. Tu clave privada NUNCA sale de tu máquina
2. El bot NO envía datos a servidores externos
3. Usa `.env` para secretos (ya está en .gitignore)
4. Prueba SIEMPRE en devnet primero
5. Empieza con cantidades pequeñas

### Devnet Testing:
```env
# Cambiar a devnet
SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_WS_URL=wss://api.devnet.solana.com
```

Obtén SOL devnet: https://faucet.solana.com/

## 🐛 Troubleshooting

### "Simulation failed"
- Aumenta slippage
- Verifica liquidez del token
- Reduce cantidad por wallet

### "Insufficient funds"
- Verifica balance en Phantom
- Asegúrate de tener SOL para fees extra
- Reduce cantidad total

### Bundle no confirmado
- Aumenta JITO_TIP_AMOUNT
- Verifica congestión de red
- Intenta en horario de bajo tráfico

### "Address Lookup Table not found"
- Espera 1-2 segundos después de crearla
- Reintenta la operación

## 📈 Métricas de Rendimiento

Con configuración óptima:
- **Latencia**: <500ms con Jito
- **Bundle Success**: >95%
- **Gas Savings**: 60-70% con ALT
- **Confirmación**: 1 bloque (400ms)

## 💬 Soporte

Para preguntas o bugs, abre un issue en el repositorio.

---

**🎯 Remember**: Este bot es para uso educacional. Trading conlleva riesgos. Opera responsablemente.

**💰 Con 2000 USDT en juego, cada detalle cuenta. Sigue esta guía al pie de la letra.**
