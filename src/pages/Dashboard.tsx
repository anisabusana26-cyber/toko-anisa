import { useOrderStore, useProductStore } from '@/src/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays } from 'date-fns';
import { DollarSign, ShoppingBag, Package } from 'lucide-react';

export default function Dashboard() {
  const { orders } = useOrderStore();
  const { products } = useProductStore();

  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
  const totalOrders = orders.length;
  const totalProducts = products.length;

  // Mock data for chart if no orders
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dateStr = format(date, 'MMM dd');
    
    const dayOrders = orders.filter(o => format(new Date(o.date), 'MMM dd') === dateStr);
    const revenue = dayOrders.reduce((sum, o) => sum + o.total, 0);

    return {
      name: dateStr,
      revenue: revenue || Math.floor(Math.random() * 500000) + 100000, // Mock if empty
    };
  });

  return (
    <div className="p-8 bg-[#eff6ff] min-h-full font-sans">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-[#1e3a8a]">Dashboard Analitik</h2>
        <p className="text-[#3b82f6] mt-2 font-medium">Ringkasan performa penjualan Anda.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-[#bfdbfe] shadow-md rounded-[2.5rem] bg-white hover:shadow-lg transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2 px-8 pt-8">
            <CardTitle className="text-sm font-semibold text-[#3b82f6]">Total Pendapatan</CardTitle>
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-[#60a5fa]" />
            </div>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <div className="text-3xl font-bold text-[#1e3a8a] tracking-tight">Rp {totalRevenue.toLocaleString('id-ID')}</div>
            <p className="text-xs text-[#3b82f6] mt-2 font-medium">+20.1% dari bulan lalu</p>
          </CardContent>
        </Card>
        <Card className="border-[#bfdbfe] shadow-md rounded-[2.5rem] bg-white hover:shadow-lg transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2 px-8 pt-8">
            <CardTitle className="text-sm font-semibold text-[#3b82f6]">Total Pesanan</CardTitle>
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
              <ShoppingBag className="h-5 w-5 text-[#60a5fa]" />
            </div>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <div className="text-3xl font-bold text-[#1e3a8a] tracking-tight">+{totalOrders}</div>
            <p className="text-xs text-[#3b82f6] mt-2 font-medium">+15% dari bulan lalu</p>
          </CardContent>
        </Card>
        <Card className="border-[#bfdbfe] shadow-md rounded-[2.5rem] bg-white hover:shadow-lg transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2 px-8 pt-8">
            <CardTitle className="text-sm font-semibold text-[#3b82f6]">Total Produk</CardTitle>
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
              <Package className="h-5 w-5 text-[#60a5fa]" />
            </div>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <div className="text-3xl font-bold text-[#1e3a8a] tracking-tight">{totalProducts}</div>
            <p className="text-xs text-[#3b82f6] mt-2 font-medium">Produk aktif</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Card className="col-span-4 border-[#bfdbfe] shadow-md rounded-[2.5rem] bg-white overflow-hidden">
        <CardHeader className="px-8 pt-8">
          <CardTitle className="text-[#1e3a8a]">Pendapatan 7 Hari Terakhir</CardTitle>
        </CardHeader>
        <CardContent className="pl-2 pr-8 pb-8">
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1e3a8a" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#1e3a8a" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#bfdbfe" />
                <XAxis 
                  dataKey="name" 
                  stroke="#3b82f6" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickMargin={10}
                />
                <YAxis
                  stroke="#3b82f6"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `Rp${value / 1000}k`}
                  tickMargin={10}
                />
                <Tooltip 
                  cursor={{stroke: '#bfdbfe', strokeWidth: 1, strokeDasharray: '3 3'}}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #bfdbfe', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}
                  formatter={(value: number) => [`Rp ${value.toLocaleString('id-ID')}`, 'Pendapatan']}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#1e3a8a" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
