import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, useEmployeeStore, useSettingsStore } from '@/src/store';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const login = useAuthStore((state) => state.login);
  const employees = useEmployeeStore((state) => state.employees);
  const storeName = useSettingsStore((state) => state.storeName);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    const user = employees.find(emp => emp.username === username && emp.password === password);

    if (user) {
      // Remove password from user object before storing in auth state
      const { password, ...userWithoutPassword } = user;
      login(userWithoutPassword as any);
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/');
      }
    } else {
      setError('Username atau password salah.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#eff6ff] p-4 font-sans">
      <Card className="w-full max-w-md border-[#bfdbfe] shadow-sm rounded-2xl">
        <CardHeader className="space-y-1 text-center pb-8">
          <CardTitle className="text-3xl font-bold tracking-tight text-[#1e3a8a]">{storeName}</CardTitle>
          <CardDescription className="text-[#3b82f6] font-medium">
            Masukkan kredensial Anda untuk masuk ke sistem.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold leading-none text-[#1e3a8a]" htmlFor="username">
                Username
              </label>
              <Input
                id="username"
                placeholder="admin / kasir"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="border-[#bfdbfe] focus-visible:ring-[#1e3a8a] h-12"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold leading-none text-[#1e3a8a]" htmlFor="password">
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="border-[#bfdbfe] focus-visible:ring-[#1e3a8a] h-12"
              />
            </div>
            {error && <p className="text-sm text-[#e11d48] font-medium">{error}</p>}
            <Button type="submit" className="w-full h-12 bg-[#1e3a8a] hover:bg-[#1e40af] text-white text-base font-medium rounded-xl mt-2">
              Masuk
            </Button>
          </form>
          
          <div className="mt-8 pt-6 border-t border-[#bfdbfe] text-center text-sm text-[#3b82f6] font-medium">
            <p className="mb-2 text-[#2563eb]">Demo Akun:</p>
            <div className="flex justify-center gap-4">
              <div className="bg-[#dbeafe] px-3 py-1.5 rounded-lg border border-[#bfdbfe]">Admin: <span className="text-[#1e3a8a] font-semibold">admin / admin</span></div>
              <div className="bg-[#dbeafe] px-3 py-1.5 rounded-lg border border-[#bfdbfe]">Kasir: <span className="text-[#1e3a8a] font-semibold">kasir / kasir</span></div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
