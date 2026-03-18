const fs = require('fs');
const path = require('path');
const { Connection, LAMPORTS_PER_SOL } = require('@solana/web3.js');
const { sellToken } = require('./pumpportal-api');

// Colores para la consola
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    magenta: '\x1b[35m',
    red: '\x1b[31m'
};

class VentaSimultanea {
    constructor(tokenMint) {
        this.walletsFile = path.join(__dirname, 'wallets-test-1ciclo.json');
        this.data = this.loadWallets();
        
        if (!tokenMint && !this.data.config.tokenMint) {
            throw new Error('Debes proporcionar el token mint (contract address)');
        }
        
        this.tokenMint = tokenMint || this.data.config.tokenMint;
        this.connection = new Connection(this.data.config.rpcEndpoint, 'confirmed');
        this.solPrice = 0;
    }

    loadWallets() {
        try {
            const data = fs.readFileSync(this.walletsFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error(`${colors.red}Error al cargar wallets:${colors.reset}`, error.message);
            process.exit(1);
        }
    }

    saveWallets() {
        try {
            fs.writeFileSync(this.walletsFile, JSON.stringify(this.data, null, 2));
        } catch (error) {
            console.error(`${colors.red}Error al guardar wallets:${colors.reset}`, error.message);
        }
    }

    async getSolPrice() {
        try {
            const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd');
            const data = await response.json();
            return data.solana.usd;
        } catch (error) {
            console.log(`${colors.yellow}⚠ No se pudo obtener precio de SOL${colors.reset}`);
            return 130;
        }
    }

    async getWalletBalance(publicKey) {
        try {
            const balance = await this.connection.getBalance(publicKey);
            return balance / LAMPORTS_PER_SOL;
        } catch (error) {
            return 0;
        }
    }

    sleep(seconds) {
        return new Promise(resolve => setTimeout(resolve, seconds * 1000));
    }

    formatCurrency(amount) {
        return `$${amount.toFixed(2)}`;
    }

    formatSOL(amount) {
        return `${parseFloat(amount).toFixed(4)} SOL`;
    }

    printHeader() {
        console.clear();
        console.log(`${colors.bright}${colors.red}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.red}║           VENTA SIMULTÁNEA - 3 WALLETS AL MISMO TIEMPO        ║${colors.reset}`);
        console.log(`${colors.bright}${colors.red}║                  ⚠️  DINERO REAL ⚠️                             ║${colors.reset}`);
        console.log(`${colors.bright}${colors.red}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        console.log();
    }

    async sellFromWallet(wallet, walletNumber) {
        const timestamp = new Date().toLocaleTimeString('es-ES');
        
        try {
            console.log(`${colors.yellow}⏳${colors.reset} ${colors.bright}[${timestamp}]${colors.reset} ${colors.blue}${wallet.name}${colors.reset} - Preparando venta del 100%...`);
            
            const result = await sellToken(
                wallet,
                this.tokenMint,
                "100%", // Vender el 100% de los tokens
                this.connection,
                {
                    slippage: this.data.config.slippage,
                    priorityFee: this.data.config.priorityFee,
                    pool: 'pump',
                    skipPreflight: true
                }
            );
            
            if (result.success) {
                console.log(`${colors.green}✓${colors.reset} ${colors.bright}[${timestamp}]${colors.reset} ${colors.green}${wallet.name} - VENTA EXITOSA${colors.reset}`);
                console.log(`  └─ Signature: ${colors.cyan}${result.signature}${colors.reset}`);
                
                return { 
                    success: true, 
                    signature: result.signature, 
                    wallet: wallet.name,
                    publicKey: wallet.publicKey
                };
            } else {
                throw new Error('Venta falló sin excepción');
            }
            
        } catch (error) {
            console.log(`${colors.red}✗${colors.reset} ${colors.bright}[${timestamp}]${colors.reset} ${colors.red}${wallet.name} - ERROR${colors.reset}`);
            console.log(`  └─ ${colors.red}${error.message}${colors.reset}`);
            
            return { 
                success: false, 
                error: error.message,
                wallet: wallet.name,
                publicKey: wallet.publicKey
            };
        }
    }

    async runSimultaneousSell() {
        this.printHeader();
        
        console.log(`${colors.yellow}⏳ Obteniendo precio de SOL...${colors.reset}`);
        this.solPrice = await this.getSolPrice();
        console.log(`${colors.green}✓ Precio de SOL: ${this.formatCurrency(this.solPrice)}${colors.reset}\n`);
        
        console.log(`${colors.bright}📋 Configuración:${colors.reset}`);
        console.log(`  • Token: ${colors.cyan}${this.tokenMint}${colors.reset}`);
        console.log(`  • Wallets: ${colors.cyan}3${colors.reset}`);
        console.log(`  • Cantidad: ${colors.yellow}100% de tokens${colors.reset}`);
        console.log(`  • Modo: ${colors.red}VENTA SIMULTÁNEA (mismo bloque)${colors.reset}`);
        console.log(`  • Slippage: ${colors.yellow}${this.data.config.slippage}%${colors.reset}`);
        console.log();
        
        // Verificar balances antes
        console.log(`${colors.bright}💰 Balances Antes de Vender:${colors.reset}`);
        for (const wallet of this.data.wallets) {
            const balance = await this.getWalletBalance(wallet.publicKey);
            const balanceUSD = balance * this.solPrice;
            console.log(`  • ${colors.blue}${wallet.name}${colors.reset}: ${colors.green}${this.formatSOL(balance)}${colors.reset} ($${balanceUSD.toFixed(2)})`);
        }
        console.log();
        
        console.log(`${colors.red}${colors.bright}⚠️  VENDIENDO EN 3 SEGUNDOS - TRANSACCIONES REALES ⚠️${colors.reset}`);
        await this.sleep(3);
        
        console.log();
        console.log(`${colors.bright}${colors.cyan}════════════════════════════════════════════════════════════════${colors.reset}`);
        console.log(`${colors.bright}${colors.yellow}EJECUTANDO VENTAS SIMULTÁNEAS...${colors.reset}`);
        console.log(`${colors.cyan}════════════════════════════════════════════════════════════════${colors.reset}`);
        console.log();
        
        // Crear array de promesas para ejecutar todas las ventas AL MISMO TIEMPO
        const sellPromises = this.data.wallets.map((wallet, index) => 
            this.sellFromWallet(wallet, index + 1)
        );
        
        // Ejecutar TODAS las ventas simultáneamente
        const results = await Promise.all(sellPromises);
        
        console.log();
        console.log(`${colors.cyan}════════════════════════════════════════════════════════════════${colors.reset}`);
        
        // Esperar un poco para que se confirmen
        console.log();
        console.log(`${colors.yellow}⏳ Esperando confirmaciones...${colors.reset}`);
        await this.sleep(5);
        
        // Resumen Final
        console.log();
        console.log(`${colors.bright}${colors.cyan}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}║                  VENTA SIMULTÁNEA COMPLETADA                   ║${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        console.log();
        
        const successCount = results.filter(r => r.success).length;
        
        console.log(`${colors.bright}📊 Resultados:${colors.reset}`);
        console.log(`  • Ventas exitosas: ${successCount === 3 ? colors.green : colors.red}${successCount}/3${colors.reset}`);
        console.log();
        
        console.log(`${colors.bright}📋 Detalle por Wallet:${colors.reset}`);
        for (const result of results) {
            if (result.success) {
                console.log(`  ${colors.green}✓${colors.reset} ${colors.blue}${result.wallet}${colors.reset}`);
                console.log(`    └─ Signature: ${colors.cyan}${result.signature}${colors.reset}`);
            } else {
                console.log(`  ${colors.red}✗${colors.reset} ${colors.blue}${result.wallet}${colors.reset}`);
                console.log(`    └─ Error: ${colors.red}${result.error}${colors.reset}`);
            }
        }
        console.log();
        
        // Balances finales
        console.log(`${colors.bright}💼 Balances Después de Vender:${colors.reset}`);
        for (const wallet of this.data.wallets) {
            const balance = await this.getWalletBalance(wallet.publicKey);
            const balanceUSD = balance * this.solPrice;
            console.log(`  • ${colors.blue}${wallet.name}${colors.reset}: ${colors.green}${this.formatSOL(balance)}${colors.reset} ($${balanceUSD.toFixed(2)})`);
        }
        console.log();
        
        console.log(`${colors.bright}🔗 Transacciones en Solscan:${colors.reset}`);
        results.forEach((result, i) => {
            if (result.success) {
                console.log(`  ${i + 1}. ${colors.blue}https://solscan.io/tx/${result.signature}${colors.reset}`);
            }
        });
        console.log();
        
        if (successCount === 3) {
            console.log(`${colors.green}${colors.bright}✓ TODAS LAS VENTAS COMPLETADAS EXITOSAMENTE${colors.reset}`);
        } else if (successCount > 0) {
            console.log(`${colors.yellow}⚠ VENTAS PARCIALES - ${successCount}/3 exitosas${colors.reset}`);
        } else {
            console.log(`${colors.red}✗ TODAS LAS VENTAS FALLARON${colors.reset}`);
        }
        console.log();
    }
}

// Iniciar venta simultánea
const args = process.argv.slice(2);

if (args.length === 0) {
    console.log(`${colors.red}❌ Error: Debes proporcionar el token mint${colors.reset}`);
    console.log(`\n${colors.cyan}Uso:${colors.reset}`);
    console.log(`  node venta-simultanea.js <TOKEN_MINT>`);
    console.log(`\n${colors.cyan}Ejemplo:${colors.reset}`);
    console.log(`  node venta-simultanea.js HusumSkat3cL5bSZWWu1fTMQakarBcT5rFtHzH5Lpump`);
    process.exit(1);
}

const tokenMint = args[0];

try {
    const seller = new VentaSimultanea(tokenMint);
    seller.runSimultaneousSell().catch(error => {
        console.error(`${colors.red}Error fatal: ${error.message}${colors.reset}`);
        process.exit(1);
    });
} catch (error) {
    console.error(`${colors.red}Error al inicializar: ${error.message}${colors.reset}`);
    process.exit(1);
}
