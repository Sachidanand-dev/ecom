import { useState, useEffect } from 'react';
import { Spinner, Button, StatCard } from '../../components';
import api from '../../lib/api';

interface SalesDataPoint {
  _id: string;
  revenue: number;
  orders: number;
  avgOrderValue: number;
}

export default function ReportsPage() {
  const [salesData, setSalesData] = useState<SalesDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));

  const fetchReport = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      const res = await api.get(`/admin/sales-report?${params.toString()}`);
      setSalesData(res.data.data.salesData || []);
    } catch { /* handled */ }
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchReport(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    fetchReport();
  };

  const totalRevenue = salesData.reduce((sum, d) => sum + d.revenue, 0);
  const totalOrders = salesData.reduce((sum, d) => sum + d.orders, 0);
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Find max revenue for chart scaling
  const maxRevenue = Math.max(...salesData.map((d) => d.revenue), 1);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Sales Reports</h1>

      {/* Date Filter */}
      <form onSubmit={handleFilter} className="flex flex-wrap gap-3 items-end mb-6 bg-white rounded-xl shadow-sm p-4">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>
        <Button type="submit" variant="primary" size="sm">Apply</Button>
      </form>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
            <StatCard title="Total Revenue" value={`₹${totalRevenue.toLocaleString('en-IN')}`} icon="💰" />
            <StatCard title="Total Orders" value={totalOrders.toString()} icon="📋" />
            <StatCard title="Avg. Order Value" value={`₹${Math.round(avgOrderValue).toLocaleString('en-IN')}`} icon="📊" />
          </div>

          {/* Bar Chart */}
          {salesData.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
              <h2 className="font-semibold text-gray-800 mb-4">Daily Revenue</h2>
              <div className="flex items-end gap-1 h-48">
                {salesData.map((d) => {
                  const heightPct = maxRevenue > 0 ? (d.revenue / maxRevenue) * 100 : 0;
                  return (
                    <div key={d._id} className="flex-1 flex flex-col items-center group relative" title={`${d._id}: ₹${d.revenue.toLocaleString('en-IN')} (${d.orders} orders)`}>
                      <span className="text-[10px] text-gray-500 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        ₹{Math.round(d.revenue).toLocaleString('en-IN')}
                      </span>
                      <div className="w-full bg-indigo-500 rounded-t hover:bg-indigo-600 transition-colors" style={{ height: `${Math.max(heightPct, 1)}%` }} />
                      <span className="text-[10px] text-gray-400 mt-1 rotate-45 origin-left whitespace-nowrap">
                        {new Date(d._id).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Data Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium text-right">Revenue</th>
                    <th className="px-4 py-3 font-medium text-right">Orders</th>
                    <th className="px-4 py-3 font-medium text-right">Avg. Order</th>
                  </tr>
                </thead>
                <tbody>
                  {salesData.length === 0 ? (
                    <tr><td colSpan={4} className="text-center py-12 text-gray-400">No data for selected period</td></tr>
                  ) : (
                    salesData.map((d) => (
                      <tr key={d._id} className="border-t hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-gray-700">
                          {new Date(d._id).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="px-4 py-3 text-right font-medium">₹{d.revenue.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3 text-right">{d.orders}</td>
                        <td className="px-4 py-3 text-right text-gray-600">₹{Math.round(d.avgOrderValue).toLocaleString('en-IN')}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {salesData.length > 0 && (
            <p className="text-xs text-gray-400 mt-3 text-right">
              Showing {salesData.length} day{salesData.length !== 1 ? 's' : ''} of data
            </p>
          )}
        </>
      )}
    </div>
  );
}