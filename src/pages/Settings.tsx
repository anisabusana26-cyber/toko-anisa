import React, { useState } from 'react';
import { useSettingsStore, useEmployeeStore, UserRole } from '@/src/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';
import { Trash2, Plus, Store, Users, Clock } from 'lucide-react';

export default function Settings() {
  const { storeName, storeAddress, lateTime, setStoreName, setStoreAddress, setLateTime } = useSettingsStore();
  const { employees, addEmployee, deleteEmployee } = useEmployeeStore();
  
  const [newStoreName, setNewStoreName] = useState(storeName);
  const [newStoreAddress, setNewStoreAddress] = useState(storeAddress);
  const [newLateTime, setNewLateTime] = useState(lateTime);
  
  const [isAddingEmployee, setIsAddingEmployee] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [newEmployee, setNewEmployee] = useState({
    username: '',
    name: '',
    password: '',
    role: 'cashier' as UserRole
  });
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleSaveStoreInfo = (e: React.FormEvent) => {
    e.preventDefault();
    setStoreName(newStoreName);
    setStoreAddress(newStoreAddress);
    setLateTime(newLateTime);
    showMessage('success', 'Informasi toko berhasil diperbarui!');
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (employees.some(emp => emp.username === newEmployee.username)) {
      showMessage('error', 'Username sudah digunakan!');
      return;
    }
    
    addEmployee({
      id: `EMP-${Date.now()}`,
      ...newEmployee
    });
    
    setIsAddingEmployee(false);
    setNewEmployee({ username: '', name: '', password: '', role: 'cashier' });
  };

  return (
    <div className="p-8 bg-[#eff6ff] min-h-full font-sans">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-[#1e3a8a]">Setelan</h2>
        <p className="text-[#3b82f6] mt-2 font-medium">Kelola informasi toko dan anggota karyawan.</p>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-lg border flex items-center justify-between ${message.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} className="text-current opacity-50 hover:opacity-100">
            &times;
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Store Settings */}
        <Card className="border-[#bfdbfe] shadow-sm rounded-2xl h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#1e3a8a]">
              <Store className="w-5 h-5" />
              Informasi Toko
            </CardTitle>
            <CardDescription className="text-[#3b82f6]">Atur nama dan alamat toko yang akan ditampilkan di struk.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveStoreInfo} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#1e3a8a]">Nama Toko</label>
                <Input 
                  value={newStoreName}
                  onChange={(e) => setNewStoreName(e.target.value)}
                  required
                  className="border-[#bfdbfe] focus-visible:ring-[#1e3a8a]"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#1e3a8a]">Alamat Toko</label>
                <Input 
                  value={newStoreAddress}
                  onChange={(e) => setNewStoreAddress(e.target.value)}
                  required
                  className="border-[#bfdbfe] focus-visible:ring-[#1e3a8a]"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#1e3a8a] flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Batas Waktu Absen (Terlambat)
                </label>
                <Input 
                  type="time"
                  value={newLateTime}
                  onChange={(e) => setNewLateTime(e.target.value)}
                  required
                  className="border-[#bfdbfe] focus-visible:ring-[#1e3a8a]"
                />
              </div>
              <Button type="submit" className="w-full bg-[#1e3a8a] hover:bg-[#1e40af] text-white mt-4">Simpan Perubahan</Button>
            </form>
          </CardContent>
        </Card>

        {/* Employee Settings */}
        <Card className="border-[#bfdbfe] shadow-sm rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-[#1e3a8a]">
                <Users className="w-5 h-5" />
                Anggota Karyawan
              </CardTitle>
              <CardDescription className="mt-1 text-[#3b82f6]">Kelola akses admin dan kasir.</CardDescription>
            </div>
            <Button size="sm" onClick={() => setIsAddingEmployee(!isAddingEmployee)} className="bg-[#1e3a8a] hover:bg-[#1e40af] text-white">
              <Plus className="w-4 h-4 mr-2" /> Tambah
            </Button>
          </CardHeader>
          <CardContent>
            {isAddingEmployee && (
              <form onSubmit={handleAddEmployee} className="mb-6 p-5 bg-[#eff6ff] rounded-xl space-y-4 border border-[#bfdbfe]">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#1e3a8a]">Nama Lengkap</label>
                    <Input 
                      value={newEmployee.name}
                      onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
                      required
                      className="border-[#bfdbfe] focus-visible:ring-[#1e3a8a] bg-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#1e3a8a]">Username</label>
                    <Input 
                      value={newEmployee.username}
                      onChange={(e) => setNewEmployee({...newEmployee, username: e.target.value})}
                      required
                      className="border-[#bfdbfe] focus-visible:ring-[#1e3a8a] bg-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#1e3a8a]">Password</label>
                    <Input 
                      type="password"
                      value={newEmployee.password}
                      onChange={(e) => setNewEmployee({...newEmployee, password: e.target.value})}
                      required
                      className="border-[#bfdbfe] focus-visible:ring-[#1e3a8a] bg-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#1e3a8a]">Peran (Role)</label>
                    <select 
                      className="flex h-10 w-full rounded-md border border-[#bfdbfe] bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
                      value={newEmployee.role}
                      onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value as UserRole})}
                    >
                      <option value="cashier">Kasir</option>
                      <option value="staff">Staf (Absensi & Chat)</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="ghost" onClick={() => setIsAddingEmployee(false)} className="text-[#3b82f6] hover:text-[#1e3a8a] hover:bg-[#bfdbfe]">Batal</Button>
                  <Button type="submit" className="bg-[#1e3a8a] hover:bg-[#1e40af] text-white">Simpan Karyawan</Button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {employees.map((emp) => (
                <div key={emp.id} className="flex items-center justify-between p-4 border border-[#dbeafe] rounded-xl bg-white hover:border-[#bfdbfe] transition-colors">
                  <div>
                    <p className="font-semibold text-[#1e3a8a]">{emp.name}</p>
                    <p className="text-sm text-[#3b82f6] font-medium mt-0.5">@{emp.username} • <span className="capitalize">{emp.role}</span></p>
                  </div>
                  {emp.username !== 'admin' && (
                    <div className="flex items-center gap-2">
                      {confirmDeleteId === emp.id ? (
                        <>
                          <span className="text-sm text-red-500 font-medium">Hapus?</span>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 px-2 h-8"
                            onClick={() => {
                              deleteEmployee(emp.id);
                              setConfirmDeleteId(null);
                            }}
                          >
                            Ya
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 px-2 h-8"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Batal
                          </Button>
                        </>
                      ) : (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-[#60a5fa] hover:text-[#e11d48] hover:bg-[#ffe4e6]"
                          onClick={() => setConfirmDeleteId(emp.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
