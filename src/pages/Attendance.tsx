import { useState } from 'react';
import { useAuthStore, useAttendanceStore, useSettingsStore } from '@/src/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { format, parse } from 'date-fns';
import { LogIn, LogOut, Clock, AlertCircle } from 'lucide-react';

export default function Attendance() {
  const { user } = useAuthStore();
  const { records, addRecord } = useAttendanceStore();
  const { lateTime } = useSettingsStore();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every second
  useState(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  });

  const handleClockIn = () => {
    if (!user) return;
    addRecord({
      id: `ATT-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      type: 'in',
      timestamp: new Date().toISOString(),
    });
  };

  const handleClockOut = () => {
    if (!user) return;
    addRecord({
      id: `ATT-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      type: 'out',
      timestamp: new Date().toISOString(),
    });
  };

  const isAdmin = user?.role === 'admin';
  const userRecords = isAdmin 
    ? records 
    : records.filter(r => r.userId === user?.id);

  const isLate = (timestamp: string) => {
    const recordTime = new Date(timestamp);
    const lateThreshold = parse(lateTime, 'HH:mm', recordTime);
    return recordTime > lateThreshold;
  };

  return (
    <div className="p-8 bg-[#eff6ff] min-h-full font-sans">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-[#1e3a8a]">Absensi Karyawan</h2>
        <p className="text-[#3b82f6] mt-2 font-medium">
          {isAdmin ? 'Pantau catatan absensi seluruh karyawan.' : 'Catat waktu masuk dan pulang Anda.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Clock In/Out Card - Hidden for Admin */}
        {!isAdmin && (
          <Card className="col-span-1 border-[#bfdbfe] shadow-sm rounded-2xl h-fit">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-[#3b82f6] text-sm font-semibold uppercase tracking-wider">Waktu Saat Ini</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <div className="text-5xl font-bold text-[#1e3a8a] tracking-tighter my-6">
                {format(currentTime, 'HH:mm:ss')}
              </div>
              <div className="text-[#3b82f6] font-medium mb-8">
                {format(currentTime, 'EEEE, dd MMMM yyyy')}
              </div>
              
              <div className="grid grid-cols-2 gap-4 w-full">
                <Button 
                  className="w-full h-14 bg-[#059669] hover:bg-[#047857] text-white rounded-xl shadow-md shadow-[#059669]/20 transition-all"
                  onClick={handleClockIn}
                >
                  <LogIn className="w-5 h-5 mr-2" />
                  Masuk
                </Button>
                <Button 
                  className="w-full h-14 bg-[#e11d48] hover:bg-[#be123c] text-white rounded-xl shadow-md shadow-[#e11d48]/20 transition-all"
                  onClick={handleClockOut}
                >
                  <LogOut className="w-5 h-5 mr-2" />
                  Pulang
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* History Card */}
        <Card className={`border-[#bfdbfe] shadow-sm rounded-2xl overflow-hidden ${isAdmin ? 'col-span-1 md:col-span-3' : 'col-span-1 md:col-span-2'}`}>
          <CardHeader className="border-b border-[#bfdbfe] bg-white">
            <CardTitle className="flex items-center gap-2 text-[#1e3a8a]">
              <Clock className="w-5 h-5" />
              Riwayat Absensi
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-[#3b82f6]">
                <thead className="text-xs text-[#2563eb] uppercase bg-[#eff6ff] border-b border-[#bfdbfe]">
                  <tr>
                    <th className="px-6 py-4 font-semibold tracking-wider">Nama</th>
                    <th className="px-6 py-4 font-semibold tracking-wider">Tipe</th>
                    <th className="px-6 py-4 font-semibold tracking-wider">Waktu</th>
                    <th className="px-6 py-4 font-semibold tracking-wider">Status</th>
                    <th className="px-6 py-4 font-semibold tracking-wider">Tanggal</th>
                  </tr>
                </thead>
                <tbody>
                  {userRecords.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-[#3b82f6]">
                        Belum ada riwayat absensi.
                      </td>
                    </tr>
                  ) : (
                    userRecords.map((record) => {
                      const late = record.type === 'in' && isLate(record.timestamp);
                      return (
                        <tr key={record.id} className="bg-white border-b border-[#dbeafe] hover:bg-[#eff6ff] transition-colors">
                          <td className="px-6 py-4 font-medium text-[#1e3a8a]">{record.userName}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                              record.type === 'in' ? 'bg-[#F0FDF4] text-[#059669] border-[#059669]/20' : 'bg-[#ffe4e6] text-[#e11d48] border-[#e11d48]/20'
                            }`}>
                              {record.type === 'in' ? 'Masuk' : 'Pulang'}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-medium text-[#1e3a8a]">
                            {format(new Date(record.timestamp), 'HH:mm:ss')}
                          </td>
                          <td className="px-6 py-4">
                            {late ? (
                              <span className="flex items-center gap-1.5 text-[#D97706] font-semibold text-xs bg-[#FFFBEB] px-2.5 py-1 rounded-full w-fit border border-[#D97706]/20">
                                <AlertCircle className="w-3.5 h-3.5" /> Terlambat
                              </span>
                            ) : (
                              <span className="text-[#059669] font-semibold text-xs bg-[#F0FDF4] px-2.5 py-1 rounded-full w-fit border border-[#059669]/20 flex items-center">
                                Tepat Waktu
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-[#3b82f6] font-medium">
                            {format(new Date(record.timestamp), 'dd MMM yyyy')}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
