import { USDMClient } from 'binance';

const usdm = new USDMClient({
  api_key: "fxjdEhqAQOTWaC1qXsneOSUDyfXCF9AUvs1KdDOCk80XoSkrVnHvNqKqzQnAB3ts",
  api_secret: "AXYmtjXzuc5v1ubaai8LWGniZYzXvVOpSjUHR45cT26A4oMzXxrKbcHHI70ZrB8y",
  testnet: true,
});

async function createMarketOrder() {
try {
    // const balance = await usdm.getBalanceV3();
    // console.log(balance);

    // create order with 1 sl and 3 tp targets
    const order = await usdm.submitNewOrder({
      symbol: 'BTCUSDT',
      side: 'BUY',
      type: 'MARKET',
      quantity: 0.009,
    });
    console.log(order);

    // Place stop loss order
    const slOrder = await usdm.submitNewAlgoOrder({
      algoType: 'CONDITIONAL',
      type: 'STOP_MARKET',
      symbol: 'BTCUSDT',
      side: 'SELL',
      quantity: 0.009,
      triggerPrice: 65000,
      reduceOnly: 'true',
    });
    console.log('SL Order:', slOrder);

    // Place 3 take profit orders
    const tpPrices = [75000, 80000, 85000];
    for (const tp of tpPrices) {
      const tpOrder = await usdm.submitNewAlgoOrder({
        algoType: 'CONDITIONAL',
        type: 'TAKE_PROFIT_MARKET',
        symbol: 'BTCUSDT',
        side: 'SELL',
        quantity: 0.003,
        triggerPrice: tp,
        reduceOnly: 'true',
      });
      console.log('TP Order:', tpOrder);
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

async function createLimitOrderOrder() {
  try {
    const order = await usdm.submitNewOrder({
      symbol: 'BTCUSDT',
      side: 'BUY',
      type: 'LIMIT',
      quantity: 0.009,
      price: 70000, // Set a limit price (adjust as needed)
      timeInForce: 'GTC',
    });
    console.log('Limit Order:', order);

    // Place stop loss order
    const slOrder = await usdm.submitNewAlgoOrder({
      algoType: 'CONDITIONAL',
      type: 'STOP_MARKET',
      symbol: 'BTCUSDT',
      side: 'SELL',
      quantity: 0.009,
      triggerPrice: 65000,
      reduceOnly: 'true',
    });
    console.log('SL Order:', slOrder);

    // Place 3 take profit orders
    const tpPrices = [75000, 80000, 85000];
    for (const tp of tpPrices) {
      const tpOrder = await usdm.submitNewAlgoOrder({
        algoType: 'CONDITIONAL',
        type: 'TAKE_PROFIT_MARKET',
        symbol: 'BTCUSDT',
        side: 'SELL',
        quantity: 0.003,
        triggerPrice: tp,
        reduceOnly: 'true',
      });
      console.log('TP Order:', tpOrder);
    }
  } catch (error) {
    console.error('Error in limit order:', error);
  }
}

async function getPositions() {
  try {
    console.log('Fetching positions...');
    const positions = await usdm.getPositionsV3();
    console.log('Positions:', positions);
  } catch (error) {
    console.error('Error fetching positions:', error);
  }
}

async function changeMarginType(symbol: string, marginType: 'ISOLATED' | 'CROSSED') {
  try {
    const result = await usdm.setMarginType({
      symbol: symbol,
      marginType: marginType,
    });
    console.log(`Margin type changed to ${marginType} for ${symbol}:`, result);
    return result;
  } catch (error) {
    console.error(`Error changing margin type for ${symbol}:`, error);
    throw error;
  }
}

async function main() {
  await getPositions();
  await createMarketOrder();
  await createLimitOrderOrder();
}

main();