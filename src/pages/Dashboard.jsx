import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Users, 
  Package, 
  TrendingUp,
  AlertCircle,
  ShoppingBag
} from 'lucide-react';
import Card from '../components/Card';
import { formatCurrency } from '../utils/helpers';
import { db } from '../firebase/config';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalSales: 0,
    todaySales: 0,
    totalStaff: 0,
    lowStockItems: 0,
    presentToday: 0,
    totalBills: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentBills, setRecentBills] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Get today's date range
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Fetch today's sales
      const salesQuery = query(
        collection(db, 'sales'),
        where('date', '>=', today),
        where('date', '<', tomorrow)
      );
      const salesSnapshot = await getDocs(salesQuery);
      const todaySales = salesSnapshot.docs.reduce(
        (sum, doc) => sum + (doc.data().total || 0),
        0
      );

      // Fetch all sales for total
      const allSalesSnapshot = await getDocs(collection(db, 'sales'));
      const totalSales = allSalesSnapshot.docs.reduce(
        (sum, doc) => sum + (doc.data().total || 0),
        0
      );

      // Fetch staff count
      const staffSnapshot = await getDocs(collection(db, 'users'));
      const totalStaff = staffSnapshot.size;

      // Fetch today's attendance
      const attendanceQuery = query(
        collection(db, 'attendance'),
        where('date', '>=', today),
        where('date', '<', tomorrow),
        where('punchIn', '!=', null)
      );
      const attendanceSnapshot = await getDocs(attendanceQuery);
      const presentToday = attendanceSnapshot.size;

      // Fetch low stock items
      const stockQuery = query(
        collection(db, 'stock'),
        where('quantity', '<=', 10)
      );
      const stockSnapshot = await getDocs(stockQuery);
      const lowStockItems = stockSnapshot.size;

      // Fetch recent bills
      const recentBillsQuery = query(
        collection(db, 'sales'),
        orderBy('date', 'desc'),
        limit(5)
      );
      const recentBillsSnapshot = await getDocs(recentBillsQuery);
      const bills = recentBillsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setStats({
        totalSales,
        todaySales,
        totalStaff,
        lowStockItems,
        presentToday,
        totalBills: allSalesSnapshot.size
      });
      setRecentBills(bills);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600">Overview of your store performance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        <Card
          title="Total Sales"
          value={formatCurrency(stats.totalSales)}
          icon={DollarSign}
          color="primary"
          trend="up"
          trendValue="12%"
        />
        
        <Card
          title="Today's Sales"
          value={formatCurrency(stats.todaySales)}
          icon={TrendingUp}
          color="blue"
          trend="up"
          trendValue="8%"
        />
        
        <Card
          title="Staff Present"
          value={`${stats.presentToday}/${stats.totalStaff}`}
          icon={Users}
          color="purple"
        />
        
        <Card
          title="Total Bills"
          value={stats.totalBills}
          icon={ShoppingBag}
          color="orange"
        />
        
        <Card
          title="Low Stock Alert"
          value={stats.lowStockItems}
          icon={AlertCircle}
          color="red"
        />
        
        <Card
          title="Total Products"
          value="150"
          icon={Package}
          color="primary"
        />
      </div>

      {/* Recent Bills */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Bills</h2>
        
        {recentBills.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No bills yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Bill ID
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Customer
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase hidden sm:table-cell">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentBills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">
                      #{bill.id.slice(0, 8)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {bill.customerName || 'Walk-in'}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                      {formatCurrency(bill.total)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden sm:table-cell">
                      {new Date(bill.date?.toDate()).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        Paid
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow text-center">
          <ShoppingBag className="w-8 h-8 text-primary-600 mx-auto mb-2" />
          <p className="font-semibold text-gray-800">New Bill</p>
        </button>
        
        <button className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow text-center">
          <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
          <p className="font-semibold text-gray-800">Add Staff</p>
        </button>
        
        <button className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow text-center">
          <Package className="w-8 h-8 text-orange-600 mx-auto mb-2" />
          <p className="font-semibold text-gray-800">Update Stock</p>
        </button>
        
        <button className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow text-center">
          <TrendingUp className="w-8 h-8 text-purple-600 mx-auto mb-2" />
          <p className="font-semibold text-gray-800">View Reports</p>
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
