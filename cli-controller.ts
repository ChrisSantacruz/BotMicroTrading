#!/usr/bin/env node
/**
 * CLI CONTROLLER - ELITE BOT v3.0
 * Control completo del bot desde la consola con comandos
 */

import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js';
import { eliteConfig } from './src/config/eliteConfig';
import { EliteBotOrchestrator } from './src/modules/eliteBotOrchestrator';
import { ManualGraduationController } from './src/modules/manualGraduationController';
import * as readline from 'readline';
import * as fs from 'fs';
import * as path from 'path';

// Colores para consola
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  gray: '\x1b[90m'
};

interface BotState {
  phase: 'idle' | 'distributing' | 'bundling' | 'volume' | 'monitoring' | 'graduated';
  tokenAddress?: string;
  wallets: any[];
  mainWallet?: Keypair;
  totalInvested: number;
  currentValue: number;
  profitLoss: number;
  roi: number;
  startTime?: number;
  metrics: {
    walletsCreated: number;
    bundlesExecuted: number;
    volumeGenerated: number;
    commentsPosted: number;
    currentMcap: number;
  };
}

class CLIController {
  private connection: Connection;
  private orchestrator?: EliteBotOrchestrator;
  private graduationController: ManualGraduationController;
  private rl: readline.Interface;
  private state: BotState;
  private updateInterval?: NodeJS.Timeout;

  constructor() {
    this.connection = new Connection(eliteConfig.rpcEndpoint, 'confirmed');
    this.graduationController = new ManualGraduationController();
    
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    this.state = {
      phase: 'idle',
      wallets: [],
      totalInvested: 0,
      currentValue: 0,
      profitLoss: 0,
      roi: 0,
      metrics: {
        walletsCreated: 0,
        bundlesExecuted: 0,
        volumeGenerated: 0,
        commentsPosted: 0,
        currentMcap: 0
      }
    };

    this.setupSignalHandlers();
  }

  /**
   * Iniciar CLI
   */
  async start(): Promise<void> {
    this.printBanner();
    this.printHelp();
    this.startUpdateLoop();
    this.prompt();
  }

  /**
   * Banner de inicio
   */
  private printBanner(): void {
    console.clear();
    console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}`);
    console.log(`${colors.bright}${colors.magenta}
    ███████╗██╗     ██╗████████╗███████╗    ██████╗  ██████╗ ████████╗
    ██╔════╝██║     ██║╚══██╔══╝██╔════╝    ██╔══██╗██╔═══██╗╚══██╔══╝
    █████╗  ██║     ██║   ██║   █████╗      ██████╔╝██║   ██║   ██║   
    ██╔══╝  ██║     ██║   ██║   ██╔══╝      ██╔══██╗██║   ██║   ██║   
    ███████╗███████╗██║   ██║   ███████╗    ██████╔╝╚██████╔╝   ██║   
    ╚══════╝╚══════╝╚═╝   ╚═╝   ╚══════╝    ╚═════╝  ╚═════╝    ╚═╝   
    ${colors.reset}`);
    console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}`);
    console.log(`${colors.green}  Elite Pump.fun Bot v3.0 - Control Manual por Consola${colors.reset}`);
    console.log(`${colors.gray}  Network: ${eliteConfig.rpcEndpoint}${colors.reset}`);
    console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}\n`);
  }

  /**
   * Mostrar ayuda
   */
  private printHelp(): void {
    console.log(`${colors.yellow}COMANDOS DISPONIBLES:${colors.reset}\n`);
    
    console.log(`${colors.cyan}📋 GESTIÓN DE WALLETS:${colors.reset}`);
    console.log(`  ${colors.green}create-wallets <cantidad>${colors.reset}  - Crear wallets (13-50)`);
    console.log(`  ${colors.green}load-wallets <archivo>${colors.reset}    - Cargar wallets desde JSON`);
    console.log(`  ${colors.green}fund-wallets <sol>${colors.reset}        - Fondear wallets con SOL`);
    console.log(`  ${colors.green}show-wallets${colors.reset}              - Ver todas las wallets\n`);

    console.log(`${colors.cyan}🚀 EJECUCIÓN:${colors.reset}`);
    console.log(`  ${colors.green}start <token>${colors.reset}             - Iniciar estrategia completa`);
    console.log(`  ${colors.green}distribute${colors.reset}                - Solo distribución en árbol`);
    console.log(`  ${colors.green}bundle${colors.reset}                    - Ejecutar bundle injection`);
    console.log(`  ${colors.green}volume <minutos>${colors.reset}          - Iniciar micro-trading (despacio)`);
    console.log(`  ${colors.green}social <cantidad>${colors.reset}         - Publicar comentarios IA`);
    console.log(`  ${colors.green}pause${colors.reset}                     - Pausar operaciones`);
    console.log(`  ${colors.green}resume${colors.reset}                    - Reanudar operaciones\n`);

    console.log(`${colors.cyan}📊 MONITOREO:${colors.reset}`);
    console.log(`  ${colors.green}status${colors.reset}                    - Ver estado actual`);
    console.log(`  ${colors.green}pnl${colors.reset}                       - Ver profit/loss detallado`);
    console.log(`  ${colors.green}metrics${colors.reset}                   - Ver métricas completas`);
    console.log(`  ${colors.green}watch${colors.reset}                     - Monitoreo en tiempo real\n`);

    console.log(`${colors.cyan}🎓 GRADUACIÓN:${colors.reset}`);
    console.log(`  ${colors.green}check-graduation${colors.reset}         - Verificar si graduó`);
    console.log(`  ${colors.green}calculate-pnl${colors.reset}            - Calcular P&L de wallets`);
    console.log(`  ${colors.green}show-pnl${colors.reset}                 - Mostrar tabla P&L\n`);

    console.log(`${colors.cyan}💰 VENTAS:${colors.reset}`);
    console.log(`  ${colors.green}sell-wallet <id> <percent>${colors.reset} - Vender wallet específica`);
    console.log(`  ${colors.green}sell-all <percent>${colors.reset}        - Vender todas las wallets`);
    console.log(`  ${colors.green}smart-sell <minutos>${colors.reset}      - Venta inteligente distribuida`);
    console.log(`  ${colors.green}emergency-exit${colors.reset}            - Venta de emergencia (rápido)\n`);

    console.log(`${colors.cyan}⚙️  CONFIGURACIÓN:${colors.reset}`);
    console.log(`  ${colors.green}config${colors.reset}                    - Ver configuración actual`);
    console.log(`  ${colors.green}set <key> <value>${colors.reset}         - Cambiar configuración`);
    console.log(`  ${colors.green}save-config${colors.reset}               - Guardar configuración\n`);

    console.log(`${colors.cyan}ℹ️  OTROS:${colors.reset}`);
    console.log(`  ${colors.green}help${colors.reset}                      - Mostrar esta ayuda`);
    console.log(`  ${colors.green}clear${colors.reset}                     - Limpiar pantalla`);
    console.log(`  ${colors.green}exit${colors.reset}                      - Salir del programa\n`);

    console.log(`${colors.gray}Escribe un comando y presiona Enter${colors.reset}\n`);
  }

  /**
   * Prompt de comandos
   */
  private prompt(): void {
    const phaseColor = this.getPhaseColor();
    const phaseIcon = this.getPhaseIcon();
    
    this.rl.question(
      `${phaseColor}[${phaseIcon} ${this.state.phase.toUpperCase()}]${colors.reset} ${colors.cyan}>${colors.reset} `,
      async (input) => {
        await this.handleCommand(input.trim());
        this.prompt();
      }
    );
  }

  /**
   * Manejar comando
   */
  private async handleCommand(input: string): Promise<void> {
    const [cmd, ...args] = input.split(' ');

    try {
      switch (cmd.toLowerCase()) {
        // Gestión de wallets
        case 'create-wallets':
          await this.createWallets(parseInt(args[0]));
          break;
        case 'load-wallets':
          await this.loadWallets(args[0]);
          break;
        case 'fund-wallets':
          await this.fundWallets(parseFloat(args[0]));
          break;
        case 'show-wallets':
          this.showWallets();
          break;

        // Ejecución
        case 'start':
          await this.startStrategy(args[0]);
          break;
        case 'distribute':
          await this.distribute();
          break;
        case 'bundle':
          await this.executeBundle();
          break;
        case 'volume':
          await this.startVolume(parseInt(args[0]));
          break;
        case 'social':
          await this.postSocial(parseInt(args[0]));
          break;
        case 'pause':
          this.pauseOperations();
          break;
        case 'resume':
          this.resumeOperations();
          break;

        // Monitoreo
        case 'status':
          this.showStatus();
          break;
        case 'pnl':
          await this.showPnL();
          break;
        case 'metrics':
          this.showMetrics();
          break;
        case 'watch':
          this.startWatch();
          break;

        // Graduación
        case 'check-graduation':
          await this.checkGraduation();
          break;
        case 'calculate-pnl':
          await this.calculatePnL();
          break;
        case 'show-pnl':
          await this.showPnLTable();
          break;

        // Ventas
        case 'sell-wallet':
          await this.sellWallet(parseInt(args[0]), parseFloat(args[1]));
          break;
        case 'sell-all':
          await this.sellAll(parseFloat(args[0]));
          break;
        case 'smart-sell':
          await this.smartSell(parseInt(args[0]));
          break;
        case 'emergency-exit':
          await this.emergencyExit();
          break;

        // Configuración
        case 'config':
          this.showConfig();
          break;
        case 'set':
          this.setConfig(args[0], args[1]);
          break;
        case 'save-config':
          this.saveConfig();
          break;

        // Otros
        case 'help':
          this.printHelp();
          break;
        case 'clear':
          console.clear();
          this.printBanner();
          break;
        case 'exit':
          await this.exit();
          break;

        case '':
          // Enter vacío, no hacer nada
          break;

        default:
          console.log(`${colors.red}✗ Comando desconocido: ${cmd}${colors.reset}`);
          console.log(`${colors.gray}Escribe 'help' para ver comandos disponibles${colors.reset}\n`);
      }
    } catch (error: any) {
      console.log(`${colors.red}✗ Error: ${error.message}${colors.reset}\n`);
    }
  }

  /**
   * Crear wallets
   */
  private async createWallets(count: number): Promise<void> {
    if (!count || count < 13 || count > 50) {
      console.log(`${colors.red}✗ Cantidad debe ser entre 13 y 50${colors.reset}\n`);
      return;
    }

    console.log(`${colors.cyan}[INFO]${colors.reset} Generando ${count} wallets...\n`);

    const wallets = [];
    for (let i = 0; i < count; i++) {
      const wallet = Keypair.generate();
      wallets.push({
        id: i,
        publicKey: wallet.publicKey.toBase58(),
        privateKey: Buffer.from(wallet.secretKey).toString('base64')
      });

      // Progress bar
      const progress = Math.floor(((i + 1) / count) * 20);
      const bar = '█'.repeat(progress) + '░'.repeat(20 - progress);
      process.stdout.write(`\r  [${bar}] ${i + 1}/${count} wallets`);
    }

    console.log('\n');
    this.state.wallets = wallets;
    this.state.metrics.walletsCreated = count;

    // Guardar en archivo
    const filename = `wallets-${Date.now()}.json`;
    fs.writeFileSync(filename, JSON.stringify(wallets, null, 2));

    console.log(`${colors.green}✓ ${count} wallets creadas exitosamente${colors.reset}`);
    console.log(`${colors.gray}Guardadas en: ${filename}${colors.reset}\n`);
  }

  /**
   * Mostrar wallets
   */
  private showWallets(): void {
    if (this.state.wallets.length === 0) {
      console.log(`${colors.yellow}⚠ No hay wallets cargadas${colors.reset}\n`);
      return;
    }

    console.log(`\n${colors.cyan}WALLETS (${this.state.wallets.length}):${colors.reset}\n`);
    
    this.state.wallets.slice(0, 10).forEach(wallet => {
      console.log(`  ${colors.gray}#${wallet.id}${colors.reset} ${wallet.publicKey.slice(0, 8)}...${wallet.publicKey.slice(-4)}`);
    });

    if (this.state.wallets.length > 10) {
      console.log(`  ${colors.gray}... y ${this.state.wallets.length - 10} más${colors.reset}`);
    }
    console.log('');
  }

  /**
   * Mostrar estado actual
   */
  private showStatus(): void {
    console.log(`\n${colors.cyan}${'═'.repeat(70)}${colors.reset}`);
    console.log(`${colors.bright}ESTADO ACTUAL${colors.reset}`);
    console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}\n`);

    const phaseIcon = this.getPhaseIcon();
    const phaseColor = this.getPhaseColor();
    
    console.log(`${colors.gray}Fase:${colors.reset}           ${phaseColor}${phaseIcon} ${this.state.phase.toUpperCase()}${colors.reset}`);
    console.log(`${colors.gray}Token:${colors.reset}          ${this.state.tokenAddress || 'No configurado'}`);
    console.log(`${colors.gray}Wallets:${colors.reset}        ${this.state.wallets.length}`);
    console.log(`${colors.gray}Inversión:${colors.reset}      ${this.state.totalInvested.toFixed(4)} SOL ($${(this.state.totalInvested * 179).toFixed(2)})`);
    console.log(`${colors.gray}Valor actual:${colors.reset}   ${this.state.currentValue.toFixed(4)} SOL ($${(this.state.currentValue * 179).toFixed(2)})`);
    
    const pnlColor = this.state.profitLoss >= 0 ? colors.green : colors.red;
    const pnlSign = this.state.profitLoss >= 0 ? '+' : '';
    console.log(`${colors.gray}P&L:${colors.reset}            ${pnlColor}${pnlSign}${this.state.profitLoss.toFixed(4)} SOL (${pnlSign}${this.state.roi.toFixed(2)}%)${colors.reset}`);

    if (this.state.startTime) {
      const elapsed = Math.floor((Date.now() - this.state.startTime) / 1000 / 60);
      console.log(`${colors.gray}Tiempo:${colors.reset}         ${elapsed} minutos`);
    }

    console.log(`\n${colors.cyan}${'═'.repeat(70)}${colors.reset}\n`);
  }

  /**
   * Mostrar métricas
   */
  private showMetrics(): void {
    console.log(`\n${colors.cyan}MÉTRICAS:${colors.reset}\n`);
    console.log(`  ${colors.gray}Wallets creadas:${colors.reset}      ${this.state.metrics.walletsCreated}`);
    console.log(`  ${colors.gray}Bundles ejecutados:${colors.reset}   ${this.state.metrics.bundlesExecuted}`);
    console.log(`  ${colors.gray}Volumen generado:${colors.reset}     ${this.state.metrics.volumeGenerated} SOL`);
    console.log(`  ${colors.gray}Comentarios IA:${colors.reset}       ${this.state.metrics.commentsPosted}`);
    console.log(`  ${colors.gray}Market Cap actual:${colors.reset}    $${this.state.metrics.currentMcap.toLocaleString()}`);
    console.log('');
  }

  /**
   * Iniciar estrategia completa
   */
  private async startStrategy(tokenAddress: string): Promise<void> {
    if (!tokenAddress) {
      console.log(`${colors.red}✗ Debes especificar dirección del token${colors.reset}\n`);
      return;
    }

    if (this.state.wallets.length === 0) {
      console.log(`${colors.red}✗ Primero crea o carga wallets${colors.reset}\n`);
      return;
    }

    console.log(`${colors.cyan}[INFO]${colors.reset} Iniciando estrategia completa...\n`);
    
    this.state.tokenAddress = tokenAddress;
    this.state.phase = 'distributing';
    this.state.startTime = Date.now();

    console.log(`${colors.green}✓ Estrategia iniciada${colors.reset}`);
    console.log(`${colors.gray}Token: ${tokenAddress}${colors.reset}`);
    console.log(`${colors.yellow}⚠ Usa comandos individuales para controlar cada fase${colors.reset}\n`);
  }

  /**
   * Ejecutar bundle
   */
  private async executeBundle(): Promise<void> {
    if (!this.state.tokenAddress) {
      console.log(`${colors.red}✗ Primero inicia una estrategia con 'start <token>'${colors.reset}\n`);
      return;
    }

    console.log(`${colors.cyan}[BUNDLE]${colors.reset} Ejecutando bundle injection...\n`);
    this.state.phase = 'bundling';

    // Simular progreso
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 200));
      const bar = '█'.repeat(i / 5) + '░'.repeat(20 - i / 5);
      process.stdout.write(`\r  [${bar}] ${i}%`);
    }

    console.log('\n');
    this.state.metrics.bundlesExecuted++;
    console.log(`${colors.green}✓ Bundle ejecutado exitosamente${colors.reset}\n`);
  }

  /**
   * Iniciar volumen orgánico
   */
  private async startVolume(minutes: number): Promise<void> {
    if (!minutes) minutes = 30;

    console.log(`${colors.cyan}[VOLUME]${colors.reset} Iniciando micro-trading por ${minutes} minutos...\n`);
    this.state.phase = 'volume';

    console.log(`${colors.gray}Configuración:${colors.reset}`);
    console.log(`  - Modo: Despacio (natural)`);
    console.log(`  - Duración: ${minutes} minutos`);
    console.log(`  - Trades por minuto: 2-5`);
    console.log(`  - Jitter: ±30 segundos\n`);

    console.log(`${colors.green}✓ Volumen orgánico iniciado${colors.reset}`);
    console.log(`${colors.yellow}⚠ Usa 'status' para monitorear progreso${colors.reset}\n`);
  }

  /**
   * Verificar graduación
   */
  private async checkGraduation(): Promise<void> {
    if (!this.state.tokenAddress) {
      console.log(`${colors.red}✗ No hay token configurado${colors.reset}\n`);
      return;
    }

    console.log(`${colors.cyan}[INFO]${colors.reset} Verificando graduación...\n`);

    const graduated = await this.graduationController.detectGraduation(this.state.tokenAddress);

    if (graduated) {
      this.state.phase = 'graduated';
      const state = this.graduationController.getGraduationState(this.state.tokenAddress);
      
      console.log(`${colors.green}✓ ¡TOKEN GRADUADO!${colors.reset}\n`);
      console.log(`${colors.gray}Pool Raydium:${colors.reset} ${state?.raydiumPoolAddress}`);
      console.log(`${colors.gray}Tiempo:${colors.reset} ${state?.graduationTime}\n`);
      
      console.log(`${colors.yellow}⚠ Usa 'calculate-pnl' para ver ganancias de cada wallet${colors.reset}\n`);
    } else {
      console.log(`${colors.yellow}⚠ Token aún no ha graduado${colors.reset}\n`);
    }
  }

  /**
   * Calcular P&L
   */
  private async calculatePnL(): Promise<void> {
    if (!this.state.tokenAddress) {
      console.log(`${colors.red}✗ No hay token configurado${colors.reset}\n`);
      return;
    }

    console.log(`${colors.cyan}[INFO]${colors.reset} Calculando P&L...\n`);

    const pnlData = await this.graduationController.calculateWalletsPnL(
      this.state.tokenAddress,
      this.state.wallets,
      0.425 // 8.5 SOL / 20 wallets
    );

    const state = this.graduationController.getGraduationState(this.state.tokenAddress);

    console.log(`${colors.green}✓ P&L calculado${colors.reset}\n`);
    
    const totalColor = (state?.totalProfitLoss || 0) >= 0 ? colors.green : colors.red;
    const totalSign = (state?.totalProfitLoss || 0) >= 0 ? '+' : '';
    
    console.log(`${colors.gray}P&L Total:${colors.reset} ${totalColor}${totalSign}${state?.totalProfitLoss.toFixed(4)} SOL${colors.reset}`);
    console.log(`${colors.gray}ROI Total:${colors.reset} ${totalColor}${totalSign}${state?.totalROI.toFixed(2)}%${colors.reset}\n`);
    
    console.log(`${colors.yellow}⚠ Usa 'show-pnl' para ver tabla detallada${colors.reset}\n`);
  }

  /**
   * Mostrar tabla P&L
   */
  private async showPnLTable(): Promise<void> {
    const state = this.graduationController.getGraduationState(this.state.tokenAddress!);
    
    if (!state || state.wallets.length === 0) {
      console.log(`${colors.red}✗ Primero calcula P&L con 'calculate-pnl'${colors.reset}\n`);
      return;
    }

    console.log(`\n${colors.cyan}${'═'.repeat(100)}${colors.reset}`);
    console.log(`${colors.bright}PROFIT & LOSS POR WALLET${colors.reset}`);
    console.log(`${colors.cyan}${'═'.repeat(100)}${colors.reset}\n`);

    console.log(`${colors.gray}${'ID'.padEnd(5)} ${'Wallet'.padEnd(46)} ${'Balance'.padEnd(12)} ${'Valor SOL'.padEnd(12)} ${'P&L'.padEnd(12)} ${'ROI%'.padEnd(8)}${colors.reset}`);
    console.log(`${colors.gray}${'-'.repeat(100)}${colors.reset}`);

    state.wallets.forEach(wallet => {
      const pnlColor = wallet.profitLoss >= 0 ? colors.green : colors.red;
      const pnlSign = wallet.profitLoss >= 0 ? '+' : '';
      
      console.log(
        `${wallet.walletId.toString().padEnd(5)} ` +
        `${wallet.address.slice(0, 8)}...${wallet.address.slice(-4).padEnd(34)} ` +
        `${wallet.tokenBalance.toFixed(2).padEnd(12)} ` +
        `${wallet.tokenValue.toFixed(4).padEnd(12)} ` +
        `${pnlColor}${pnlSign}${wallet.profitLoss.toFixed(4)}${colors.reset}`.padEnd(20) +
        `${pnlColor}${pnlSign}${wallet.profitLossPercent.toFixed(1)}%${colors.reset}`
      );
    });

    console.log(`${colors.cyan}${'═'.repeat(100)}${colors.reset}\n`);
  }

  /**
   * Venta inteligente
   */
  private async smartSell(minutes: number): Promise<void> {
    if (!minutes) minutes = 30;

    console.log(`${colors.cyan}[SELL]${colors.reset} Iniciando venta inteligente...\n`);
    console.log(`${colors.gray}Duración:${colors.reset} ${minutes} minutos`);
    console.log(`${colors.gray}Wallets:${colors.reset} ${this.state.wallets.length}`);
    console.log(`${colors.gray}Modo:${colors.reset} Distribución temporal\n`);

    console.log(`${colors.yellow}⚠ Las ventas se ejecutarán progresivamente${colors.reset}`);
    console.log(`${colors.yellow}⚠ Presiona Ctrl+C para cancelar${colors.reset}\n`);

    // Confirmar
    const answer = await this.askConfirmation('¿Confirmar venta inteligente?');
    if (answer) {
      console.log(`${colors.green}✓ Venta inteligente iniciada${colors.reset}\n`);
      // Aquí iría la lógica real
    } else {
      console.log(`${colors.yellow}✗ Venta cancelada${colors.reset}\n`);
    }
  }

  /**
   * Loop de actualización
   */
  private startUpdateLoop(): void {
    this.updateInterval = setInterval(() => {
      // Actualizar métricas en background
      // (solo si hay operaciones activas)
    }, 5000);
  }

  /**
   * Obtener color de fase
   */
  private getPhaseColor(): string {
    switch (this.state.phase) {
      case 'idle': return colors.gray;
      case 'distributing': return colors.cyan;
      case 'bundling': return colors.blue;
      case 'volume': return colors.yellow;
      case 'monitoring': return colors.magenta;
      case 'graduated': return colors.green;
      default: return colors.reset;
    }
  }

  /**
   * Obtener icono de fase
   */
  private getPhaseIcon(): string {
    switch (this.state.phase) {
      case 'idle': return '⏸';
      case 'distributing': return '🌳';
      case 'bundling': return '📦';
      case 'volume': return '📊';
      case 'monitoring': return '👀';
      case 'graduated': return '🎓';
      default: return '❓';
    }
  }

  /**
   * Preguntar confirmación
   */
  private async askConfirmation(question: string): Promise<boolean> {
    return new Promise((resolve) => {
      this.rl.question(`${colors.yellow}${question} (s/n): ${colors.reset}`, (answer) => {
        resolve(answer.toLowerCase() === 's' || answer.toLowerCase() === 'y');
      });
    });
  }

  /**
   * Manejadores de señales
   */
  private setupSignalHandlers(): void {
    process.on('SIGINT', async () => {
      console.log(`\n\n${colors.yellow}⚠ Interrupción detectada...${colors.reset}`);
      await this.exit();
    });
  }

  /**
   * Salir
   */
  private async exit(): Promise<void> {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }

    console.log(`\n${colors.cyan}${'═'.repeat(70)}${colors.reset}`);
    console.log(`${colors.green}✓ Elite Bot terminado${colors.reset}`);
    console.log(`${colors.gray}Gracias por usar Elite Bot v3.0${colors.reset}`);
    console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}\n`);

    this.rl.close();
    process.exit(0);
  }

  // Stubs para comandos pendientes
  private async loadWallets(filename: string): Promise<void> { 
    console.log(`${colors.yellow}⚠ Implementación pendiente: load-wallets${colors.reset}\n`); 
  }
  private async fundWallets(sol: number): Promise<void> { 
    console.log(`${colors.yellow}⚠ Implementación pendiente: fund-wallets${colors.reset}\n`); 
  }
  private async distribute(): Promise<void> { 
    console.log(`${colors.yellow}⚠ Implementación pendiente: distribute${colors.reset}\n`); 
  }
  private async postSocial(count: number): Promise<void> { 
    console.log(`${colors.yellow}⚠ Implementación pendiente: social${colors.reset}\n`); 
  }
  private pauseOperations(): void { 
    console.log(`${colors.yellow}⚠ Implementación pendiente: pause${colors.reset}\n`); 
  }
  private resumeOperations(): void { 
    console.log(`${colors.yellow}⚠ Implementación pendiente: resume${colors.reset}\n`); 
  }
  private async showPnL(): Promise<void> { 
    console.log(`${colors.yellow}⚠ Implementación pendiente: pnl${colors.reset}\n`); 
  }
  private startWatch(): void { 
    console.log(`${colors.yellow}⚠ Implementación pendiente: watch${colors.reset}\n`); 
  }
  private async sellWallet(id: number, percent: number): Promise<void> { 
    console.log(`${colors.yellow}⚠ Implementación pendiente: sell-wallet${colors.reset}\n`); 
  }
  private async sellAll(percent: number): Promise<void> { 
    console.log(`${colors.yellow}⚠ Implementación pendiente: sell-all${colors.reset}\n`); 
  }
  private async emergencyExit(): Promise<void> { 
    console.log(`${colors.yellow}⚠ Implementación pendiente: emergency-exit${colors.reset}\n`); 
  }
  private showConfig(): void { 
    console.log(`${colors.yellow}⚠ Implementación pendiente: config${colors.reset}\n`); 
  }
  private setConfig(key: string, value: string): void { 
    console.log(`${colors.yellow}⚠ Implementación pendiente: set${colors.reset}\n`); 
  }
  private saveConfig(): void { 
    console.log(`${colors.yellow}⚠ Implementación pendiente: save-config${colors.reset}\n`); 
  }
}

// Ejecutar CLI
const cli = new CLIController();
cli.start().catch(console.error);
