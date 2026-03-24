/**
 * Risk Management Service
 * - Position size calculation
 * - Stop-loss and take-profit levels
 * - Risk/reward ratio validation
 * - Account risk limits
 */

const logger = require('./logger');

class RiskManager {
  constructor(options = {}) {
    // Configuration
    this.maxPositionSize = options.maxPositionSize || 0.5; // Max 50% of balance
    this.maxRiskPerTrade = options.maxRiskPerTrade || 0.02; // Max 2% risk per trade
    this.maxOpenPositions = options.maxOpenPositions || 5; // Max 5 open positions
    this.stopLossPercent = options.stopLossPercent || 0.02; // 2% stop-loss
    this.takeProfitPercent = options.takeProfitPercent || 0.05; // 5% take-profit
    this.minRiskReward = options.minRiskReward || 1; // Minimum 1:1 ratio
  }

  /**
   * Calculate position size based on risk
   * @param {number} balance - Account balance
   * @param {number} entryPrice - Entry price
   * @param {number} stopLosePrice - Stop-loss price
   * @returns {Object} - Position size and levels
   */
  calculatePositionSize(balance, entryPrice, stopLosePrice) {
    if (!balance || !entryPrice || !stopLosePrice) {
      throw new Error('Missing required parameters');
    }

    // Risk amount per trade
    const riskAmount = balance * this.maxRiskPerTrade;

    // Price difference
    const priceDifference = Math.abs(entryPrice - stopLosePrice);
    
    if (priceDifference === 0) {
      throw new Error('Invalid stop-loss price');
    }

    // Position size based on risk
    let positionSize = riskAmount / priceDifference;

    // Apply max position size constraint
    const maxSize = balance * this.maxPositionSize / entryPrice;
    positionSize = Math.min(positionSize, maxSize);

    // Calculate take-profit
    const direction = entryPrice > stopLosePrice ? 1 : -1; // 1 for long, -1 for short
    const takeProfitPrice = entryPrice + (direction * priceDifference * this.takeProfitPercent / this.stopLossPercent);

    // Risk/Reward ratio
    const riskAmount_val = Math.abs(entryPrice - stopLosePrice);
    const rewardAmount = Math.abs(takeProfitPrice - entryPrice);
    const riskRewardRatio = rewardAmount ? riskAmount_val / rewardAmount : 0;

    logger.info(
      `Position Size Calc: Size=${positionSize.toFixed(4)}, ` +
      `SL=$${stopLosePrice.toFixed(2)}, TP=$${takeProfitPrice.toFixed(2)}, ` +
      `R:R=${riskRewardRatio.toFixed(2)}`
    );

    return {
      positionSize: parseFloat(positionSize.toFixed(4)),
      stopLoss: parseFloat(stopLosePrice.toFixed(2)),
      takeProfit: parseFloat(takeProfitPrice.toFixed(2)),
      riskAmount: parseFloat(riskAmount.toFixed(2)),
      riskRewardRatio: parseFloat(riskRewardRatio.toFixed(2))
    };
  }

  /**
   * Validate if we can open a new position
   * @param {number} balance - Account balance
   * @param {number} currentOpenPositions - Number of open positions
   * @param {number} positionSize - Size of new position
   * @param {number} entryPrice - Entry price
   * @returns {Object} - Validation result
   */
  validatePosition(balance, currentOpenPositions, positionSize, entryPrice) {
    const validation = {
      isValid: true,
      reasons: []
    };

    // Check max open positions
    if (currentOpenPositions >= this.maxOpenPositions) {
      validation.isValid = false;
      validation.reasons.push(
        `Max open positions limit reached (${this.maxOpenPositions})`
      );
    }

    // Check position size against max allowed
    const positionValue = positionSize * entryPrice;
    const maxPositionValue = balance * this.maxPositionSize;

    if (positionValue > maxPositionValue) {
      validation.isValid = false;
      validation.reasons.push(
        `Position size too large: $${positionValue.toFixed(2)} > ` +
        `max $${maxPositionValue.toFixed(2)}`
      );
    }

    // Check balance is sufficient
    if (positionValue * 1.1 > balance) { // 10% buffer
      validation.isValid = false;
      validation.reasons.push(
        `Insufficient balance for position`
      );
    }

    if (!validation.isValid) {
      logger.warn(`Position validation failed: ${validation.reasons.join(', ')}`);
    } else {
      logger.info(`✓ Position validated: $${positionValue.toFixed(2)}`);
    }

    return validation;
  }

  /**
   * Calculate stop-loss and take-profit prices
   * @param {string} side - 'Buy' or 'Sell'
   * @param {number} entryPrice - Entry price
   * @param {boolean} usePercent - Use percentage? (default true)
   * @returns {Object} - SL and TP prices
   */
  calculateLevels(side, entryPrice, usePercent = true) {
    if (side.toLowerCase() === 'buy') {
      // Long position: SL below, TP above
      return {
        stopLoss: parseFloat(
          (entryPrice * (1 - this.stopLossPercent)).toFixed(2)
        ),
        takeProfit: parseFloat(
          (entryPrice * (1 + this.takeProfitPercent)).toFixed(2)
        )
      };
    } else {
      // Short position: SL above, TP below
      return {
        stopLoss: parseFloat(
          (entryPrice * (1 + this.stopLossPercent)).toFixed(2)
        ),
        takeProfit: parseFloat(
          (entryPrice * (1 - this.takeProfitPercent)).toFixed(2)
        )
      };
    }
  }

  /**
   * Check if position should be closed (stop-loss or take-profit hit)
   * @param {Object} position - Position object
   * @param {number} currentPrice - Current market price
   * @returns {Object} - Close signal
   */
  checkExitSignal(position, currentPrice) {
    const { side, entryPrice, stopLoss, takeProfit } = position;

    const signal = {
      shouldClose: false,
      reason: null,
      pnl: 0,
      pnlPercent: 0
    };

    // Calculate PnL
    if (side === 'LONG') {
      signal.pnl = currentPrice - entryPrice;
      signal.pnlPercent = (signal.pnl / entryPrice) * 100;

      // Check stop-loss
      if (currentPrice <= stopLoss) {
        signal.shouldClose = true;
        signal.reason = 'STOP_LOSS_HIT';
      }
      // Check take-profit
      else if (currentPrice >= takeProfit) {
        signal.shouldClose = true;
        signal.reason = 'TAKE_PROFIT_HIT';
      }
    } else {
      // SHORT position
      signal.pnl = entryPrice - currentPrice;
      signal.pnlPercent = (signal.pnl / entryPrice) * 100;

      // Check stop-loss
      if (currentPrice >= stopLoss) {
        signal.shouldClose = true;
        signal.reason = 'STOP_LOSS_HIT';
      }
      // Check take-profit
      else if (currentPrice <= takeProfit) {
        signal.shouldClose = true;
        signal.reason = 'TAKE_PROFIT_HIT';
      }
    }

    if (signal.shouldClose) {
      logger.info(
        `📊 Exit Signal: ${signal.reason} - PnL: ${signal.pnlPercent.toFixed(2)}% ($${signal.pnl.toFixed(2)})`
      );
    }

    return signal;
  }

  /**
   * Update risk parameters
   * @param {Object} newParams - New parameters
   */
  updateParams(newParams) {
    if (newParams.maxPositionSize) this.maxPositionSize = newParams.maxPositionSize;
    if (newParams.maxRiskPerTrade) this.maxRiskPerTrade = newParams.maxRiskPerTrade;
    if (newParams.stopLossPercent) this.stopLossPercent = newParams.stopLossPercent;
    if (newParams.takeProfitPercent) this.takeProfitPercent = newParams.takeProfitPercent;
    
    logger.info('Risk parameters updated', newParams);
  }

  /**
   * Get current risk configuration
   * @returns {Object} - Risk config
   */
  getConfig() {
    return {
      maxPositionSize: this.maxPositionSize,
      maxRiskPerTrade: this.maxRiskPerTrade,
      maxOpenPositions: this.maxOpenPositions,
      stopLossPercent: this.stopLossPercent,
      takeProfitPercent: this.takeProfitPercent,
      minRiskReward: this.minRiskReward
    };
  }
}

module.exports = RiskManager;