import React from 'react';
import { Package, TrendingUp, Clock, CheckCircle, XCircle, DollarSign } from 'lucide-react';

const StatsCards = ({ stats }) => {
  // stats shape from backend: { orders: { total, pending, delivered, cancelled }, payments: { totalRevenue, paid } }
  const ordersStats = stats.orders || {};
  const paymentsStats = stats.payments || {};

  const totalOrders = ordersStats.total || 0;
  const totalRevenue = paymentsStats.totalRevenue || 0;
  const pendingOrders = ordersStats.pending || 0;
  const completedOrders = ordersStats.delivered || 0;
  const cancelledOrders = ordersStats.cancelled || 0;
  const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  const cards = [
    {
      title: 'Total Orders',
      value: totalOrders,
      icon: Package,
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      title: 'Total Revenue',
      value: `${totalRevenue.toLocaleString()} ETB`,
      icon: DollarSign,
      color: 'bg-jiji-green',
      textColor: 'text-jiji-green'
    },
    {
      title: 'Pending Orders',
      value: pendingOrders,
      icon: Clock,
      color: 'bg-jiji-orange',
      textColor: 'text-jiji-orange'
    },
    {
      title: 'Delivered',
      value: completedOrders,
      icon: CheckCircle,
      color: 'bg-green-500',
      textColor: 'text-green-600'
    },
    {
      title: 'Cancelled',
      value: cancelledOrders,
      icon: XCircle,
      color: 'bg-red-500',
      textColor: 'text-red-600'
    },
    {
      title: 'Avg Order Value',
      value: `${averageOrderValue.toLocaleString()} ETB`,
      icon: TrendingUp,
      color: 'bg-purple-500',
      textColor: 'text-purple-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      {cards.map((card, index) => (
        <div key={index} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium mb-1">{card.title}</p>
              <p className={`text-2xl font-bold ${card.textColor}`}>{card.value}</p>
            </div>
            <div className={`${card.color} p-3 rounded-full`}>
              <card.icon className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
