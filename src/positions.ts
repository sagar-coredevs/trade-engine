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

interface PositionSummary {
  exchange: string;
  symbol: string;
  side: string;
  size: number;
  entryPrice: number;
  markPrice: number;
  unrealizedPnL: number;
  liquidationPrice?: number;
  leverage: number;
}

async function fetchBinancePositions(): Promise<PositionSummary[]> {
  try {
    console.log('Fetching Binance positions...');
    const positions = await binanceClient.getPositions();

    const activePositions: PositionSummary[] = [];

    for (const position of positions) {
      const positionAmt = parseFloat(String(position.positionAmt));

      if (positionAmt !== 0) {
        const side = positionAmt > 0 ? 'LONG' : 'SHORT';
        const size = Math.abs(positionAmt);

        activePositions.push({
          exchange: 'Binance',
          symbol: position.symbol,
          side: side,
          size: size,
          entryPrice: parseFloat(String(position.entryPrice)),
          markPrice: parseFloat(String(position.markPrice)),
          unrealizedPnL: parseFloat(String(position.unRealizedProfit)),
          liquidationPrice: position.liquidationPrice ? parseFloat(String(position.liquidationPrice)) : undefined,
          leverage: parseFloat(String(position.leverage)),
        });
      }
    }

    console.log(`Found ${activePositions.length} active positions on Binance`);
    return activePositions;
  } catch (error) {
    console.error('Error fetching Binance positions:', error);
    return [];
  }
}

async function fetchBybitPositions(): Promise<PositionSummary[]> {
  try {
    console.log('Fetching Bybit positions...');
    const response = await bybitClient.getPositionInfo({
      category: 'linear',
    });

    const activePositions: PositionSummary[] = [];

    if (response.result && response.result.list) {
      for (const position of response.result.list) {
        const positionSize = parseFloat(position.size);

        if (positionSize !== 0) {
          activePositions.push({
            exchange: 'Bybit',
            symbol: position.symbol,
            side: position.side,
            size: positionSize,
            entryPrice: parseFloat(position.avgPrice),
            markPrice: parseFloat(position.markPrice),
            unrealizedPnL: parseFloat(position.unrealisedPnl),
            liquidationPrice: position.liqPrice ? parseFloat(position.liqPrice) : undefined,
            leverage: position.leverage ? parseFloat(position.leverage) : 1,
          });
        }
      }
    }

    console.log(`Found ${activePositions.length} active positions on Bybit`);
    return activePositions;
  } catch (error) {
    console.error('Error fetching Bybit positions:', error);
    return [];
  }
}

async function fetchAllPositions(): Promise<PositionSummary[]> {
  console.log('Fetching all positions from both exchanges...\n');

  const [binancePositions, bybitPositions] = await Promise.all([
    fetchBinancePositions(),
    fetchBybitPositions()
  ]);

  const allPositions = [...binancePositions, ...bybitPositions];

  console.log(`\n=== POSITION SUMMARY ===`);
  console.log(`Total active positions: ${allPositions.length}`);

  if (allPositions.length === 0) {
    console.log('No active positions found on either exchange.');
    return allPositions;
  }

  // Group by exchange
  const binancePos = allPositions.filter(p => p.exchange === 'Binance');
  const bybitPos = allPositions.filter(p => p.exchange === 'Bybit');

  console.log(`Binance: ${binancePos.length} positions`);
  console.log(`Bybit: ${bybitPos.length} positions\n`);

  // Display positions
  allPositions.forEach((pos, index) => {
    console.log(`${index + 1}. ${pos.exchange} - ${pos.symbol}`);
    console.log(`   Side: ${pos.side}`);
    console.log(`   Size: ${pos.size.toFixed(6)}`);
    console.log(`   Entry Price: $${pos.entryPrice.toFixed(2)}`);
    console.log(`   Mark Price: $${pos.markPrice.toFixed(2)}`);
    console.log(`   Leverage: ${pos.leverage}x`);
    console.log(`   Unrealized PnL: $${pos.unrealizedPnL.toFixed(2)}`);
    if (pos.liquidationPrice) {
      console.log(`   Liquidation Price: $${pos.liquidationPrice.toFixed(2)}`);
    }
    console.log('');
  });

  // Calculate totals
  const totalPnL = allPositions.reduce((sum, pos) => sum + pos.unrealizedPnL, 0);
  console.log(`Total Unrealized PnL: $${totalPnL.toFixed(2)}\n`);

  return allPositions;
}

async function getPositionsSummary(): Promise<{
  totalPositions: number;
  binancePositions: number;
  bybitPositions: number;
  totalPnL: number;
  positions: PositionSummary[];
}> {
  const positions = await fetchAllPositions();

  const totalPnL = positions.reduce((sum, pos) => sum + pos.unrealizedPnL, 0);
  const binancePositions = positions.filter(p => p.exchange === 'Binance').length;
  const bybitPositions = positions.filter(p => p.exchange === 'Bybit').length;

  return {
    totalPositions: positions.length,
    binancePositions,
    bybitPositions,
    totalPnL,
    positions
  };
}

// Export functions for use in other files
export {
  fetchBinancePositions,
  fetchBybitPositions,
  fetchAllPositions,
  getPositionsSummary,
  type PositionSummary
};

// If run directly
if (require.main === module) {
  fetchAllPositions();
}
