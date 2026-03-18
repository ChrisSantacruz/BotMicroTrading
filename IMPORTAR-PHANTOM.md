# 🦊 Guía: Importar Wallets en Phantom

## ✅ Sí, puedes importar las wallets generadas en Phantom

Las wallets fueron creadas con claves privadas válidas en formato **base58** (el mismo formato que usa Phantom).

---

## 📋 Pasos para Importar en Phantom

### Opción 1: Importar desde la Extensión

1. **Abre Phantom** en tu navegador
2. Haz clic en el **menú hamburguesa** (☰) arriba a la izquierda
3. Selecciona **"Add / Connect Wallet"**
4. Elige **"Import Private Key"**
5. Pega la **Private Key** de cualquiera de tus wallets
6. Dale un nombre (ej: "Bundle Bot Wallet #1")
7. Haz clic en **"Import"**

### Opción 2: Desde la App Móvil

1. Abre **Phantom App**
2. Ve a **Settings** → **Manage Wallets**
3. Tap en **"Import Private Key"**
4. Pega la clave privada
5. Confirma

---

## 🔑 Wallets Disponibles para Importar

Tienes **20 wallets** generadas. Aquí están las primeras 5:

### Wallet #1
```
Public Key:  HjuoBtj5YMJdd8GfAP4iwhCNqJAstTcHpJpyY8783bAe
Private Key: 4wjQ4Yb7ziim16f9w84Q3hkrNcNvS8ob9AbWzHNR4AJh3h8DPr3dT66dyYiw7Xe8jxSx2aG6TmLdVDuaXrhvv2pN
```

### Wallet #2
```
Public Key:  HN6ivhgEzPjAwcxDo5irhyj8WhPnwzMPKvKEnFxgn3x8
Private Key: 62KeAA2eugvFyzK9zdEyyxFTN3n8zueDhXcRi3QCpZZzfAgTn3h3HCePGS7nvfW3kZCkkSfxT1BiZmJBTnQeFbb2
```

### Wallet #3
```
Public Key:  7CXiSzPjNRgYfJmxQveGiAZKjkKR9UapT2efVyv237gB
Private Key: 2HZZTupUVE2gKvHE8QrNfVWwns4foM7fnP2hCpwMf3kWYK3j5tkPcYGM1hDEWQC54Z9rwS2MYvJfH4r56BzC18ko
```

### Wallet #4
```
Public Key:  FiZVBJsjHzfQ3d5Bnv2hei6aTtLfMaKNtbpsfWCZKtzE
Private Key: 4c4KWZ37e1mwkRCjpkRyD9nkEtrYG5NTP9rLifixThGtKk2Go7TSPkTVZbJAuxN1WEc4LQUzFperbyfQKF5cq2Av
```

### Wallet #5
```
Public Key:  BZAHVf3VkdhVkKKLzsvkkxaAu1oeavQwbdGwWxwB25jE
Private Key: N5mHJmj271NT6upxJnGajcaUQtMAK1vJJRM2zJH1ae6vbc2hta9j8ATxKbtkW9C5eCDCTLH6REeugonXeMUfVMJ
```

> 💡 **Nota:** Todas las 20 wallets están en el archivo `data/wallets.json`

---

## 🔍 Verificar la Wallet en Phantom

Una vez importada, podrás:

1. ✅ Ver el balance (0 SOL inicialmente)
2. ✅ Ver la dirección pública
3. ✅ Recibir SOL/tokens
4. ✅ Enviar transacciones
5. ✅ Usar en DApps

### Para Verificar en Solana Explorer:

Visita: `https://explorer.solana.com/address/[TU_PUBLIC_KEY]`

Ejemplo con Wallet #1:
```
https://explorer.solana.com/address/HjuoBtj5YMJdd8GfAP4iwhCNqJAstTcHpJpyY8783bAe
```

---

## ⚠️ ADVERTENCIAS DE SEGURIDAD

### 🚨 MUY IMPORTANTE:

1. **NO USES ESTAS WALLETS PARA FONDOS REALES (todavía)**
   - Estas wallets fueron generadas en un entorno de prueba
   - Las claves privadas están almacenadas en texto plano en `wallets.json`
   - Son perfectas para testing, pero NO para producción

2. **Para Producción:**
   - Genera wallets en un entorno seguro offline
   - Usa hardware wallets cuando sea posible
   - Nunca compartas las claves privadas
   - Usa estas wallets solo como secundarias (no la principal)

3. **Para Testing:**
   - ✅ Perfecto para devnet
   - ✅ OK para mainnet con cantidades pequeñas de prueba ($10-50)
   - ❌ NO para tus 2000 USDT completos

---

## 🧪 Pruebas Recomendadas

### Paso 1: Importar en Phantom
- Importa las primeras 2-3 wallets
- Verifica que aparezcan correctamente
- Confirma que las direcciones coincidan

### Paso 2: Probar en Devnet
1. Cambia Phantom a **Devnet** (Settings → Developer Settings → Network)
2. Solicita SOL de prueba desde un faucet:
   - https://faucet.solana.com/
   - https://solfaucet.com/
3. Envía 0.1 SOL de prueba entre tus wallets

### Paso 3: Verificar en el Bot
1. El bot debería detectar el balance actualizado
2. Verifica con: `GET /api/wallets`
3. Actualiza balances si es necesario

---

## 📊 Ver Todas las Wallets

Para ver el archivo completo con las 20 wallets:

```bash
# PowerShell
Get-Content data\wallets.json | ConvertFrom-Json | Format-List

# O abrirlo directamente
notepad data\wallets.json
```

---

## 🎯 Uso con el Bot

### Flujo Recomendado:

1. **Wallet Principal (tu Phantom actual)**
   - Mantienes tus fondos principales aquí
   - Configuras en `.env` como `MAIN_WALLET_PRIVATE_KEY`
   - Solo usas para firmar distribuciones

2. **Wallets Secundarias (las 20 generadas)**
   - Importas 2-3 en Phantom para monitorear
   - El bot las usa automáticamente para bundles
   - Recibirán SOL distribuido desde la principal
   - Ejecutarán las compras simultáneas

3. **Workflow:**
   ```
   Wallet Principal → Distribuye SOL → 20 Wallets Secundarias
                                      ↓
                           Ejecutan Bundle de Compra
                                      ↓
                           Venden (las configuradas)
                                      ↓
                           Recovery → Wallet Principal
   ```

---

## ✅ Verificación Final

Después de importar en Phantom:

- [ ] Wallet aparece en la lista de Phantom
- [ ] Dirección pública coincide con `wallets.json`
- [ ] Balance muestra 0 SOL (correcto para nueva wallet)
- [ ] Puedes ver en Solana Explorer
- [ ] Puedes recibir SOL de prueba

---

## 💡 Tips Adicionales

### Nombrado Sugerido en Phantom:
- "Bundle Bot #1" hasta "Bundle Bot #20"
- "Buy Wallet #1" (para las primeras 16, ~80%)
- "Sell Wallet #1" (para las últimas 4, ~20%)

### Organización:
- Importa primero las 5 más importantes
- Deja las demás en `wallets.json` (el bot las usará automáticamente)
- Solo necesitas visualizar algunas en Phantom para monitoreo

### Seguridad:
- Haz backup de `wallets.json` en lugar seguro
- Considera encriptar el archivo si contiene fondos reales
- Usa variables de entorno para la wallet principal

---

## 🚀 Listo para Usar

¡Tus wallets están validadas y listas! Ahora puedes:

1. ✅ Importarlas en Phantom
2. ✅ Verificar en Solana Explorer
3. ✅ Probar en devnet
4. ✅ Distribuir fondos cuando estés listo
5. ✅ Ejecutar tu primer bundle

**¿Siguiente paso?** Importa la primera wallet en Phantom y pídele SOL de devnet para probar 🎊
