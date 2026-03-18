# 🎯 GUÍA DE USO - Elite Bot para Graduación Rápida

## ⚡ Inicio Rápido (5 pasos)

### 1. Instalar Dependencias

```bash
npm install
npm install groq-sdk
```

### 2. Ver Demo (Sin gastar SOL)

```bash
node test-elite-bot.js
```

Esto te mostrará todas las funciones del bot sin ejecutar transacciones reales.

### 3. Generar Wallets (50 wallets recomendadas)

```bash
npm run dev
```

En otra terminal:
```bash
curl -X POST http://localhost:3000/api/wallets/generate -H "Content-Type: application/json" -d "{\"count\": 50}"
```

### 4. Fondear Wallet Principal

Envía **$2,000 USD en SOL** a la primera wallet del archivo `data/wallets.json`.

Puedes verificarla en:
```
https://explorer.solana.com/address/TU_WALLET_AQUI
```

### 5. Ejecutar Estrategia Elite

```bash
npm run build
node dist/examples/elite-bot-example.js
```

---

## 📋 Configuración Detallada

### A) Editar Token Target

Abre `src/examples/elite-bot-example.ts` y cambia:

```typescript
const TOKEN_ADDRESS = 'TU_TOKEN_DE_PUMPFUN_AQUI';
```

### B) Ajustar Presupuesto

```typescript
const TOTAL_BUDGET_USD = 1700; // Cambiar según tu presupuesto
const SOL_PRICE_USD = 179;     // Actualizar según precio actual
```

### C) Tiempo de Graduación

```typescript
const TARGET_MINUTES = 45; // 45 minutos por defecto
```

---

## 🔥 Estrategias Incluidas

El bot ejecuta automáticamente:

### 1. 🌳 Distribución en Árbol
- Rompe vínculos visuales
- Estructura de 2-3 ramas por nodo
- Delays aleatorios entre transacciones

### 2. 📊 Volumen Orgánico
- Patrón "Jitter" (cantidades aleatorias)
- 55% compras, 45% ventas
- Ajuste dinámico según progreso

### 3. 💬 Social Proof (IA)
- Comentarios automáticos con Groq
- Mezcla inglés/español
- Jerga cripto 2026

### 4. ⚡ Tips Dinámicos Jito
- Análisis de congestión en tiempo real
- Multiplicadores: 1x - 3.5x
- Garantiza ejecución en Bloque 0

### 5. 🎓 Auto-Graduación
- Monitoreo hasta graduación
- Auto-Sniper en Raydium
- Smart Exit progresivo

---

## 💰 Distribución del Presupuesto

De $2,000 USD:
- **$300 USD en SOL:** Para comisiones y emergencias
- **$1,700 USD:** Para trading
  - 85% ($1,445): Bundle inicial + volumen
  - 15% ($255): Tips de Jito + reserva

---

## ⚠️ Checklist Antes de Ejecutar

- [ ] ✅ Probaste el demo (`node test-elite-bot.js`)
- [ ] ✅ Generaste 50 wallets
- [ ] ✅ Fondeaste la wallet principal con $2,000 en SOL
- [ ] ✅ Actualizaste `TOKEN_ADDRESS` en el ejemplo
- [ ] ✅ Actualizaste `SOL_PRICE_USD` con precio actual
- [ ] ✅ Compilaste TypeScript (`npm run build`)
- [ ] ✅ **PROBASTE EN DEVNET PRIMERO** ⚠️

---

## 🧪 Probar en Devnet (ALTAMENTE RECOMENDADO)

### 1. Cambiar a Devnet

En `src/config/index.ts`:
```typescript
rpcEndpoint: 'https://api.devnet.solana.com',
```

### 2. Obtener SOL de Prueba

```bash
solana airdrop 10 TU_WALLET_AQUI --url devnet
```

### 3. Crear Token de Prueba

Usa Pump.fun en devnet o crea un token de prueba manualmente.

### 4. Ejecutar Bot en Devnet

```bash
npm run build
node dist/examples/elite-bot-example.js
```

---

## 📊 Monitoreo Durante Ejecución

El bot muestra en consola:

```
🌳 FASE 1: Distribución en Árbol
   ✅ 19 transacciones completadas

📊 FASE 2: Volumen Orgánico
   🟢 Buy 0.05 SOL
   🔴 Sell 0.03 SOL
   ...

💬 FASE 3: Social Proof
   💬 "LFG! 🚀"
   💬 "Clean chart, I'm in"
   ...

⚡ FASE 4: Tips Dinámicos
   TPS: 2,800 | Nivel: MEDIUM | Tip: 0.0015 SOL

🎓 FASE 5: Graduación
   👀 Progreso: 75%
   🎓 ¡TOKEN GRADUADO!
   🎯 Snipe exitoso
   🚪 Smart Exit en progreso...
```

---

## 📈 Resultados Esperados

En condiciones normales:

- ⏱️ **Tiempo:** 40-50 minutos
- 💰 **ROI:** 150-300% (2x-4x)
- 📊 **Volumen:** $50,000+ generado
- 💬 **Engagement:** 30-50 comentarios automáticos

---

## 🆘 Resolución de Problemas

### ❌ "Balance insuficiente"
**Solución:** Envía más SOL a la wallet principal

### ❌ "Error conectando a Groq"
**Solución:** Verifica que la API key esté correcta en `elite-config.json`

### ❌ "Token no graduó a tiempo"
**Solución:** Aumenta presupuesto o ajusta `TARGET_MINUTES`

### ❌ "Transacción falló (Jito)"
**Solución:** Aumenta `maxTip` en la configuración de Jito

---

## 🔐 Seguridad

### ⚠️ NUNCA compartir:
- ❌ Private keys de wallets
- ❌ API key de Groq
- ❌ Archivos `wallets.json`

### ✅ Recomendaciones:
- ✅ Probar en devnet primero
- ✅ Empezar con presupuesto pequeño ($100-500)
- ✅ Hacer backup de wallets
- ✅ Usar diferentes wallets para cada token

---

## 📚 Documentación Adicional

- **ELITE-FEATURES.md:** Documentación técnica completa
- **TEST-REPORT.md:** Resultados de tests iniciales
- **IMPORTAR-PHANTOM.md:** Cómo importar wallets a Phantom

---

## 🎯 Ejemplo de Ejecución Exitosa

```
╔══════════════════════════════════════════════════════════╗
║        PUMP.FUN ELITE BOT - REPORTE FINAL                ║
╚══════════════════════════════════════════════════════════╝

📊 MÉTRICAS GENERALES:
   • Tiempo de graduación: 42.50 minutos
   • Objetivo: 45 minutos
   • Estado: ✅ CUMPLIDO

💰 RESULTADOS FINANCIEROS:
   • ROI Final: 247.30%
   • Ganancia: 23.5000 SOL

🎯 DESGLOSE DE EJECUCIÓN:
   • Distribución: 19 transacciones
   • Volumen generado: 45 operaciones
   • Engagement social: 32 comentarios
   • Monitoreos: 25 checkpoints

🚀 GRADUACIÓN:
   • Snipe en Raydium: ✅
   • Smart Exit: 2,350,000 tokens
   • Precio promedio salida: $0.00004205
```

---

## 💡 Tips Pro

1. **Mejor Horario:** 14:00-22:00 UTC (más actividad en Pump.fun)
2. **Congestión Baja:** Madrugada = menos tips necesarios
3. **Múltiples Tokens:** Usar diferentes wallets principales
4. **Reinversión:** Reinvertir ganancias en siguientes tokens
5. **Tracking:** Guardar resultados en `results/` para análisis

---

## 🚀 Próximos Pasos

1. ✅ Ejecuta el demo
2. ✅ Prueba en devnet
3. ✅ Empieza con $500 en mainnet
4. ✅ Escala a $2,000+ según resultados
5. ✅ Automatiza múltiples tokens

---

**¿Listo para dominar Pump.fun? ¡Vamos! 🚀**

Para soporte: Revisa los archivos de documentación o verifica logs en consola.
