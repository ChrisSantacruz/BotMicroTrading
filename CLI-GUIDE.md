# 🎮 CLI CONTROLLER - Guía de Uso

## 📋 Descripción

Interfaz de línea de comandos (CLI) para control manual y detallado del Elite Bot. Permite ejecutar cada fase del bot paso a paso, ver resultados en tiempo real, y tomar decisiones manuales.

## 🚀 Inicio Rápido

```bash
# Iniciar CLI
npm run cli
```

## 📖 Flujo de Trabajo Recomendado

### 1️⃣ **PREPARACIÓN** (Antes de comprar token)

```bash
# 1. Crear wallets para distribuir fondos
create-wallets 20

# 2. Verificar que se crearon correctamente
show-wallets

# 3. Ver configuración actual
config

# 4. (Opcional) Ajustar configuración
set injection.baseAmount 0.425
set injection.mode bundle
```

**Salida esperada:**
```
✓ 20 wallets creadas exitosamente
Guardadas en: wallets-1737849600000.json

WALLETS (20):
  #0 8xK4mB1q...Hw9v
  #1 3pLn7XzW...2nKj
  ...
```

---

### 2️⃣ **COMPRA INICIAL** (Cuando detectes token potencial)

```bash
# 1. Iniciar estrategia con dirección del token
start 7pGgFmQPvHJwKPdLEK5V8YKxXmDMzP3TjvEp3ynHpump

# 2. Verificar estado
status
```

**Salida esperada:**
```
✓ Estrategia iniciada
Token: 7pGgFmQPvHJwKPdLEK5V8YKxXmDMzP3TjvEp3ynHpump
⚠ Usa comandos individuales para controlar cada fase
```

---

### 3️⃣ **DISTRIBUCIÓN** (Fase árbol anti-análisis)

```bash
# Ejecutar distribución en árbol
distribute
```

**Salida esperada:**
```
[DISTRIBUTION] Distribuyendo fondos en estructura de árbol...
  Nivel 1: 1 → 2 wallets
  Nivel 2: 2 → 4 wallets
  Nivel 3: 4 → 8 wallets
  Nivel 4: 8 → 16 wallets

Progress: [████████████████████] 100%

✓ Distribución completada
✓ 20 wallets fondeadas
✓ Patrón: Natural (no detectable)
```

---

### 4️⃣ **BUNDLE INJECTION** (Compra coordinada)

```bash
# Ejecutar bundle de compra
bundle

# Ver resultado
metrics
```

**Salida esperada:**
```
[BUNDLE] Ejecutando bundle injection...
  [████████████████████] 100%

✓ Bundle ejecutado exitosamente

MÉTRICAS:
  Wallets creadas:      20
  Bundles ejecutados:   1
  Volumen generado:     8.5 SOL
  Comentarios IA:       0
  Market Cap actual:    $45,000
```

---

### 5️⃣ **MICRO-TRADING** (Generar volumen orgánico)

```bash
# Iniciar micro-trading por 30 minutos
volume 30

# Monitorear en tiempo real
status
```

**Salida esperada:**
```
[VOLUME] Iniciando micro-trading por 30 minutos...

Configuración:
  - Modo: Despacio (natural)
  - Duración: 30 minutos
  - Trades por minuto: 2-5
  - Jitter: ±30 segundos

✓ Volumen orgánico iniciado
⚠ Usa 'status' para monitorear progreso
```

**Mientras corre:**
```bash
# Ver estado actual cada 2-3 minutos
status

# Ver métricas detalladas
metrics
```

---

### 6️⃣ **SOCIAL PROOF** (Comentarios IA en pump.fun)

```bash
# Publicar 10 comentarios generados por IA
social 10
```

**Salida esperada:**
```
[SOCIAL] Publicando 10 comentarios generados por IA...

  ✓ Comentario 1: "This is actually interesting, low market cap gems..."
  ✓ Comentario 2: "Been watching this since early, solid organic growth"
  ...

✓ 10 comentarios publicados
✓ Tiempo promedio: 2.3 segundos
```

---

### 7️⃣ **MONITOREO DE GRADUACIÓN** (Esperar Raydium)

```bash
# Verificar si el token graduó
check-graduation
```

**Si NO graduó:**
```
⚠ Token aún no ha graduado
Market Cap: $68,500 / $69,000 (99.3%)
```

**Si graduó:**
```
✓ ¡TOKEN GRADUADO!

Pool Raydium: 9xK4mB1qHw9v...
Tiempo: 2025-01-15 14:32:18

⚠ Usa 'calculate-pnl' para ver ganancias de cada wallet
```

---

### 8️⃣ **ANÁLISIS P&L** (Ver ganancias)

```bash
# Calcular profit/loss de todas las wallets
calculate-pnl

# Ver tabla detallada
show-pnl
```

**Salida esperada:**
```
[INFO] Calculando P&L...

✓ P&L calculado

P&L Total: +12.8500 SOL
ROI Total: +151.2%

═══════════════════════════════════════════════════════════════════
PROFIT & LOSS POR WALLET
═══════════════════════════════════════════════════════════════════

ID    Wallet                                         Balance      Valor SOL    P&L          ROI%
----------------------------------------------------------------------------------------------------
0     8xK4mB1q...Hw9v                                125,450      0.7850       +0.3600      +84.7%
1     3pLn7XzW...2nKj                                132,100      0.8200       +0.3950      +92.9%
2     7mPq5NhL...5vKw                                98,200       0.6100       +0.1850      +43.5%
...
19    2kXn9Rf4...8pLm                                110,800      0.6900       +0.2650      +62.4%

═══════════════════════════════════════════════════════════════════
```

---

### 9️⃣ **DECISIÓN DE VENTA** (Configurar ventas manuales)

#### Opción A: Vender wallets individuales

```bash
# Vender 50% de la wallet #5
sell-wallet 5 50

# Vender 100% de la wallet #12 (salir completamente)
sell-wallet 12 100
```

**Salida esperada:**
```
[SELL] Vendiendo 50% de wallet #5...

  Wallet: 7mPq5NhL...5vKw
  Balance actual: 125,450 tokens
  Vendiendo: 62,725 tokens (50%)
  Valor estimado: 0.3925 SOL

✓ Venta ejecutada
✓ Recibido: 0.3890 SOL (Slippage: 0.89%)
```

#### Opción B: Venta inteligente de todas (distribuida en tiempo)

```bash
# Vender 100% de todas las wallets en 30 minutos
smart-sell 30
```

**Salida esperada:**
```
[SELL] Iniciando venta inteligente...

Duración: 30 minutos
Wallets: 20
Modo: Distribución temporal

⚠ Las ventas se ejecutarán progresivamente
⚠ Presiona Ctrl+C para cancelar

¿Confirmar venta inteligente? (s/n): s

✓ Venta inteligente iniciada

  [00:00] Vendiendo wallets 1-4...
  [05:30] Vendiendo wallets 5-8...
  [11:00] Vendiendo wallets 9-12...
  ...
```

#### Opción C: Venta de emergencia (rápida)

```bash
# Vender todo inmediatamente (si detectas problema)
emergency-exit
```

---

## 📊 Comandos de Monitoreo Continuo

### Ver estado actual
```bash
status
```
**Muestra:** Fase, token, wallets, inversión, P&L, ROI, tiempo transcurrido

### Ver métricas completas
```bash
metrics
```
**Muestra:** Bundles, volumen, comentarios, market cap

### Monitoreo en tiempo real
```bash
watch
```
**Actualiza cada 5 segundos** con estado completo

---

## 🎯 Comandos por Categoría

### 📋 GESTIÓN DE WALLETS
| Comando | Descripción | Ejemplo |
|---------|-------------|---------|
| `create-wallets <n>` | Crear N wallets (13-50) | `create-wallets 20` |
| `load-wallets <file>` | Cargar wallets desde JSON | `load-wallets wallets.json` |
| `fund-wallets <sol>` | Fondear todas con SOL | `fund-wallets 0.5` |
| `show-wallets` | Mostrar todas las wallets | `show-wallets` |

### 🚀 EJECUCIÓN
| Comando | Descripción | Ejemplo |
|---------|-------------|---------|
| `start <token>` | Iniciar estrategia completa | `start 7pGgF...pump` |
| `distribute` | Solo distribución árbol | `distribute` |
| `bundle` | Ejecutar bundle injection | `bundle` |
| `volume <min>` | Micro-trading (min=duración) | `volume 30` |
| `social <n>` | Publicar N comentarios IA | `social 10` |
| `pause` | Pausar operaciones | `pause` |
| `resume` | Reanudar operaciones | `resume` |

### 📊 MONITOREO
| Comando | Descripción | Ejemplo |
|---------|-------------|---------|
| `status` | Ver estado actual | `status` |
| `pnl` | Ver profit/loss simple | `pnl` |
| `metrics` | Ver métricas completas | `metrics` |
| `watch` | Monitoreo en tiempo real | `watch` |

### 🎓 GRADUACIÓN
| Comando | Descripción | Ejemplo |
|---------|-------------|---------|
| `check-graduation` | Verificar si graduó | `check-graduation` |
| `calculate-pnl` | Calcular P&L wallets | `calculate-pnl` |
| `show-pnl` | Mostrar tabla P&L | `show-pnl` |

### 💰 VENTAS
| Comando | Descripción | Ejemplo |
|---------|-------------|---------|
| `sell-wallet <id> <%>` | Vender wallet específica | `sell-wallet 5 50` |
| `sell-all <%>` | Vender todas (mismo %) | `sell-all 100` |
| `smart-sell <min>` | Venta distribuida en tiempo | `smart-sell 30` |
| `emergency-exit` | Venta emergencia rápida | `emergency-exit` |

### ⚙️ CONFIGURACIÓN
| Comando | Descripción | Ejemplo |
|---------|-------------|---------|
| `config` | Ver configuración actual | `config` |
| `set <key> <val>` | Cambiar configuración | `set injection.mode bundle` |
| `save-config` | Guardar configuración | `save-config` |

### ℹ️ OTROS
| Comando | Descripción | Ejemplo |
|---------|-------------|---------|
| `help` | Mostrar ayuda | `help` |
| `clear` | Limpiar pantalla | `clear` |
| `exit` | Salir del programa | `exit` |

---

## 💡 Ejemplos de Uso Real

### Escenario 1: Operación Completa Automatizada
```bash
# 1. Preparación
create-wallets 20
start 7pGgFmQP...pump

# 2. Ejecución automática
distribute
bundle
volume 30
social 5

# 3. Esperar graduación (revisar cada 5 min)
check-graduation

# 4. Análisis
calculate-pnl
show-pnl

# 5. Venta inteligente
smart-sell 30
```

### Escenario 2: Control Granular por Fases
```bash
# Fase 1: Solo distribución
create-wallets 15
start 7pGgFmQP...pump
distribute

# Esperar 5 minutos...
status

# Fase 2: Bundle cuando estés listo
bundle
metrics

# Fase 3: Micro-trading despacio
volume 60  # 1 hora de volumen orgánico
watch

# Fase 4: Comentarios manuales por etapas
social 3  # 3 comentarios
# Esperar 10 minutos
social 4  # 4 más
# Esperar 15 minutos
social 3  # 3 más

# Fase 5: Monitorear hasta graduación
check-graduation
# Repetir cada 5 minutos

# Fase 6: Análisis y decisión
calculate-pnl
show-pnl

# Fase 7: Ventas selectivas
sell-wallet 0 100   # Vender wallet 0 completa
sell-wallet 5 50    # Vender 50% de wallet 5
sell-wallet 12 75   # Vender 75% de wallet 12

# Esperar a ver si sube más...
status

# Fase 8: Vender resto
smart-sell 20  # Vender todo lo restante en 20 min
```

### Escenario 3: Operación Devnet (Prueba)
```bash
# 1. Crear wallets de prueba
create-wallets 10

# 2. Fondear con devnet SOL
fund-wallets 1.0

# 3. Token de prueba devnet
start <token-devnet>

# 4. Probar cada comando
distribute
bundle
volume 5
check-graduation

# 5. Ver si todo funciona
status
metrics
```

---

## 🎨 Colores e Íconos

El CLI usa colores para facilitar lectura:

- 🟢 **Verde**: Éxito, ganancias positivas
- 🔴 **Rojo**: Error, pérdidas
- 🟡 **Amarillo**: Advertencia, pendiente
- 🔵 **Cyan**: Información, comandos
- ⚪ **Gris**: Datos secundarios

**Íconos de fase:**
- ⏸ `IDLE` - Esperando
- 🌳 `DISTRIBUTING` - Distribuyendo fondos
- 📦 `BUNDLING` - Ejecutando bundle
- 📊 `VOLUME` - Generando volumen
- 👀 `MONITORING` - Monitoreando
- 🎓 `GRADUATED` - Token graduado

---

## ⚠️ Notas Importantes

### Seguridad
- Las wallets se guardan en archivos JSON locales
- **NUNCA** compartas los archivos de wallets
- Usa `.gitignore` para excluir `wallets-*.json`

### Performance
- El comando `watch` consume recursos (actualización continua)
- Usa `status` para checks manuales periódicos
- `Ctrl+C` para interrumpir comandos largos

### Errores Comunes
- **"No hay wallets cargadas"**: Primero ejecuta `create-wallets` o `load-wallets`
- **"No hay token configurado"**: Primero ejecuta `start <token>`
- **"Implementación pendiente"**: Comando aún no implementado (en desarrollo)

---

## 🚀 Próximas Mejoras

- [ ] Implementar comandos pendientes
- [ ] Integración con WebSocket para updates en vivo
- [ ] Exportar reportes a CSV/PDF
- [ ] Gráficos ASCII de P&L en consola
- [ ] Auto-detección de graduación en background
- [ ] Alertas por Telegram/Discord
- [ ] Replay de operaciones pasadas

---

## 📞 Soporte

Si encuentras errores o quieres sugerir mejoras, reporta en:
- GitHub Issues
- Discord: [tu-servidor]
- Telegram: [tu-grupo]

---

**¡Disfruta del control total sobre tu bot de trading!** 🚀💰
