const fs = require('fs');
const path = require('path');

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

class VolumeGenerator {
    constructor() {
        this.walletsFile = path.join(__dirname, 'wallets-volumen-escalonado.json');
        this.data = this.loadWallets();
        this.cycleCount = 0;
        this.isRunning = false;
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

    getRandomAmount() {
        const min = this.data.config.minPurchaseAmount;
        const max = this.data.config.maxPurchaseAmount;
        return Math.random() * (max - min) + min;
    }

    getRandomDelay() {
        const min = this.data.config.minDelaySeconds;
        const max = this.data.config.maxDelaySeconds;
        return Math.floor(Math.random() * (max - min + 1) + min);
    }

    sleep(seconds) {
        return new Promise(resolve => setTimeout(resolve, seconds * 1000));
    }

    formatCurrency(amount) {
        return `$${amount.toFixed(2)}`;
    }

    printHeader() {
        console.clear();
        console.log(`${colors.bright}${colors.cyan}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}║          GENERADOR DE VOLUMEN ESCALONADO - 3 WALLETS          ║${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        console.log();
    }

    printWalletStatus() {
        console.log(`${colors.bright}${colors.yellow}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
        console.log(`${colors.bright}ESTADO DE LAS WALLETS${colors.reset}`);
        console.log(`${colors.yellow}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
        
        this.data.wallets.forEach((wallet, index) => {
            const percentage = ((wallet.currentBalance / wallet.initialBalance) * 100).toFixed(1);
            const spent = wallet.initialBalance - wallet.currentBalance;
            
            console.log();
            console.log(`${colors.bright}${colors.blue}[${wallet.name}]${colors.reset}`);
            console.log(`  💰 Balance Inicial:  ${colors.green}${this.formatCurrency(wallet.initialBalance)}${colors.reset}`);
            console.log(`  💵 Balance Actual:   ${colors.cyan}${this.formatCurrency(wallet.currentBalance)}${colors.reset} (${percentage}%)`);
            console.log(`  📊 Total Gastado:    ${colors.magenta}${this.formatCurrency(spent)}${colors.reset}`);
            console.log(`  🛒 Total Compras:    ${colors.yellow}${wallet.totalPurchases}${colors.reset}`);
            
            // Barra de progreso
            const barLength = 30;
            const filled = Math.floor((wallet.currentBalance / wallet.initialBalance) * barLength);
            const bar = '█'.repeat(filled) + '░'.repeat(barLength - filled);
            console.log(`  ▓ ${colors.green}${bar}${colors.reset}`);
        });
        
        console.log();
        console.log(`${colors.yellow}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
    }

    async executePurchase(wallet, amount, delaySeconds) {
        const timestamp = new Date().toLocaleTimeString('es-ES');
        
        console.log();
        console.log(`${colors.bright}${colors.cyan}⏳ Esperando ${delaySeconds} segundos...${colors.reset}`);
        await this.sleep(delaySeconds);
        
        // Simular compra
        if (wallet.currentBalance >= amount) {
            wallet.currentBalance -= amount;
            wallet.totalSpent += amount;
            wallet.totalPurchases += 1;
            
            console.log(`${colors.green}✓${colors.reset} ${colors.bright}[${timestamp}]${colors.reset} ${colors.blue}${wallet.name}${colors.reset} → Compra de ${colors.green}${this.formatCurrency(amount)}${colors.reset}`);
            console.log(`  └─ Balance restante: ${colors.cyan}${this.formatCurrency(wallet.currentBalance)}${colors.reset}`);
            
            return true;
        } else {
            console.log(`${colors.red}✗${colors.reset} ${colors.bright}[${timestamp}]${colors.reset} ${colors.red}${wallet.name}${colors.reset} → Fondos insuficientes`);
            return false;
        }
    }

    async runCycle() {
        this.cycleCount++;
        
        console.log();
        console.log(`${colors.bright}${colors.magenta}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.magenta}║                    CICLO #${this.cycleCount.toString().padStart(3, '0')} INICIADO                       ║${colors.reset}`);
        console.log(`${colors.bright}${colors.magenta}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        
        let allSuccess = true;
        
        // Ejecutar compras una por una
        for (let i = 0; i < this.data.wallets.length; i++) {
            const wallet = this.data.wallets[i];
            const amount = this.getRandomAmount();
            const delay = this.getRandomDelay();
            
            const success = await this.executePurchase(wallet, amount, delay);
            if (!success) {
                allSuccess = false;
            }
        }
        
        // Guardar estado actualizado
        this.saveWallets();
        
        // Mostrar resumen del ciclo
        console.log();
        console.log(`${colors.bright}${colors.magenta}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.magenta}║                  CICLO #${this.cycleCount.toString().padStart(3, '0')} COMPLETADO                     ║${colors.reset}`);
        console.log(`${colors.bright}${colors.magenta}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        
        this.printWalletStatus();
        
        return allSuccess;
    }

    async start(maxCycles = null) {
        this.isRunning = true;
        this.printHeader();
        
        console.log(`${colors.bright}📋 Configuración:${colors.reset}`);
        console.log(`  • Wallets: ${colors.cyan}${this.data.wallets.length}${colors.reset}`);
        console.log(`  • Rango de compra: ${colors.green}$${this.data.config.minPurchaseAmount} - $${this.data.config.maxPurchaseAmount}${colors.reset}`);
        console.log(`  • Intervalo: ${colors.yellow}${this.data.config.minDelaySeconds}-${this.data.config.maxDelaySeconds} segundos${colors.reset}`);
        console.log(`  • Objetivo: ${colors.magenta}~${this.data.config.targetPurchasesPerMinute} compras/minuto${colors.reset}`);
        
        if (maxCycles) {
            console.log(`  • Ciclos máximos: ${colors.cyan}${maxCycles}${colors.reset}`);
        } else {
            console.log(`  • Modo: ${colors.cyan}Continuo (Ctrl+C para detener)${colors.reset}`);
        }
        
        this.printWalletStatus();
        
        console.log();
        console.log(`${colors.green}${colors.bright}▶ Iniciando operaciones...${colors.reset}`);
        console.log();
        
        await this.sleep(3); // Pausa inicial de 3 segundos
        
        while (this.isRunning) {
            const canContinue = await this.runCycle();
            
            // Verificar si alguna wallet se quedó sin fondos
            const walletsEmpty = this.data.wallets.filter(w => w.currentBalance < this.data.config.minPurchaseAmount);
            if (walletsEmpty.length === this.data.wallets.length) {
                console.log();
                console.log(`${colors.red}${colors.bright}⚠ TODAS LAS WALLETS SIN FONDOS SUFICIENTES${colors.reset}`);
                console.log(`${colors.yellow}Finalizando operaciones...${colors.reset}`);
                break;
            }
            
            if (maxCycles && this.cycleCount >= maxCycles) {
                console.log();
                console.log(`${colors.green}${colors.bright}✓ Ciclos completados: ${this.cycleCount}/${maxCycles}${colors.reset}`);
                break;
            }
            
            // Pequeña pausa entre ciclos
            await this.sleep(2);
        }
        
        this.printFinalSummary();
    }

    printFinalSummary() {
        console.log();
        console.log(`${colors.bright}${colors.cyan}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}║                      RESUMEN FINAL                             ║${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        console.log();
        
        let totalSpent = 0;
        let totalPurchases = 0;
        
        this.data.wallets.forEach(wallet => {
            totalSpent += wallet.totalSpent;
            totalPurchases += wallet.totalPurchases;
        });
        
        const avgPurchase = totalPurchases > 0 ? totalSpent / totalPurchases : 0;
        
        console.log(`${colors.bright}📊 Estadísticas Globales:${colors.reset}`);
        console.log(`  • Total de ciclos: ${colors.cyan}${this.cycleCount}${colors.reset}`);
        console.log(`  • Total de compras: ${colors.green}${totalPurchases}${colors.reset}`);
        console.log(`  • Total gastado: ${colors.magenta}${this.formatCurrency(totalSpent)}${colors.reset}`);
        console.log(`  • Compra promedio: ${colors.yellow}${this.formatCurrency(avgPurchase)}${colors.reset}`);
        console.log();
        
        console.log(`${colors.bright}💼 Estado Final por Wallet:${colors.reset}`);
        this.data.wallets.forEach(wallet => {
            console.log(`  ${colors.blue}${wallet.name}${colors.reset}: ${colors.cyan}${this.formatCurrency(wallet.currentBalance)}${colors.reset} (${wallet.totalPurchases} compras)`);
        });
        
        console.log();
        console.log(`${colors.green}${colors.bright}✓ Sesión finalizada correctamente${colors.reset}`);
        console.log();
    }

    stop() {
        this.isRunning = false;
    }
}

// Manejo de señales para detener gracefully
process.on('SIGINT', () => {
    console.log(`\n${colors.yellow}⚠ Deteniendo operaciones...${colors.reset}`);
    if (generator) {
        generator.stop();
    }
});

// Iniciar generador
const generator = new VolumeGenerator();

// Obtener argumentos de línea de comando
const args = process.argv.slice(2);
const maxCycles = args[0] ? parseInt(args[0]) : null;

if (maxCycles) {
    console.log(`${colors.cyan}Ejecutando ${maxCycles} ciclos...${colors.reset}\n`);
    generator.start(maxCycles);
} else {
    console.log(`${colors.cyan}Ejecutando en modo continuo...${colors.reset}\n`);
    generator.start();
}
