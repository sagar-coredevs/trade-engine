import { USDMClient } from 'binance';
import { RestClientV5 } from 'bybit-api';

// Binance client
const binanceClient = new USDMClient({
  api_key: "fxjdEhqAQOTWaC1qXsneOSUDyfXCF9AUvs1KdDOCk80XoSkrVnHvNqKqzQnAB3ts",
  api_secret: "AXYmtjXzuc5v1ubaai8LWGniZYzXvVOpSjUHR45cT26A4oMzXxrKbcHHI70ZrB8y",
  testnet: true,
});

// Bybit client
const bybitClient = new RestClientV5({
  key: "RQk33WOZsfzpDEylpu",
  secret: "Q6Y2BITTuqxnP1Lem1h4LTsAM5x7qKzMui23",
  demoTrading: true,
});

async function cancelAllBinanceOrders() {
  try {
    console.log('Fetching Binance open orders...');

    // Get all open orders
    const openOrders = await binanceClient.getAllOpenOrders();

    if (!openOrders || openOrders.length === 0) {
      console.log('No open orders found on Binance');
      return;
    }

    console.log(`Found ${openOrders.length} open orders on Binance`);

    // Cancel orders by symbol
    const symbols = [...new Set(openOrders.map(order => order.symbol))];

    for (const symbol of symbols) {
      try {
        console.log(`Cancelling all orders for ${symbol}...`);
        const cancelResult = await binanceClient.cancelAllOpenOrders({ symbol });
        console.log(`Cancelled orders for ${symbol}:`, cancelResult);
      } catch (error) {
        console.error(`Error cancelling orders for ${symbol}:`, error);
      }
    }

    console.log('Finished cancelling all Binance orders');
  } catch (error) {
    console.error('Error fetching Binance open orders:', error);
  }
}

async function cancelAllBybitOrders() {
  try {
    console.log('Fetching Bybit open orders...');

    // Check different categories with appropriate parameters
    // Note: Linear category requires symbol parameter
    const categories = [
      { name: 'linear', params: { category: 'linear', symbol: 'BTCUSDT' } },
      { name: 'inverse', params: { category: 'inverse' } },
      { name: 'spot', params: { category: 'spot' } }
    ];
    let totalOrdersFound = 0;

    for (const categoryConfig of categories) {
      try {
        console.log(`Checking ${categoryConfig.name} orders...`);
        const response = await bybitClient.getActiveOrders(categoryConfig.params as any);

        console.log(`${categoryConfig.name} response:`, {
          retCode: response.retCode,
          retMsg: response.retMsg,
          hasResult: !!response.result,
          listLength: response.result?.list?.length || 0
        });

        if (response.result && response.result.list && response.result.list.length > 0) {
          const openOrders = response.result.list;
          console.log(`Found ${openOrders.length} open orders in ${categoryConfig.name} category`);
          totalOrdersFound += openOrders.length;

          // Log order details
          openOrders.forEach((order, index) => {
            console.log(`  Order ${index + 1}: ${order.symbol} ${order.side} ${order.orderType} ${order.qty} @ ${order.price}`);
          });

          // Cancel orders for this category
          try {
            console.log(`Cancelling all ${categoryConfig.name} orders...`);
            const cancelResult = await bybitClient.cancelAllOrders(categoryConfig.params as any);
            console.log(`Cancelled ${categoryConfig.name} orders:`, cancelResult);
          } catch (cancelError) {
            console.error(`Error cancelling ${categoryConfig.name} orders:`, cancelError);
          }
        } else {
          console.log(`No open orders found in ${categoryConfig.name} category`);
        }
      } catch (categoryError) {
        console.error(`Error checking ${categoryConfig.name} orders:`, categoryError);
      }
    }

    // Also check for conditional orders (stop orders)
    try {
      console.log('Checking for conditional orders...');
      const conditionalResponse = await bybitClient.getActiveOrders({
        category: 'linear',
        orderFilter: 'StopOrder'
      } as any);

      console.log('Conditional orders response:', {
        retCode: conditionalResponse.retCode,
        retMsg: conditionalResponse.retMsg,
        hasResult: !!conditionalResponse.result,
        listLength: conditionalResponse.result?.list?.length || 0
      });

      if (conditionalResponse.result && conditionalResponse.result.list && conditionalResponse.result.list.length > 0) {
        const conditionalOrders = conditionalResponse.result.list;
        console.log(`Found ${conditionalOrders.length} conditional orders`);
        totalOrdersFound += conditionalOrders.length;

        conditionalOrders.forEach((order, index) => {
          console.log(`  Conditional Order ${index + 1}: ${order.symbol} ${order.side} ${order.orderType} ${order.qty} @ ${order.triggerPrice}`);
        });

        // Cancel conditional orders
        try {
          console.log('Cancelling conditional orders...');
          const cancelResult = await bybitClient.cancelAllOrders({
            category: 'linear',
            orderFilter: 'StopOrder'
          } as any);
          console.log('Cancelled conditional orders:', cancelResult);
        } catch (cancelError) {
          console.error('Error cancelling conditional orders:', cancelError);
        }
      }
    } catch (conditionalError) {
      console.error('Error checking conditional orders:', conditionalError);
    }

    if (totalOrdersFound === 0) {
      console.log('No open orders found on Bybit in any category');
    } else {
      console.log(`Total orders cancelled: ${totalOrdersFound}`);
    }

    console.log('Finished cancelling all Bybit orders');
  } catch (error) {
    console.error('Error in cancelAllBybitOrders:', error);
  }
}

async function cancelAllOrders() {
  console.log('Starting to cancel all open orders...');

  await cancelAllBinanceOrders();
  await cancelAllBybitOrders();

  console.log('Finished cancelling all open orders on both exchanges');
}

async function closeAllBinancePositions() {
  try {
    console.log('Fetching Binance positions...');
    const positions = await binanceClient.getPositions();

    if (!positions || positions.length === 0) {
      console.log('No open positions found on Binance');
      return;
    }

    console.log(`Found ${positions.length} positions on Binance`);

    for (const position of positions) {
      const positionAmt = parseFloat(String(position.positionAmt));

      if (positionAmt !== 0) {
        const side = positionAmt > 0 ? 'SELL' : 'BUY';
        const quantity = Math.abs(positionAmt);

        console.log(`Closing ${position.symbol} position: ${positionAmt} -> ${side} ${quantity}`);

        try {
          const order = await binanceClient.submitNewOrder({
            symbol: position.symbol,
            side: side,
            type: 'MARKET',
            quantity: quantity,
            reduceOnly: 'true',
          });

          console.log(`Closed ${position.symbol} position:`, order);
        } catch (error) {
          console.error(`Error closing ${position.symbol} position:`, error);
        }
      }
    }

    console.log('Finished closing all Binance positions');
  } catch (error) {
    console.error('Error fetching Binance positions:', error);
  }
}

async function closeAllBybitPositions() {
  try {
    console.log('Fetching Bybit positions...');
    const response = await bybitClient.getPositionInfo({
      category: 'linear',
    });

    if (!response.result || !response.result.list || response.result.list.length === 0) {
      console.log('No open positions found on Bybit');
      return;
    }

    const positions = response.result.list;
    console.log(`Found ${positions.length} positions on Bybit`);

    for (const position of positions) {
      const positionSize = parseFloat(position.size);

      if (positionSize !== 0) {
        const side = position.side === 'Buy' ? 'Sell' : 'Buy';
        const quantity = positionSize.toString();

        console.log(`Closing ${position.symbol} position: ${position.side} ${positionSize} -> ${side} ${quantity}`);

        try {
          const order = await bybitClient.submitOrder({
            category: 'linear',
            symbol: position.symbol,
            side: side,
            orderType: 'Market',
            qty: quantity,
            reduceOnly: true,
          });

          console.log(`Closed ${position.symbol} position:`, order);
        } catch (error) {
          console.error(`Error closing ${position.symbol} position:`, error);
        }
      }
    }

    console.log('Finished closing all Bybit positions');
  } catch (error) {
    console.error('Error fetching Bybit positions:', error);
  }
}

async function closeAllPositions() {
  console.log('Starting to close all positions and cancel all orders...');

  // First cancel all orders to avoid conflicts
  await cancelAllOrders();

  // Then close all positions
  await closeAllBinancePositions();
  await closeAllBybitPositions();

  console.log('Finished closing all positions and cancelling all orders on both exchanges');
}

// Export functions for use in other files
export { 
  cancelAllBinanceOrders, 
  cancelAllBybitOrders, 
  cancelAllOrders,
  closeAllBinancePositions, 
  closeAllBybitPositions, 
  closeAllPositions 
};

async function main() {
    try {
        await closeAllPositions();
    } catch (error) {
        console.error('Error in main function:', error);
    }
}

main();
