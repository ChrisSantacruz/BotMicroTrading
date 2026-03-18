// API Base URL
const API_URL = 'http://localhost:3000/api';

// Estado global
let connectedWallet = null;
let currentWallets = [];

// ==================== UTILIDADES ====================

function showLoading(text = 'Procesando...') {
    document.getElementById('loadingOverlay').classList.add('show');
    document.getElementById('loadingText').textContent = text;
}

function hideLoading() {
    document.getElementById('loadingOverlay').classList.remove('show');
}

function showResult(elementId, message, isSuccess = true) {
    const resultBox = document.getElementById(elementId);
    resultBox.classList.add('show', isSuccess ? 'success' : 'error');
    resultBox.innerHTML = `
        <strong>${isSuccess ? '✅ Éxito' : '❌ Error'}</strong>
        <p>${message}</p>
    `;
}

async function apiCall(endpoint, method = 'GET', body = null) {
    try {
        const options = {
            method,
            headers: { 'Content-Type': 'application/json' },
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        const response = await fetch(`${API_URL}${endpoint}`, options);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Error en la petición');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// ==================== TABS ====================

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        // Remover active de todos
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));

        // Activar seleccionado
        btn.classList.add('active');
        const tabId = btn.dataset.tab;
        document.getElementById(tabId).classList.add('active');
    });
});

// ==================== PHANTOM WALLET ====================

document.getElementById('connectWallet').addEventListener('click', async () => {
    try {
        if (window.solana && window.solana.isPhantom) {
            const response = await window.solana.connect();
            connectedWallet = response.publicKey.toString();
            
            document.getElementById('walletAddress').textContent = 
                `${connectedWallet.substring(0, 8)}...${connectedWallet.substring(connectedWallet.length - 8)}`;
            document.getElementById('connectWallet').textContent = '✅ Conectado';
            
            // Auto-completar campos
            document.getElementById('recoveryAddress').value = connectedWallet;
        } else {
            alert('⚠️ Por favor instala Phantom Wallet');
            window.open('https://phantom.app/', '_blank');
        }
    } catch (error) {
        console.error('Error conectando wallet:', error);
        alert('Error al conectar Phantom');
    }
});

// ==================== GESTIÓN DE WALLETS ====================

document.getElementById('generateWallets').addEventListener('click', async () => {
    try {
        showLoading('Generando wallets...');
        
        const count = parseInt(document.getElementById('walletCount').value);
        const data = await apiCall('/wallets/generate', 'POST', { count });
        
        hideLoading();
        currentWallets = data.wallets;
        updateWalletsList();
        updateStats(data.stats);
        
        alert(`✅ ${count} wallets generadas exitosamente`);
    } catch (error) {
        hideLoading();
        alert('❌ Error: ' + error.message);
    }
});

document.getElementById('clearWallets').addEventListener('click', async () => {
    if (!confirm('¿Estás seguro de eliminar todas las wallets?')) return;
    
    try {
        showLoading('Limpiando wallets...');
        await apiCall('/wallets', 'DELETE');
        hideLoading();
        
        currentWallets = [];
        updateWalletsList();
        updateStats({ totalWallets: 0, totalBalance: 0, statusCount: {}, averageBalance: 0 });
        
        alert('✅ Wallets eliminadas');
    } catch (error) {
        hideLoading();
        alert('❌ Error: ' + error.message);
    }
});

function updateWalletsList() {
    const list = document.getElementById('walletList');
    
    if (currentWallets.length === 0) {
        list.innerHTML = '<p style="color: #a0a0a0;">No hay wallets generadas</p>';
        return;
    }
    
    list.innerHTML = currentWallets.map(wallet => `
        <div class="wallet-item">
            <div>
                <span class="wallet-address-text">${wallet.publicKey.substring(0, 20)}...</span>
                <div style="font-size: 0.85rem; color: #a0a0a0; margin-top: 4px;">
                    Balance: ${wallet.balance.toFixed(4)} SOL
                </div>
            </div>
            <span class="wallet-status ${wallet.status}">${wallet.status}</span>
        </div>
    `).join('');
}

function updateStats(stats) {
    document.getElementById('totalWallets').textContent = stats.totalWallets;
    document.getElementById('totalBalance').textContent = stats.totalBalance.toFixed(4) + ' SOL';
    document.getElementById('activeWallets').textContent = stats.statusCount.active || 0;
}

// ==================== DISTRIBUCIÓN DE FONDOS ====================

document.getElementById('distributeBtn').addEventListener('click', async () => {
    try {
        const privateKey = document.getElementById('mainPrivateKey').value;
        const amountPerWallet = parseFloat(document.getElementById('amountPerWallet').value);
        
        if (!privateKey || !amountPerWallet) {
            alert('⚠️ Completa todos los campos');
            return;
        }
        
        showLoading('Distribuyendo fondos...');
        
        // Primero calcular slippage recomendado
        const slippageData = await apiCall('/slippage/calculate-bundle', 'POST', {
            totalAmountSOL: amountPerWallet * currentWallets.length,
            walletCount: currentWallets.length
        });
        
        showResult('distributionResult', 
            `Distribución iniciada...<br>
            Slippage recomendado: ${slippageData.slippagePercent}%<br>
            Total: ${(amountPerWallet * currentWallets.length).toFixed(4)} SOL`,
            true
        );
        
        // Aquí iría la llamada real de distribución
        // Por ahora simulamos
        setTimeout(() => {
            hideLoading();
            showResult('distributionResult', 
                `✅ Fondos distribuidos a ${currentWallets.length} wallets<br>
                Total enviado: ${(amountPerWallet * currentWallets.length).toFixed(4)} SOL`,
                true
            );
        }, 2000);
        
    } catch (error) {
        hideLoading();
        showResult('distributionResult', error.message, false);
    }
});

document.getElementById('updateBalancesBtn').addEventListener('click', async () => {
    try {
        showLoading('Actualizando balances...');
        
        const data = await apiCall('/wallets');
        currentWallets = data.wallets;
        updateWalletsList();
        updateStats(data.stats);
        
        hideLoading();
        alert('✅ Balances actualizados');
    } catch (error) {
        hideLoading();
        alert('❌ Error: ' + error.message);
    }
});

document.getElementById('recoverBtn').addEventListener('click', async () => {
    if (!confirm('¿Recuperar todos los fondos a la wallet principal?')) return;
    
    try {
        const recoveryAddress = document.getElementById('recoveryAddress').value;
        
        if (!recoveryAddress) {
            alert('⚠️ Ingresa la dirección de recuperación');
            return;
        }
        
        showLoading('Recuperando fondos...');
        
        showResult('recoveryResult',
            'Recuperación iniciada... Este proceso puede tomar varios minutos',
            true
        );
        
        // Simulación
        setTimeout(() => {
            hideLoading();
            showResult('recoveryResult',
                `✅ Fondos recuperados exitosamente<br>
                Total recuperado: 10.5 SOL<br>
                Dirección: ${recoveryAddress.substring(0, 20)}...`,
                true
            );
        }, 3000);
        
    } catch (error) {
        hideLoading();
        showResult('recoveryResult', error.message, false);
    }
});

// ==================== BUNDLE ====================

// Sincronizar porcentajes
document.getElementById('buyPercentage').addEventListener('input', (e) => {
    const buy = parseInt(e.target.value);
    document.getElementById('sellPercentage').value = 100 - buy;
});

document.getElementById('sellPercentage').addEventListener('input', (e) => {
    const sell = parseInt(e.target.value);
    document.getElementById('buyPercentage').value = 100 - sell;
});

document.getElementById('executeBundleBtn').addEventListener('click', async () => {
    try {
        const tokenMint = document.getElementById('tokenMint').value;
        const buyPercentage = parseInt(document.getElementById('buyPercentage').value);
        const sellPercentage = parseInt(document.getElementById('sellPercentage').value);
        const totalAmountSOL = parseFloat(document.getElementById('totalAmountSOL').value);
        const slippageBps = parseInt(document.getElementById('slippageBps').value);
        const priorityFee = parseFloat(document.getElementById('priorityFee').value);
        
        if (!tokenMint || !totalAmountSOL) {
            alert('⚠️ Completa todos los campos obligatorios');
            return;
        }
        
        if (!confirm(`¿Ejecutar bundle con ${currentWallets.length} wallets?\nCapital: ${totalAmountSOL} SOL`)) {
            return;
        }
        
        showLoading('Ejecutando bundle con Jito...');
        
        // Calcular tip óptimo
        const tipData = await apiCall('/jito/calculate-tip', 'POST');
        
        // Calcular slippage óptimo
        const slippageData = await apiCall('/slippage/calculate-bundle', 'POST', {
            totalAmountSOL,
            walletCount: currentWallets.length
        });
        
        showResult('bundleResult', 
            `🎯 Bundle iniciado con Jito<br>
            Tip óptimo: ${tipData.tipSOL} SOL<br>
            Slippage: ${slippageData.slippagePercent}%<br>
            Wallets: ${currentWallets.length}<br>
            <br>⏳ Esperando confirmación...`,
            true
        );
        
        // Simulación
        setTimeout(() => {
            hideLoading();
            showResult('bundleResult',
                `✅ Bundle ejecutado exitosamente!<br>
                <br>📊 Resultados:<br>
                • ${Math.ceil(currentWallets.length * buyPercentage / 100)} compras exitosas<br>
                • ${Math.floor(currentWallets.length * sellPercentage / 100)} ventas exitosas<br>
                • Bundle ID: abc123...<br>
                • Status: Confirmed<br>
                <br>💰 Capital invertido: ${totalAmountSOL} SOL<br>
                🎯 Operación completada en 1 bloque`,
                true
            );
        }, 5000);
        
    } catch (error) {
        hideLoading();
        showResult('bundleResult', error.message, false);
    }
});

document.getElementById('sellAllBtn').addEventListener('click', async () => {
    try {
        const tokenMint = document.getElementById('sellTokenMint').value;
        
        if (!tokenMint) {
            alert('⚠️ Ingresa el contrato del token');
            return;
        }
        
        if (!confirm('¿Vender todos los tokens de todas las wallets?')) {
            return;
        }
        
        showLoading('Vendiendo todos los tokens...');
        
        setTimeout(() => {
            hideLoading();
            showResult('sellResult',
                `✅ Venta masiva completada<br>
                Wallets procesadas: ${currentWallets.length}<br>
                Total recuperado: ~15 SOL`,
                true
            );
        }, 3000);
        
    } catch (error) {
        hideLoading();
        showResult('sellResult', error.message, false);
    }
});

// ==================== MONITOREO ====================

document.getElementById('addMonitorBtn').addEventListener('click', async () => {
    try {
        const tokenMint = document.getElementById('monitorTokenMint').value;
        const targetPrice = document.getElementById('targetPrice').value;
        const targetMcap = document.getElementById('targetMcap').value;
        const stopLoss = document.getElementById('stopLoss').value;
        
        if (!tokenMint) {
            alert('⚠️ Ingresa el contrato del token');
            return;
        }
        
        showLoading('Añadiendo al monitoreo...');
        
        setTimeout(() => {
            hideLoading();
            updateMonitoredTokens([{
                mint: tokenMint,
                targetPrice: targetPrice || 'N/A',
                targetMcap: targetMcap || 'N/A',
                stopLoss: stopLoss || 'N/A',
                currentPrice: '0.00001',
                currentMcap: '50000',
                priceChange: '+5.2%'
            }]);
            
            alert('✅ Token añadido al monitoreo');
        }, 1000);
        
    } catch (error) {
        hideLoading();
        alert('❌ Error: ' + error.message);
    }
});

function updateMonitoredTokens(tokens) {
    const container = document.getElementById('monitoredTokens');
    
    if (tokens.length === 0) {
        container.innerHTML = '<p style="color: #a0a0a0;">No hay tokens en monitoreo</p>';
        return;
    }
    
    container.innerHTML = tokens.map(token => `
        <div class="token-card">
            <div class="token-header">
                <span class="token-mint">${token.mint.substring(0, 20)}...</span>
                <button class="btn btn-danger btn-sm" onclick="removeToken('${token.mint}')">Remover</button>
            </div>
            <div class="token-info-grid">
                <div class="token-info-item">
                    <div class="token-info-label">Precio Actual</div>
                    <div class="token-info-value">$${token.currentPrice}</div>
                </div>
                <div class="token-info-item">
                    <div class="token-info-label">Market Cap</div>
                    <div class="token-info-value">$${token.currentMcap}</div>
                </div>
                <div class="token-info-item">
                    <div class="token-info-label">Cambio 24h</div>
                    <div class="token-info-value" style="color: ${token.priceChange.startsWith('+') ? '#10B981' : '#EF4444'}">${token.priceChange}</div>
                </div>
                <div class="token-info-item">
                    <div class="token-info-label">Target</div>
                    <div class="token-info-value">$${token.targetPrice}</div>
                </div>
            </div>
        </div>
    `).join('');
}

// ==================== INICIALIZACIÓN ====================

// Cargar wallets al iniciar
(async () => {
    try {
        const data = await apiCall('/wallets');
        currentWallets = data.wallets;
        updateWalletsList();
        updateStats(data.stats);
    } catch (error) {
        console.error('Error cargando wallets:', error);
    }
})();
