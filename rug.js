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
    red: '\x1b[31m',
    white: '\x1b[37m'
};

class EmergencyRug {
    constructor(tokenMint) {
        this.walletsFile = path.join(__dirname, 'wallets-rug.json');
        this.data = this.loadWallets();
        
        if (!tokenMint) {
            throw new Error('⚠️ DEBES PROPORCIONAR EL TOKEN MINT');
        }
        
        this.tokenMint = tokenMint;
        this.connection = new Connection(this.data.config.rpcEndpoint, 'confirmed');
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

    async getWalletBalance(publicKey) {
        try {
            const balance = await this.connection.getBalance(publicKey);
            return balance / LAMPORTS_PER_SOL;
        } catch (error) {
            return 0;
        }
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    formatSOL(amount) {
        return `${parseFloat(amount).toFixed(6)} SOL`;
    }

    printHeader() {
        console.clear();
        console.log(`${colors.bright}${colors.red}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.red}║                    🚨 SALIDA DE EMERGENCIA 🚨                  ║${colors.reset}`);
        console.log(`${colors.bright}${colors.red}║                   VENTA SIMULTÁNEA INSTANTÁNEA                 ║${colors.reset}`);
        console.log(`${colors.bright}${colors.red}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        console.log();
    }

    async sellFromWallet(wallet) {
        const timestamp = new Date().toLocaleTimeString('es-ES', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3 });
        
        try {
            const result = await sellToken(
                wallet,
                this.tokenMint,
                "100%",
                this.connection,
                {
                    slippage: this.data.config.slippage,
                    priorityFee: this.data.config.priorityFee,
                    pool: 'pump',
                    skipPreflight: true,
                    maxRetries: 2
                }
            );
            
            if (result.success) {
                return { 
                    success: true, 
                    signature: result.signature, 
                    wallet: wallet.name,
                    publicKey: wallet.publicKey,
                    timestamp: timestamp
                };
            } else {
                throw new Error('Venta falló');
            }
            
        } catch (error) {
            return { 
                success: false, 
                error: error.message,
                wallet: wallet.name,
                publicKey: wallet.publicKey,
                timestamp: timestamp
            };
        }
    }

    async executeRug() {
        this.printHeader();
        
        console.log(`${colors.bright}${colors.yellow}⚠️  MODO EMERGENCIA ACTIVADO${colors.reset}`);
        console.log();
        console.log(`${colors.bright}Token:${colors.reset} ${colors.cyan}${this.tokenMint}${colors.reset}`);
        console.log(`${colors.bright}Wallets:${colors.reset} ${colors.cyan}${this.data.wallets.length}${colors.reset}`);
        console.log(`${colors.bright}Cantidad:${colors.reset} ${colors.red}100% de TODOS los tokens${colors.reset}`);
        console.log(`${colors.bright}Modo:${colors.reset} ${colors.red}VENTA INSTANTÁNEA SIMULTÁNEA${colors.reset}`);
        console.log(`${colors.bright}Slippage:${colors.reset} ${colors.yellow}${this.data.config.slippage}%${colors.reset} (alto para ejecución rápida)`);
        console.log(`${colors.bright}Priority Fee:${colors.reset} ${colors.yellow}${this.formatSOL(this.data.config.priorityFee)}${colors.reset} (alto para prioridad)`);
        console.log();
        
        // Mostrar wallets
        console.log(`${colors.bright}${colors.cyan}Wallets que venderán:${colors.reset}`);
        for (let i = 0; i < this.data.wallets.length; i++) {
            const wallet = this.data.wallets[i];
            console.log(`  ${i + 1}. ${colors.blue}${wallet.publicKey}${colors.reset}`);
        }
        console.log();
        
        // Countdown
        console.log(`${colors.red}${colors.bright}🚨 VENDIENDO EN:${colors.reset}`);
        for (let i = 3; i > 0; i--) {
            console.log(`${colors.bright}${colors.red}   ${i}...${colors.reset}`);
            await this.sleep(1000);
        }
        console.log();
        
        const startTime = Date.now();
        console.log(`${colors.bright}${colors.red}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.red}║                  🔥 EJECUTANDO VENTA 🔥                        ║${colors.reset}`);
        console.log(`${colors.bright}${colors.red}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        console.log();
        
        // Ejecutar TODAS las ventas AL MISMO TIEMPO
        console.log(`${colors.yellow}⚡ Enviando ${this.data.wallets.length} transacciones simultáneas...${colors.reset}`);
        const sellPromises = this.data.wallets.map(wallet => this.sellFromWallet(wallet));
        const results = await Promise.all(sellPromises);
        
        const endTime = Date.now();
        const executionTime = ((endTime - startTime) / 1000).toFixed(2);
        
        console.log();
        console.log(`${colors.green}✓ Transacciones enviadas en ${executionTime}s${colors.reset}`);
        console.log();
        console.log(`${colors.yellow}⏳ Esperando confirmaciones...${colors.reset}`);
        await this.sleep(3000);
        
        // Resultados
        console.log();
        console.log(`${colors.bright}${colors.cyan}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}║                    RESULTADOS DE LA VENTA                      ║${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        console.log();
        
        const successCount = results.filter(r => r.success).length;
        
        console.log(`${colors.bright}Estado:${colors.reset} ${successCount === results.length ? colors.green + '✓ TODAS EXITOSAS' : colors.yellow + '⚠ PARCIAL'}${colors.reset}`);
        console.log(`${colors.bright}Exitosas:${colors.reset} ${colors.green}${successCount}/${results.length}${colors.reset}`);
        console.log(`${colors.bright}Tiempo total:${colors.reset} ${colors.cyan}${executionTime}s${colors.reset}`);
        console.log();
        
        console.log(`${colors.bright}${colors.yellow}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
        console.log(`${colors.bright}DETALLE POR WALLET:${colors.reset}`);
        console.log(`${colors.yellow}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
        console.log();
        
        for (let i = 0; i < results.length; i++) {
            const result = results[i];
            console.log(`${colors.bright}[${i + 1}] ${result.wallet}${colors.reset}`);
            console.log(`    Public Key: ${colors.cyan}${result.publicKey}${colors.reset}`);
            console.log(`    Timestamp: ${colors.white}${result.timestamp}${colors.reset}`);
            
            if (result.success) {
                console.log(`    Status: ${colors.green}✓ VENTA EXITOSA${colors.reset}`);
                console.log(`    Signature: ${colors.bright}${result.signature}${colors.reset}`);
                console.log(`    Solscan: ${colors.blue}https://solscan.io/tx/${result.signature}${colors.reset}`);
            } else {
                console.log(`    Status: ${colors.red}✗ ERROR${colors.reset}`);
                console.log(`    Error: ${colors.red}${result.error}${colors.reset}`);
            }
            console.log();
        }
        
        console.log(`${colors.yellow}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
        console.log();
        
        // Balances finales
        console.log(`${colors.bright}💰 BALANCES FINALES (SOL):${colors.reset}`);
        for (const wallet of this.data.wallets) {
            const balance = await this.getWalletBalance(wallet.publicKey);
            console.log(`  • ${colors.blue}${wallet.name}${colors.reset}: ${colors.green}${this.formatSOL(balance)}${colors.reset}`);
        }
        console.log();
        
        // Links de Solscan
        const successfulTxs = results.filter(r => r.success);
        if (successfulTxs.length > 0) {
            console.log(`${colors.bright}🔗 TODAS LAS TRANSACCIONES:${colors.reset}`);
            successfulTxs.forEach((tx, i) => {
                console.log(`  ${i + 1}. ${colors.blue}https://solscan.io/tx/${tx.signature}${colors.reset}`);
            });
            console.log();
        }
        
        // Mensaje final
        if (successCount === results.length) {
            console.log(`${colors.green}${colors.bright}✓✓✓ SALIDA DE EMERGENCIA COMPLETADA EXITOSAMENTE ✓✓✓${colors.reset}`);
            console.log(`${colors.green}Todas las posiciones han sido liquidadas${colors.reset}`);
        } else if (successCount > 0) {
            console.log(`${colors.yellow}⚠ SALIDA PARCIAL - ${successCount}/${results.length} wallets vendieron${colors.reset}`);
            console.log(`${colors.yellow}Verifica las wallets con error manualmente${colors.reset}`);
        } else {
            console.log(`${colors.red}✗ SALIDA FALLIDA - Ninguna wallet pudo vender${colors.reset}`);
            console.log(`${colors.red}Verifica el token y las conexiones${colors.reset}`);
        }
        console.log();
    }
}

// Verificar argumentos
const args = process.argv.slice(2);

if (args.length === 0) {
    console.log(`${colors.red}${colors.bright}❌ ERROR: Falta el token mint${colors.reset}`);
    console.log();
    console.log(`${colors.cyan}Uso:${colors.reset}`);
    console.log(`  node rug.js <TOKEN_MINT>`);
    console.log();
    console.log(`${colors.cyan}Ejemplo:${colors.reset}`);
    console.log(`  node rug.js HusumSkat3cL5bSZWWu1fTMQakarBcT5rFtHzH5Lpump`);
    console.log();
    console.log(`${colors.yellow}⚠️  Este script vende el 100% de todos los tokens inmediatamente${colors.reset}`);
    console.log(`${colors.yellow}⚠️  Use solo en caso de emergencia${colors.reset}`);
    console.log();
    process.exit(1);
}

const tokenMint = args[0];

console.log(`${colors.red}${colors.bright}⚠️  ADVERTENCIA: SALIDA DE EMERGENCIA${colors.reset}`);
console.log(`${colors.yellow}Este script venderá TODOS los tokens de las 3 wallets${colors.reset}`);
console.log(`${colors.yellow}Las transacciones son IRREVERSIBLES${colors.reset}`);
console.log();

// Ejecutar
try {
    const rug = new EmergencyRug(tokenMint);
    rug.executeRug().catch(error => {
        console.error(`${colors.red}Error fatal: ${error.message}${colors.reset}`);
        process.exit(1);
    });
} catch (error) {
    console.error(`${colors.red}Error al inicializar: ${error.message}${colors.reset}`);
    process.exit(1);
}
