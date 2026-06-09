/**
 * 银行类
 * 管理银行资金和交易
 */

export class Bank {
  constructor() {
    this.money = Infinity; // 银行资金无限
    this.transactions = [];
  }

  /**
   * 增加银行资金
   * @param {number} amount - 金额
   */
  addMoney(amount) {
    this.transactions.push({
      type: 'income',
      amount,
      timestamp: Date.now(),
    });
  }

  /**
   * 减少银行资金
   * @param {number} amount - 金额
   */
  payMoney(amount) {
    this.transactions.push({
      type: 'expense',
      amount,
      timestamp: Date.now(),
    });
  }

  /**
   * 获取交易历史
   * @returns {Array} 交易历史
   */
  getTransactions() {
    return [...this.transactions];
  }

  /**
   * 清空交易历史
   */
  clearTransactions() {
    this.transactions = [];
  }

  /**
   * 获取银行状态
   * @returns {object} 银行状态
   */
  getState() {
    return {
      transactionCount: this.transactions.length,
    };
  }
}
