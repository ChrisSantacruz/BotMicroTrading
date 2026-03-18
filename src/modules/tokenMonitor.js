const { Connection, PublicKey } = require('@solana/web3.js');
const axios = require('axios');
require('dotenv').config();

class TokenMonitor {
  constructor() {
    this.connection = new Connection(
      process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
      'confirmed'
    );
    this.monitoredTokens = new Map();
    this.PUMPFUN_API = process.env.PUMPFUN_API_URL || 'https://pumpportal.fun/api';
  }

  /**
   * Añade un token para monitorizar
   * @param {string} tokenMint 
   * @param {Object} config - Configuración de monitorización
   */
  addToken(tokenMint, config = {}) {
    this.monitoredTokens.set(tokenMint, {
      mint: tokenMint,
      targetPrice: config.targetPrice || null,
      targetMcap: config.targetMcap || null,
      stopLoss: config.stopLoss || null,
      checkInterval: config.checkInterval || 30000, // 30 segundos
      startTime: Date.now(),
      lastCheck: null,
      alerts: []
    });

    console.log(`📊 Token ${tokenMint} añadido al monitoreo`);
  }

  /**
   * Remueve un token del monitoreo
   * @param {string} tokenMint 
   */
  removeToken(tokenMint) {
    this.monitoredTokens.delete(tokenMint);
    console.log(`🗑️ Token ${tokenMint} removido del monitoreo`);
  }

  /**
   * Obtiene información actual de un token
   * @param {string} tokenMint 
   * @returns {Object}
   */
  async getTokenInfo(tokenMint) {
    try {
      // Intentar obtener info de Pump.fun API
      const response = await axios.get(`${this.PUMPFUN_API}/token/${tokenMint}`);
      
      if (response.data) {
        return {
          mint: tokenMint,
          price: response.data.price || 0,
          marketCap: response.data.marketCap || 0,
          liquidity: response.data.liquidity || 0,
          volume24h: response.data.volume24h || 0,
          priceChange24h: response.data.priceChange24h || 0,
          holders: response.data.holders || 0,
          timestamp: Date.now()
        };
      }

      // Fallback: obtener datos básicos de la blockchain
      return await this.getTokenInfoFromChain(tokenMint);

    } catch (error) {
      console.error('Error obteniendo info del token:', error.message);
      return null;
    }
  }

  /**
   * Obtiene información básica del token desde la blockchain
   * @param {string} tokenMint 
   * @returns {Object}
   */
  async getTokenInfoFromChain(tokenMint) {
    try {
      const mintPubkey = new PublicKey(tokenMint);
      const supply = await this.connection.getTokenSupply(mintPubkey);

      return {
        mint: tokenMint,
        supply: supply.value.uiAmount,
        decimals: supply.value.decimals,
        timestamp: Date.now()
      };

    } catch (error) {
      console.error('Error obteniendo info desde la cadena:', error.message);
      return null;
    }
  }

  /**
   * Verifica si se cumplieron las condiciones de un token
   * @param {string} tokenMint 
   * @returns {Object}
   */
  async checkConditions(tokenMint) {
    const config = this.monitoredTokens.get(tokenMint);
    if (!config) return null;

    const info = await this.getTokenInfo(tokenMint);
    if (!info) return null;

    config.lastCheck = Date.now();
    const alerts = [];

    // Verificar target price
    if (config.targetPrice && info.price >= config.targetPrice) {
      alerts.push({
        type: 'TARGET_PRICE_REACHED',
        message: `🎯 Precio objetivo alcanzado: $${info.price}`,
        timestamp: Date.now()
      });
    }

    // Verificar target market cap
    if (config.targetMcap && info.marketCap >= config.targetMcap) {
      alerts.push({
        type: 'TARGET_MCAP_REACHED',
        message: `🎯 Market cap objetivo alcanzado: $${info.marketCap}`,
        timestamp: Date.now()
      });
    }

    // Verificar stop loss
    if (config.stopLoss && info.price <= config.stopLoss) {
      alerts.push({
        type: 'STOP_LOSS_TRIGGERED',
        message: `⚠️ Stop loss activado: $${info.price}`,
        timestamp: Date.now()
      });
    }

    // Guardar alertas
    if (alerts.length > 0) {
      config.alerts.push(...alerts);
    }

    return {
      tokenMint,
      info,
      alerts,
      hasAlerts: alerts.length > 0
    };
  }

  /**
   * Inicia el monitoreo continuo de todos los tokens
   * @param {Function} callback - Función a llamar cuando se detecta una alerta
   */
  startMonitoring(callback) {
    console.log('🔄 Iniciando monitoreo de tokens...');

    this.monitoringInterval = setInterval(async () => {
      for (const [tokenMint, config] of this.monitoredTokens) {
        const result = await this.checkConditions(tokenMint);
        
        if (result && result.hasAlerts && callback) {
          callback(result);
        }
      }
    }, 30000); // Verificar cada 30 segundos

    console.log('✅ Monitoreo activo');
  }

  /**
   * Detiene el monitoreo
   */
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
      console.log('⏸️ Monitoreo detenido');
    }
  }

  /**
   * Obtiene el estado de todos los tokens monitorizados
   * @returns {Array}
   */
  async getMonitoringStatus() {
    const status = [];

    for (const [tokenMint, config] of this.monitoredTokens) {
      const info = await this.getTokenInfo(tokenMint);
      
      status.push({
        mint: tokenMint,
        info,
        config: {
          targetPrice: config.targetPrice,
          targetMcap: config.targetMcap,
          stopLoss: config.stopLoss
        },
        lastCheck: config.lastCheck,
        alerts: config.alerts,
        monitoringTime: Date.now() - config.startTime
      });
    }

    return status;
  }

  /**
   * Limpia las alertas de un token
   * @param {string} tokenMint 
   */
  clearAlerts(tokenMint) {
    const config = this.monitoredTokens.get(tokenMint);
    if (config) {
      config.alerts = [];
    }
  }

  /**
   * Obtiene todas las alertas pendientes
   * @returns {Array}
   */
  getAllAlerts() {
    const allAlerts = [];

    for (const [tokenMint, config] of this.monitoredTokens) {
      if (config.alerts.length > 0) {
        allAlerts.push({
          tokenMint,
          alerts: config.alerts
        });
      }
    }

    return allAlerts;
  }
}

module.exports = TokenMonitor;
