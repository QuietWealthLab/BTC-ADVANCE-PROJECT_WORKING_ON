class RiskManager {
  constructor() {
    this.riskPerTrade = 0.01; // 1% of account per trade
    this.accountBalance = 10000; // Placeholder; should be fetched from exchange balance
    this.dailyLossLimit = 0.03; // 3% drawdown limit per day
    this.dailyLoss = 0;
    this.maxTradesPerDay = 5;
    this.tradesToday = 0;
  }

  /**
   * Calculates position size (qty) based on risk amount and stop loss distance.
   * @param {number} entryPrice
   * @param {number} stopLossPrice
   * @param {number} balance - Optional, uses instance balance if not provided
   * @returns {number}
   */
  calculatePositionSize(entryPrice, stopLossPrice, balance = this.accountBalance) {
    const riskAmount = balance * this.riskPerTrade;
    const riskPerUnit = Math.abs(entryPrice - stopLossPrice);
    if (riskPerUnit <= 0) return 0;

    const qty = riskAmount / riskPerUnit;
    return Number(qty.toFixed(6));
  }

  canTrade() {
    return this.dailyLoss < this.dailyLossLimit * this.accountBalance && this.tradesToday < this.maxTradesPerDay;
  }

  updateDailyLoss(loss) {
    this.dailyLoss += loss;
  }

  incrementTrades() {
    this.tradesToday++;
  }

  resetDaily() {
    this.dailyLoss = 0;
    this.tradesToday = 0;
  }
}

module.exports = { riskManager: new RiskManager() };