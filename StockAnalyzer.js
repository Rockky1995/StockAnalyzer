import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Activity, BarChart3 } from 'lucide-react';

export default function StockAnalyzer() {
  const [symbol, setSymbol] = useState('AAPL');
  const [stockData, setStockData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPrice, setCurrentPrice] = useState(null);
  const [priceChange, setPriceChange] = useState(null);
  const [stats, setStats] = useState(null);

  // Popular stock symbols for quick selection
  const popularStocks = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'JPM'];

  // Generate simulated stock data with realistic patterns
  const generateStockData = (ticker) => {
    const data = [];
    const basePrice = Math.random() * 200 + 50;
    let price = basePrice;
    const trend = Math.random() > 0.5 ? 1 : -1;
    
    for (let i = 30; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Add some realistic volatility
      const change = (Math.random() - 0.48) * 5 + (trend * 0.3);
      price = Math.max(price + change, basePrice * 0.7);
      
      const open = price + (Math.random() - 0.5) * 2;
      const high = Math.max(price, open) + Math.random() * 3;
      const low = Math.min(price, open) - Math.random() * 3;
      const volume = Math.floor(Math.random() * 50000000 + 10000000);
      
      data.push({
        date: date.toISOString().split('T')[0],
        price: parseFloat(price.toFixed(2)),
        open: parseFloat(open.toFixed(2)),
        high: parseFloat(high.toFixed(2)),
        low: parseFloat(low.toFixed(2)),
        volume: volume,
        sma20: i < 10 ? null : parseFloat((price * (1 + (Math.random() - 0.5) * 0.02)).toFixed(2)),
        sma50: i < 20 ? null : parseFloat((price * (1 + (Math.random() - 0.5) * 0.04)).toFixed(2))
      });
    }
    
    return data;
  };

  // Calculate technical indicators
  const calculateIndicators = (data) => {
    if (data.length < 2) return null;
    
    const latest = data[data.length - 1];
    const previous = data[data.length - 2];
    const change = latest.price - previous.price;
    const changePercent = (change / previous.price) * 100;
    
    const prices = data.map(d => d.price);
    const volumes = data.map(d => d.volume);
    
    const high52Week = Math.max(...prices);
    const low52Week = Math.min(...prices);
    const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length;
    
    // Calculate simple moving averages
    const sma20 = prices.slice(-20).reduce((a, b) => a + b, 0) / Math.min(20, prices.length);
    const sma50 = prices.slice(-50).reduce((a, b) => a + b, 0) / Math.min(50, prices.length);
    
    // Calculate RSI (simplified)
    let gains = 0, losses = 0;
    for (let i = 1; i < Math.min(14, prices.length); i++) {
      const diff = prices[i] - prices[i - 1];
      if (diff > 0) gains += diff;
      else losses -= diff;
    }
    const rs = gains / Math.max(losses, 0.01);
    const rsi = 100 - (100 / (1 + rs));
    
    return {
      change: change.toFixed(2),
      changePercent: changePercent.toFixed(2),
      high52Week: high52Week.toFixed(2),
      low52Week: low52Week.toFixed(2),
      avgVolume: (avgVolume / 1000000).toFixed(2) + 'M',
      sma20: sma20.toFixed(2),
      sma50: sma50.toFixed(2),
      rsi: rsi.toFixed(2)
    };
  };

  const fetchStockData = (ticker) => {
    setLoading(true);
    setError('');
    
    // Simulate API call delay
    setTimeout(() => {
      try {
        const data = generateStockData(ticker);
        setStockData(data);
        setCurrentPrice(data[data.length - 1].price);
        
        const indicators = calculateIndicators(data);
        setStats(indicators);
        setPriceChange(parseFloat(indicators.changePercent));
        
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch stock data');
        setLoading(false);
      }
    }, 500);
  };

  useEffect(() => {
    fetchStockData(symbol);
  }, []);

  const handleSymbolChange = (newSymbol) => {
    setSymbol(newSymbol);
    fetchStockData(newSymbol);
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
          <p className="text-sm font-semibold">{payload[0].payload.date}</p>
          <p className="text-sm text-blue-600">Price: ${payload[0].value}</p>
          {payload[1] && <p className="text-sm text-green-600">SMA 20: ${payload[1].value}</p>}
          {payload[2] && <p className="text-sm text-orange-600">SMA 50: ${payload[2].value}</p>}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-indigo-600" />
              <h1 className="text-3xl font-bold text-gray-800">Stock Market Analyzer</h1>
            </div>
          </div>

          {/* Stock Symbol Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Enter Stock Symbol
            </label>
            <div className="flex gap-3">
              <input
                type="text"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                onKeyPress={(e) => e.key === 'Enter' && handleSymbolChange(symbol)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="AAPL"
              />
              <button
                onClick={() => handleSymbolChange(symbol)}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                Analyze
              </button>
            </div>
            <div className="flex gap-2 mt-3 flex-wrap">
              {popularStocks.map(stock => (
                <button
                  key={stock}
                  onClick={() => handleSymbolChange(stock)}
                  className={`px-3 py-1 rounded-full text-sm transition ${
                    symbol === stock
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {stock}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-indigo-600"></div>
              <p className="mt-4 text-gray-600">Loading stock data...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {!loading && !error && stockData.length > 0 && (
            <>
              {/* Current Price Card */}
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-6 text-white mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-4xl font-bold mb-2">{symbol}</h2>
                    <div className="flex items-center gap-3">
                      <span className="text-5xl font-bold">${currentPrice}</span>
                      <div className={`flex items-center gap-1 text-2xl ${
                        priceChange >= 0 ? 'text-green-300' : 'text-red-300'
                      }`}>
                        {priceChange >= 0 ? <TrendingUp size={28} /> : <TrendingDown size={28} />}
                        <span>{priceChange >= 0 ? '+' : ''}{priceChange}%</span>
                      </div>
                    </div>
                  </div>
                  <DollarSign className="w-20 h-20 opacity-50" />
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">52W High</p>
                  <p className="text-2xl font-bold text-blue-600">${stats?.high52Week}</p>
                </div>
                <div className="bg-red-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">52W Low</p>
                  <p className="text-2xl font-bold text-red-600">${stats?.low52Week}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Avg Volume</p>
                  <p className="text-2xl font-bold text-green-600">{stats?.avgVolume}</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">RSI (14)</p>
                  <p className="text-2xl font-bold text-purple-600">{stats?.rsi}</p>
                </div>
              </div>

              {/* Price Chart */}
              <div className="bg-white rounded-lg p-4 mb-6">
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-600" />
                  Price History (30 Days)
                </h3>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={stockData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      domain={['auto', 'auto']}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="price" 
                      stroke="#4f46e5" 
                      strokeWidth={3}
                      dot={false}
                      name="Price"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="sma20" 
                      stroke="#10b981" 
                      strokeWidth={2}
                      dot={false}
                      strokeDasharray="5 5"
                      name="SMA 20"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="sma50" 
                      stroke="#f59e0b" 
                      strokeWidth={2}
                      dot={false}
                      strokeDasharray="5 5"
                      name="SMA 50"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Volume Chart */}
              <div className="bg-white rounded-lg p-4">
                <h3 className="text-xl font-semibold mb-4">Trading Volume</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={stockData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Area 
                      type="monotone" 
                      dataKey="volume" 
                      stroke="#8b5cf6" 
                      fill="#c4b5fd"
                      name="Volume"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Technical Indicators Summary */}
              <div className="mt-6 bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-3">Technical Indicators</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">SMA 20</p>
                    <p className="text-lg font-semibold">${stats?.sma20}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">SMA 50</p>
                    <p className="text-lg font-semibold">${stats?.sma50}</p>
                  </div>
                </div>
                <div className="mt-3 text-sm text-gray-600">
                  <p className="font-semibold mb-1">RSI Interpretation:</p>
                  <p>
                    {stats?.rsi > 70 ? '⚠️ Overbought - Stock may be overvalued' :
                     stats?.rsi < 30 ? '⚠️ Oversold - Stock may be undervalued' :
                     '✓ Neutral - Stock is in normal trading range'}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="text-center text-sm text-gray-600">
          <p>Note: This demo uses simulated data for demonstration purposes.</p>
          <p>For production use, integrate with a real API like Alpha Vantage, Yahoo Finance, or IEX Cloud.</p>
        </div>
      </div>
    </div>
  );
}