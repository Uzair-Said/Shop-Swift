import React, { useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { FaMoneyBillWave, FaShoppingBag, FaChartLine, FaExclamationTriangle } from 'react-icons/fa';
import { useSettings } from '../../context/SettingsContext';
import './AnalyticsDashboard.css';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

const AnalyticsDashboard = ({ orders = [], products = [] }) => {
  const { settings } = useSettings();
  const lowStockThreshold = settings?.lowStockThreshold || 5;

  const metrics = useMemo(() => {
    let totalRevenue = 0;
    
    // Revenue Data for Line Chart (grouped by date)
    const revenueByDateMap = {};
    
    // Status Data for Pie Chart
    const statusCounts = {
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0
    };

    // Product sales tracking
    const productSales = {};

    orders.forEach(order => {
      // Status
      const status = order.status?.toLowerCase() || 'processing';
      if (statusCounts[status] !== undefined) {
        statusCounts[status]++;
      } else {
        statusCounts[status] = 1;
      }

      // Revenue (only count if not cancelled)
      if (status !== 'cancelled') {
        const orderTotal = Number(order.total || 0);
        totalRevenue += orderTotal;

        // Group by Date
        const dateStr = order.date ? new Date(order.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Unknown';
        revenueByDateMap[dateStr] = (revenueByDateMap[dateStr] || 0) + orderTotal;

        // Top Products
        if (order.items && Array.isArray(order.items)) {
          order.items.forEach(item => {
            if (!productSales[item.id]) {
              productSales[item.id] = { name: item.Name, qty: 0, revenue: 0 };
            }
            productSales[item.id].qty += Number(item.qty || 1);
            productSales[item.id].revenue += (Number(item.price || 0) * Number(item.qty || 1));
          });
        }
      }
    });

    const totalOrders = orders.length;
    const aov = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : 0;

    // Formatting chart data
    const revenueData = Object.keys(revenueByDateMap)
      .map(date => ({ date, revenue: revenueByDateMap[date] }))
      // In a real app we'd sort these by actual Date objects, but this works for demo
      .slice(-14); // Last 14 days with orders

    const statusData = Object.keys(statusCounts)
      .filter(key => statusCounts[key] > 0)
      .map(key => ({
        name: key.charAt(0).toUpperCase() + key.slice(1),
        value: statusCounts[key]
      }));

    // Top 5 products
    const topProducts = Object.values(productSales)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return { totalRevenue, totalOrders, aov, revenueData, statusData, topProducts };
  }, [orders]);

  // Inventory Health
  const inventoryAlerts = useMemo(() => {
    const alerts = [];
    products.forEach(p => {
      if (p.variants && p.variants.length > 0) {
        // Check variants
        p.variants.forEach(v => {
          const qty = Number(v.quantity || 0);
          if (qty < lowStockThreshold) {
            alerts.push({ id: `${p.id}-${v.id}`, Name: `${p.Name} (${v.name})`, quantity: qty });
          }
        });
      } else {
        // Check main product
        const qty = Number(p.quantity || 0);
        if (qty < lowStockThreshold) {
          alerts.push({ id: p.id, Name: p.Name, quantity: qty });
        }
      }
    });
    return alerts.sort((a, b) => a.quantity - b.quantity);
  }, [products, lowStockThreshold]);

  return (
    <div className="analytics-dashboard">
      
      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#e0e7ff', color: '#4f46e5' }}>
            <FaMoneyBillWave />
          </div>
          <div className="kpi-content">
            <p>Total Revenue</p>
            <h3>Rs. {metrics.totalRevenue.toLocaleString()}</h3>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}>
            <FaShoppingBag />
          </div>
          <div className="kpi-content">
            <p>Total Orders</p>
            <h3>{metrics.totalOrders}</h3>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
            <FaChartLine />
          </div>
          <div className="kpi-content">
            <p>Average Order Value</p>
            <h3>Rs. {Number(metrics.aov).toLocaleString()}</h3>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        {/* Revenue Line Chart */}
        <div className="chart-card">
          <h3>Revenue Over Time</h3>
          {metrics.revenueData.length > 0 ? (
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics.revenueData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                    formatter={(value) => [`Rs. ${value}`, 'Revenue']}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-chart">No revenue data available</div>
          )}
        </div>

        {/* Order Status Pie Chart */}
        <div className="chart-card">
          <h3>Order Status Distribution</h3>
          {metrics.statusData.length > 0 ? (
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {metrics.statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-chart">No order data available</div>
          )}
        </div>
      </div>

      <div className="lists-grid">
        {/* Top Products */}
        <div className="list-card">
          <h3>Top Performing Products</h3>
          {metrics.topProducts.length > 0 ? (
            <ul className="ranked-list">
              {metrics.topProducts.map((product, index) => (
                <li key={index} className="ranked-item">
                  <div className="ranked-info">
                    <span className="rank-number">{index + 1}</span>
                    <span className="rank-name">{product.name}</span>
                  </div>
                  <div className="rank-stats">
                    <span className="rank-qty">{product.qty} sold</span>
                    <span className="rank-rev">Rs. {product.revenue.toLocaleString()}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-list">No sales data available</div>
          )}
        </div>

        {/* Inventory Health */}
        <div className="list-card inventory-alerts">
          <h3>Inventory Health Alerts</h3>
          {inventoryAlerts.length > 0 ? (
            <ul className="alert-list">
              {inventoryAlerts.map(product => {
                const qty = Number(product.quantity || 0);
                const isOutOfStock = qty <= 0;
                
                return (
                  <li key={product.id} className={`alert-item ${isOutOfStock ? 'danger' : 'warning'}`}>
                    <div className="alert-icon">
                      <FaExclamationTriangle />
                    </div>
                    <div className="alert-info">
                      <span className="alert-name">{product.Name}</span>
                      <span className="alert-msg">
                        {isOutOfStock ? 'Out of Stock!' : `Only ${qty} left in stock`}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="empty-list success">
              <span style={{ fontSize: '24px', marginBottom: '10px', display: 'block' }}>🎉</span>
              All products are well stocked!
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default AnalyticsDashboard;
