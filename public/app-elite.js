// Elite Bot Control Panel - Main JavaScript
// Control Dashboard for Pump.fun Trading Bot

let ws = null;
let strategyRunning = false;
let exitInProgress = false;
let wallets = [];
let currentTokenAddress = null;
let graduationState = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    checkNetworkStatus();
    loadWallets();
    setupWebSocket();
    setupEventListeners();
    log('Sistema inicializado correctamente', 'info');
});

// WebSocket for real-time updates
function setupWebSocket() {
    const wsUrl = `ws://${window.location.hostname}:3000`;
    try {
        ws = new WebSocket(wsUrl);
        
        ws.onopen = () => {
            log('Conexión en tiempo real establecida', 'success');
        };
        
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            handleWebSocketMessage(data);
        };
        
        ws.onerror = () => {
            log('Error en conexión en tiempo real', 'error');
        };
        
        ws.onclose = () => {
            log('Reconectando...', 'warning');
            setTimeout(setupWebSocket, 5000);
        };
    } catch (error) {
        console.error('WebSocket error:', error);
    }
}

function handleWebSocketMessage(data) {
    switch(data.type) {
        case 'progress':
            updateProgress(data.progress);
            break;
        case 'metrics':
            updateMetrics(data.metrics);
            break;
        case 'log':
            log(data.message, data.level);
            break;
        case 'exit-status':
            updateExitStatus(data.status);
            break;
        case 'graduation-detected':
            handleGraduationDetected(data);
            break;
        case 'wallet-pnl-update':
            updateWalletPnL(data.wallets);
            break;
    }
}

// ROI Calculator
async function calculateROI() {
    const investmentUSD = parseFloat(document.getElementById('investment-usd').value);
    const solPrice = parseFloat(document.getElementById('sol-price').value);
    const targetROI = parseFloat(document.getElementById('target-roi').value);
    
    if (!investmentUSD || !solPrice || !targetROI) {
        alert('Por favor completa todos los campos');
        return;
    }
    
    const investmentSOL = investmentUSD / solPrice;
    
    // Calcular costos
    const feePercentage = 0.03; // 3%
    const tipPercentage = 0.08; // 8%
    
    const fees = investmentUSD * feePercentage;
    const tips = investmentUSD * tipPercentage;
    const netInvestment = investmentUSD - fees - tips;
    
    // Calcular ganancia
    const targetValue = netInvestment * (1 + targetROI / 100);
    const profit = targetValue - netInvestment;
    const total = netInvestment + profit;
    
    // Mostrar resultados
    document.getElementById('result-investment').textContent = `$${investmentUSD.toFixed(2)} (${investmentSOL.toFixed(4)} SOL)`;
    document.getElementById('result-fees').textContent = `-$${fees.toFixed(2)}`;
    document.getElementById('result-tips').textContent = `-$${tips.toFixed(2)}`;
    document.getElementById('result-profit').textContent = `+$${profit.toFixed(2)}`;
    document.getElementById('result-total').textContent = `$${total.toFixed(2)} (${(total / solPrice).toFixed(4)} SOL)`;
    
    document.getElementById('roi-results').style.display = 'block';
    
    log(`ROI calculado: ${targetROI}% = $${profit.toFixed(2)} de ganancia`, 'success');
}

// Start Elite Strategy
async function startStrategy() {
    if (strategyRunning) {
        alert('La estrategia ya está en ejecución');
        return;
    }
    
    if (wallets.length < 20) {
        alert('Necesitas al menos 20 wallets para iniciar');
        return;
    }
    
    if (!confirm('¿Iniciar estrategia elite completa? Esto ejecutará transacciones reales en blockchain.')) {
        return;
    }
    
    try {
        document.getElementById('btn-start-strategy').disabled = true;
        document.getElementById('btn-emergency-exit').style.display = 'block';
        
        log('Iniciando estrategia elite...', 'info');
        
        const response = await fetch('/api/strategy/start', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                wallets: wallets,
                config: {
                    targetMinutes: 45,
                    budget: parseFloat(document.getElementById('investment-usd').value)
                }
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            strategyRunning = true;
            updateStrategyStatus('running');
            log('Estrategia iniciada exitosamente', 'success');
        } else {
            throw new Error(result.error);
        }
        
    } catch (error) {
        log(`Error iniciando estrategia: ${error.message}`, 'error');
        document.getElementById('btn-start-strategy').disabled = false;
        document.getElementById('btn-emergency-exit').style.display = 'none';
    }
}

// Emergency Exit
async function emergencyExit() {
    if (!confirm('⚠️ VENTA DE EMERGENCIA: Venderá TODAS las posiciones inmediatamente. ¿Continuar?')) {
        return;
    }
    
    try {
        log('Ejecutando venta de emergencia...', 'warning');
        
        const response = await fetch('/api/exit/emergency', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        
        const result = await response.json();
        
        if (result.success) {
            log('Venta de emergencia ejecutada', 'success');
        }
        
    } catch (error) {
        log(`Error en venta de emergencia: ${error.message}`, 'error');
    }
}

// Smart Exit
async function executeSmartExit() {
    if (exitInProgress) {
        alert('Ya hay una venta en progreso');
        return;
    }
    
    const exitTime = parseInt(document.getElementById('exit-time').value);
    const exitPercentage = parseInt(document.getElementById('exit-percentage').value);
    const exitMode = document.querySelector('input[name="exit-mode"]:checked').value;
    
    if (!confirm(`Ejecutar Smart Exit:\n\n• Tiempo: ${exitTime} minutos\n• Porcentaje: ${exitPercentage}%\n• Modo: ${exitMode}\n\n¿Continuar?`)) {
        return;
    }
    
    try {
        exitInProgress = true;
        document.getElementById('btn-smart-exit').disabled = true;
        document.getElementById('exit-status').style.display = 'block';
        
        log(`Iniciando Smart Exit (${exitMode}, ${exitTime}min, ${exitPercentage}%)`, 'info');
        
        const response = await fetch('/api/exit/smart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                durationMinutes: exitTime,
                percentage: exitPercentage,
                mode: exitMode,
                wallets: wallets
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            log('Smart Exit completado exitosamente', 'success');
            document.getElementById('exit-info').innerHTML = `
                <p>✅ Venta completada</p>
                <p>Total vendido: ${result.totalSold.toFixed(4)} SOL</p>
                <p>Precio promedio: $${result.avgPrice.toFixed(6)}</p>
                <p>Ganancia: $${result.profit.toFixed(2)}</p>
            `;
        }
        
    } catch (error) {
        log(`Error en Smart Exit: ${error.message}`, 'error');
    } finally {
        exitInProgress = false;
        document.getElementById('btn-smart-exit').disabled = false;
    }
}

// Generate Wallets
async function generateWallets() {
    const count = prompt('¿Cuántas wallets generar?', '50');
    if (!count) return;
    
    try {
        log(`Generando ${count} wallets...`, 'info');
        
        const response = await fetch('/api/wallets/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ count: parseInt(count) })
        });
        
        const result = await response.json();
        
        if (result.wallets) {
            wallets = result.wallets;
            displayWallets(wallets);
            log(`${count} wallets generadas exitosamente`, 'success');
        }
        
    } catch (error) {
        log(`Error generando wallets: ${error.message}`, 'error');
    }
}

// Load Wallets
async function loadWallets() {
    try {
        const response = await fetch('/api/wallets');
        const result = await response.json();
        
        if (result.wallets && result.wallets.length > 0) {
            wallets = result.wallets;
            displayWallets(wallets);
            updateMetric('active-wallets', wallets.length);
            log(`${wallets.length} wallets cargadas`, 'info');
        }
        
    } catch (error) {
        console.error('Error loading wallets:', error);
    }
}

// Check Balances
async function checkBalances() {
    if (wallets.length === 0) {
        alert('No hay wallets para verificar');
        return;
    }
    
    try {
        log('Verificando balances...', 'info');
        
        const response = await fetch('/api/wallets/balances', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ wallets: wallets.map(w => w.publicKey) })
        });
        
        const result = await response.json();
        
        if (result.balances) {
            // Actualizar wallets con balances
            wallets = wallets.map((w, i) => ({
                ...w,
                balance: result.balances[i]
            }));
            displayWallets(wallets);
            log('Balances actualizados', 'success');
        }
        
    } catch (error) {
        log(`Error verificando balances: ${error.message}`, 'error');
    }
}

// Display Wallets
function displayWallets(walletsList) {
    const container = document.getElementById('wallets-list');
    
    if (walletsList.length === 0) {
        container.innerHTML = '<p class="empty-state">No hay wallets cargadas</p>';
        return;
    }
    
    container.innerHTML = walletsList.slice(0, 10).map((wallet, index) => `
        <div class="wallet-item">
            <div class="wallet-address">Wallet #${index + 1}</div>
            <div class="wallet-address">${wallet.publicKey.substring(0, 8)}...${wallet.publicKey.substring(wallet.publicKey.length - 8)}</div>
            <div class="wallet-balance">${wallet.balance || 0} SOL</div>
        </div>
    `).join('');
    
    if (walletsList.length > 10) {
        container.innerHTML += `<p class="empty-state">Y ${walletsList.length - 10} wallets más...</p>`;
    }
}

// Update Progress
function updateProgress(progress) {
    const progressBar = document.getElementById('strategy-progress');
    const progressText = document.getElementById('strategy-progress-text');
    
    progressBar.style.width = `${progress}%`;
    progressText.textContent = `${progress.toFixed(1)}%`;
    
    if (progress >= 100) {
        updateStrategyStatus('completed');
        strategyRunning = false;
        document.getElementById('btn-start-strategy').disabled = false;
        document.getElementById('btn-emergency-exit').style.display = 'none';
    }
}

// Update Strategy Status
function updateStrategyStatus(status) {
    const statusElement = document.getElementById('strategy-status');
    const statusMap = {
        'idle': { text: 'Inactivo', class: 'badge-idle' },
        'running': { text: 'En Ejecución', class: 'badge-running' },
        'completed': { text: 'Completado', class: 'badge-idle' },
        'error': { text: 'Error', class: 'badge-error' }
    };
    
    const { text, class: className } = statusMap[status];
    statusElement.textContent = text;
    statusElement.className = `badge ${className}`;
}

// Update Metrics
function updateMetrics(metrics) {
    updateMetric('operations-count', metrics.operations || 0);
    updateMetric('volume-generated', `$${(metrics.volume || 0).toLocaleString()}`);
    updateMetric('comments-posted', metrics.comments || 0);
    updateMetric('network-tps', metrics.tps || '-');
    updateMetric('current-tip', metrics.tip ? `${metrics.tip} SOL` : '-');
}

function updateMetric(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

// Update Exit Status
function updateExitStatus(status) {
    const exitInfo = document.getElementById('exit-info');
    exitInfo.innerHTML = `
        <p>Progreso: ${status.progress}%</p>
        <p>Wallets vendidas: ${status.walletsSold}/${status.totalWallets}</p>
        <p>Vendido: ${status.soldAmount.toFixed(4)} SOL</p>
    `;
}

// Check Network Status
async function checkNetworkStatus() {
    try {
        const response = await fetch('/api/health');
        const result = await response.json();
        
        const statusBadge = document.getElementById('network-status');
        const statusLabel = document.getElementById('network-label');
        
        if (result.status === 'ok') {
            statusBadge.style.color = '#00ff88';
            statusLabel.textContent = 'Conectado';
            updateMetric('network-tps', result.tps || '-');
        } else {
            statusBadge.style.color = '#ff4444';
            statusLabel.textContent = 'Desconectado';
        }
        
    } catch (error) {
        document.getElementById('network-status').style.color = '#ff4444';
        document.getElementById('network-label').textContent = 'Error';
    }
    
    // Recheck every 10 seconds
    setTimeout(checkNetworkStatus, 10000);
}

// Logging
function log(message, level = 'info') {
    const logContainer = document.getElementById('activity-log');
    const timestamp = new Date().toLocaleTimeString();
    
    const logEntry = document.createElement('div');
    logEntry.className = `log-entry log-${level}`;
    logEntry.innerHTML = `
        <span class="log-time">[${timestamp}]</span>
        <span class="log-message">${message}</span>
    `;
    
    logContainer.insertBefore(logEntry, logContainer.firstChild);
    
    // Keep only last 50 entries
    while (logContainer.children.length > 50) {
        logContainer.removeChild(logContainer.lastChild);
    }
}

// Event Listeners
function setupEventListeners() {
    // Auto-update exit percentage display
    document.getElementById('exit-percentage').addEventListener('input', (e) => {
        document.getElementById('exit-percentage-value').textContent = e.target.value + '%';
    });
    
    // Auto-save investment values to localStorage
    ['investment-usd', 'sol-price', 'target-roi'].forEach(id => {
        const element = document.getElementById(id);
        element.addEventListener('change', () => {
            localStorage.setItem(id, element.value);
        });
        
        // Load saved value
        const saved = localStorage.getItem(id);
        if (saved) element.value = saved;
    });
}

// Export functions for HTML onclick handlers
window.calculateROI = calculateROI;
window.startStrategy = startStrategy;
window.emergencyExit = emergencyExit;
window.executeSmartExit = executeSmartExit;
window.generateWallets = generateWallets;
window.loadWallets = loadWallets;
window.checkBalances = checkBalances;
window.refreshPnL = refreshPnL;
window.executeSmartSellAll = executeSmartSellAll;
window.updateSellPercentage = updateSellPercentage;
window.sellWallet = sellWallet;

// ==========================================
// MANUAL GRADUATION FUNCTIONS
// ==========================================

/**
 * Maneja evento de graduación detectada
 */
async function handleGraduationDetected(data) {
    currentTokenAddress = data.tokenAddress;
    graduationState = data.state;
    
    log('🎓 ¡Graduación detectada!', 'success');
    log(`Pool Raydium: ${data.state.raydiumPoolAddress}`, 'info');
    
    // Mostrar panel de graduación
    document.getElementById('graduation-panel').style.display = 'block';
    
    // Actualizar información
    document.getElementById('grad-token-address').textContent = 
        data.tokenAddress.slice(0, 8) + '...' + data.tokenAddress.slice(-8);
    document.getElementById('grad-pool-address').textContent = 
        data.state.raydiumPoolAddress.slice(0, 8) + '...' + data.state.raydiumPoolAddress.slice(-8);
    document.getElementById('grad-time').textContent = 
        new Date(data.state.graduationTime).toLocaleString();
    
    // Actualizar estado de auto-snipe
    const snipeStatus = document.getElementById('grad-snipe-status');
    if (data.state.autoSnipeExecuted) {
        snipeStatus.textContent = '✓ Ejecutado';
        snipeStatus.className = 'value badge completed';
    } else {
        snipeStatus.textContent = 'Pendiente';
        snipeStatus.className = 'value badge pending';
    }
    
    // Calcular P&L automáticamente
    await refreshPnL();
}

/**
 * Refresca P&L de todas las wallets
 */
async function refreshPnL() {
    if (!currentTokenAddress || wallets.length === 0) {
        log('No hay token o wallets para calcular P&L', 'warning');
        return;
    }
    
    log('Calculando P&L de todas las wallets...', 'info');
    
    try {
        const response = await fetch('/api/graduation/calculate-pnl', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                tokenAddress: currentTokenAddress,
                wallets: wallets,
                initialInvestmentPerWallet: 0.425 // 8.5 SOL / 20 wallets
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            updateWalletPnL(data.wallets);
            
            // Actualizar totales
            const totalPnL = document.getElementById('grad-total-pnl');
            const totalROI = document.getElementById('grad-total-roi');
            
            totalPnL.textContent = `${data.totalProfitLoss >= 0 ? '+' : ''}${data.totalProfitLoss.toFixed(4)} SOL`;
            totalPnL.className = `value pnl-value ${data.totalProfitLoss >= 0 ? 'positive' : 'negative'}`;
            
            totalROI.textContent = `${data.totalROI >= 0 ? '+' : ''}${data.totalROI.toFixed(2)}%`;
            totalROI.className = `value pnl-value ${data.totalROI >= 0 ? 'positive' : 'negative'}`;
            
            log(`P&L Total: ${data.totalProfitLoss.toFixed(4)} SOL (${data.totalROI.toFixed(1)}%)`, 
                data.totalProfitLoss >= 0 ? 'success' : 'error');
        } else {
            log('Error calculando P&L: ' + data.error, 'error');
        }
    } catch (error) {
        log('Error en petición de P&L: ' + error.message, 'error');
    }
}

/**
 * Actualiza tabla de P&L con datos de wallets
 */
function updateWalletPnL(walletsData) {
    const tbody = document.getElementById('wallets-pnl-body');
    tbody.innerHTML = '';
    
    walletsData.forEach(wallet => {
        const row = document.createElement('tr');
        
        const pnlClass = wallet.profitLoss >= 0 ? 'pnl-positive' : 'pnl-negative';
        const statusClass = `status-${wallet.status}`;
        
        row.innerHTML = `
            <td>${wallet.walletId}</td>
            <td class="wallet-address">${wallet.address.slice(0, 6)}...${wallet.address.slice(-4)}</td>
            <td>${wallet.tokenBalance.toFixed(2)}</td>
            <td>${wallet.tokenValue.toFixed(4)} SOL</td>
            <td>${wallet.initialInvestment.toFixed(4)} SOL</td>
            <td class="${pnlClass}">${wallet.profitLoss >= 0 ? '+' : ''}${wallet.profitLoss.toFixed(4)} SOL</td>
            <td class="${pnlClass}">${wallet.profitLossPercent >= 0 ? '+' : ''}${wallet.profitLossPercent.toFixed(1)}%</td>
            <td>
                <input 
                    type="number" 
                    class="sell-input" 
                    value="${wallet.sellAmount || 0}" 
                    min="0" 
                    max="100" 
                    step="5"
                    onchange="updateSellPercentage(${wallet.walletId}, this.value)"
                />
            </td>
            <td><span class="wallet-status ${statusClass}">${wallet.status}</span></td>
            <td>
                <button 
                    class="btn-sell-wallet" 
                    onclick="sellWallet(${wallet.walletId})"
                    ${wallet.status === 'sold' ? 'disabled' : ''}
                >
                    Vender
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

/**
 * Actualiza porcentaje de venta de una wallet
 */
async function updateSellPercentage(walletId, percentage) {
    if (!currentTokenAddress) return;
    
    try {
        const response = await fetch('/api/graduation/update-sell-config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                tokenAddress: currentTokenAddress,
                walletId: walletId,
                sellPercentage: parseFloat(percentage)
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            log(`Wallet ${walletId}: configurada venta de ${percentage}%`, 'info');
        }
    } catch (error) {
        log('Error actualizando configuración: ' + error.message, 'error');
    }
}

/**
 * Vende tokens de una wallet específica
 */
async function sellWallet(walletId) {
    const wallet = wallets.find(w => w.id === walletId);
    
    if (!wallet) {
        log('Wallet no encontrada', 'error');
        return;
    }
    
    const sellPercentage = parseFloat(document.querySelector(`input[onchange*="${walletId}"]`).value);
    
    if (sellPercentage <= 0) {
        log('Porcentaje de venta debe ser mayor a 0', 'warning');
        return;
    }
    
    log(`Vendiendo ${sellPercentage}% de wallet ${walletId}...`, 'info');
    
    try {
        const response = await fetch('/api/graduation/sell-wallet', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                tokenAddress: currentTokenAddress,
                walletPrivateKey: wallet.privateKey,
                sellPercentage: sellPercentage
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            log(`✓ Wallet ${walletId} vendida: ${data.soldAmount.toFixed(2)} tokens`, 'success');
            log(`TX: ${data.txSignature}`, 'info');
            
            // Actualizar P&L
            await refreshPnL();
        } else {
            log(`✗ Error vendiendo wallet ${walletId}: ${data.error}`, 'error');
        }
    } catch (error) {
        log('Error en petición de venta: ' + error.message, 'error');
    }
}

/**
 * Ejecuta ventas inteligentes de todas las wallets
 */
async function executeSmartSellAll() {
    if (!currentTokenAddress || wallets.length === 0) {
        log('No hay token o wallets para vender', 'warning');
        return;
    }
    
    // Confirmar acción
    if (!confirm('¿Ejecutar ventas inteligentes de TODAS las wallets seleccionadas?')) {
        return;
    }
    
    log('🚀 Iniciando ventas inteligentes...', 'success');
    
    const btn = document.getElementById('btn-sell-all');
    btn.disabled = true;
    btn.textContent = '⏳ Vendiendo...';
    
    try {
        const response = await fetch('/api/graduation/execute-smart-sell-all', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                tokenAddress: currentTokenAddress,
                wallets: wallets,
                sellDurationMinutes: 30 // 30 minutos
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            log(`✓ ${data.message}`, 'success');
            data.results.forEach(result => {
                if (result.success) {
                    log(`  Wallet ${result.walletId}: ${result.txSignature}`, 'info');
                }
            });
            
            // Actualizar P&L
            await refreshPnL();
        } else {
            log('✗ Error en ventas: ' + data.error, 'error');
        }
    } catch (error) {
        log('Error en petición de ventas: ' + error.message, 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = '💎 Ejecutar Ventas Inteligentes';
    }
}
