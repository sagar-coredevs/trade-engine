import { RestClientV5 } from 'bybit-api';

const rest = new RestClientV5({
  key: "RQk33WOZsfzpDEylpu",
  secret: "Q6Y2BITTuqxnP1Lem1h4LTsAM5x7qKzMui23",
  demoTrading: true,
});

async function createMarketOrder() {
  try {
    // create order with 1 sl and 3 tp targets
    const order = await rest.submitOrder({
      category: 'linear',
      symbol: 'BTCUSDT',
      side: 'Buy',
      orderType: 'Market',
      qty: '0.01',
    });
    console.log(order);

    // Place stop loss order
    const slOrder = await rest.submitOrder({
      category: 'linear',
      symbol: 'BTCUSDT',
      side: 'Sell',
      orderType: 'Market',
      qty: '0.01',
      triggerPrice: '65000',
      triggerDirection: 2,
      reduceOnly: true,
    });
    console.log('SL Order:', slOrder);

    // Place 3 take profit orders
    const tpPrices = ['75000', '80000', '85000'];
    for (const tp of tpPrices) {
      const tpOrder = await rest.submitOrder({
        category: 'linear',
        symbol: 'BTCUSDT',
        side: 'Sell',
        orderType: 'Market',
        qty: '0.003',
        triggerPrice: tp,
        triggerDirection: 1,
        reduceOnly: true,
      });
      console.log('TP Order:', tpOrder);
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

async function createLimitOrderOrder() {
  try {
    const order = await rest.submitOrder({
      category: 'linear',
      symbol: 'BTCUSDT',
      side: 'Buy',
      orderType: 'Limit',
      qty: '0.01',
      price: '70000',
      timeInForce: 'GTC',
    });
    console.log('Limit Order:', order);

    // Place stop loss order
    const slOrder = await rest.submitOrder({
      category: 'linear',
      symbol: 'BTCUSDT',
      side: 'Sell',
      orderType: 'Market',
      qty: '0.01',
      triggerPrice: '65000',
      triggerDirection: 2,
      reduceOnly: true,
    });
    console.log('SL Order:', slOrder);

    // Place 3 take profit orders
    const tpPrices = ['75000', '80000', '85000'];
    for (const tp of tpPrices) {
      const tpOrder = await rest.submitOrder({
        category: 'linear',
        symbol: 'BTCUSDT',
        side: 'Sell',
        orderType: 'Market',
        qty: '0.003',
        triggerPrice: tp,
        triggerDirection: 1,
        reduceOnly: true,
      });
      console.log('TP Order:', tpOrder);
    }
  } catch (error) {
    console.error('Error in limit order:', error);
  }
}

async function getBalance() {
  try {
    const balance = await rest.getWalletBalance({
      accountType: 'UNIFIED',
    });
    console.log('Balance:', balance);
  } catch (error) {
    console.error('Error fetching balance:', error);
  }
}

async function getPositions() {
  try {
    const positions = await rest.getPositionInfo({
      category: 'linear',
      symbol: 'BTCUSDT',
    });
    console.log('Positions:', positions);
  } catch (error) {
    console.error('Error fetching positions:', error);
  }
}

async function changeMarginMode(symbol: string, marginMode: 'ISOLATED' | 'REGULAR', leverage: number = 10) {
  try {
    const result = await rest.switchIsolatedMargin({
      category: 'linear',
      symbol: symbol,
      tradeMode: marginMode === 'ISOLATED' ? 1 : 0, // 1 for isolated, 0 for cross
      buyLeverage: leverage.toString(),
      sellLeverage: leverage.toString(),
    });
    console.log(`Margin mode changed to ${marginMode} for ${symbol} with leverage ${leverage}:`, result);
    return result;
  } catch (error) {
    console.error(`Error changing margin mode for ${symbol}:`, error);
    throw error;
  }
}

async function main() {
  await getBalance();
  await getPositions();
  await createMarketOrder();
  await createLimitOrderOrder();
}

main();

