import React, { useState, useRef } from 'react';
import { useProductStore } from '@/src/store';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Plus, Upload, Download, Trash2, Edit, Minus } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function Products() {
  const { products, addProduct, deleteProduct, setProducts, updateProduct } = useProductStore();
  const [search, setSearch] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isAdding, setIsAdding] = useState(false);
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [importMessage, setImportMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const [newProduct, setNewProduct] = useState({
    code: '',
    name: '',
    price: '',
    stock: '',
    category: '',
  });

  const showMessage = (type: 'success' | 'error', text: string) => {
    setImportMessage({ type, text });
    setTimeout(() => setImportMessage(null), 5000);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      useProductStore.getState().updateProduct(editingProduct, {
        code: newProduct.code,
        name: newProduct.name,
        price: Number(newProduct.price),
        stock: Number(newProduct.stock),
        category: newProduct.category,
      });
      setEditingProduct(null);
    } else {
      addProduct({
        id: `P-${Date.now()}`,
        code: newProduct.code,
        name: newProduct.name,
        price: Number(newProduct.price),
        stock: Number(newProduct.stock),
        category: newProduct.category,
      });
    }
    setIsAdding(false);
    setNewProduct({ code: '', name: '', price: '', stock: '', category: '' });
  };

  const handleEditClick = (product: any) => {
    setNewProduct({
      code: product.code,
      name: product.name,
      price: String(product.price),
      stock: String(product.stock),
      category: product.category,
    });
    setEditingProduct(product.id);
    setIsAdding(true);
  };

  const handleExport = () => {
    const ws = XLSX.utils.json_to_sheet(products);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Products");
    XLSX.writeFile(wb, "products.xlsx");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const buffer = evt.target?.result;
          const wb = XLSX.read(buffer, { type: 'array' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const rawData = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][];
          
          if (!rawData || rawData.length === 0) {
            showMessage('error', 'File Excel kosong atau format tidak terbaca.');
            return;
          }

          // Find the header row index (the first row that contains 'kode', 'code', 'nama', or 'name')
          let headerRowIndex = 0;
          for (let i = 0; i < Math.min(rawData.length, 20); i++) {
            const row = rawData[i];
            if (Array.isArray(row)) {
              const hasCodeOrName = row.some(cell => {
                if (typeof cell !== 'string') return false;
                const lower = cell.toLowerCase().trim();
                return ['kode', 'code', 'kode barang', 'kode produk', 'nama', 'name', 'nama barang', 'nama produk'].includes(lower);
              });
              if (hasCodeOrName) {
                headerRowIndex = i;
                break;
              }
            }
          }

          const headers = rawData[headerRowIndex] || [];
          const dataRows = rawData.slice(headerRowIndex + 1);

          const imported = dataRows
            .map((rowArray: any[], rowIndex: number) => {
               const normalizedRow: any = {};
               headers.forEach((header: any, index: number) => {
                 if (!header || typeof header !== 'string') return;
                 const lowerKey = header.toLowerCase().trim();
                 let cellValue = rowArray[index];
                 
                 if (['kode', 'code', 'kode barang', 'kode produk', 'barcode', 'sku'].includes(lowerKey)) {
                   // Extract formatted text for code to preserve leading zeros
                   const cellAddress = XLSX.utils.encode_cell({ r: headerRowIndex + 1 + rowIndex, c: index });
                   const cell = ws[cellAddress];
                   if (cell && cell.w !== undefined) {
                     cellValue = cell.w;
                   } else if (cell && cell.v !== undefined) {
                     cellValue = String(cell.v);
                   }
                   normalizedRow.code = cellValue;
                 } else if (['nama', 'name', 'nama barang', 'nama produk', 'deskripsi', 'item'].includes(lowerKey)) {
                   normalizedRow.name = cellValue;
                 } else if (['harga', 'price', 'harga jual', 'harga satuan', 'modal'].includes(lowerKey)) {
                   normalizedRow.price = cellValue;
                 } else if (['stok', 'stock', 'qty', 'jumlah', 'sisa', 'kuantitas'].includes(lowerKey)) {
                   normalizedRow.stock = cellValue;
                 } else if (['kategori', 'category', 'jenis', 'grup', 'kelompok'].includes(lowerKey)) {
                   normalizedRow.category = cellValue;
                 } else {
                   normalizedRow[lowerKey] = cellValue;
                 }
               });
               return normalizedRow;
            })
            .filter((row: any) => {
              const hasCode = row.code !== undefined && row.code !== null && String(row.code).trim() !== '';
              const hasName = row.name !== undefined && row.name !== null && String(row.name).trim() !== '';
              return hasCode && hasName;
            })
            .map((row: any) => ({
              id: row.id || `P-${Math.random().toString(36).substr(2, 9)}`,
              code: String(row.code).trim(),
              name: String(row.name).trim(),
              price: Number(row.price) || 0,
              stock: Number(row.stock) || 0,
              category: String(row.category || 'Umum').trim(),
            }));
          
          if (imported.length > 0) {
            setProducts([...products, ...imported]);
            showMessage('success', `Berhasil mengimpor ${imported.length} produk!`);
          } else {
            showMessage('error', 'Gagal mengimpor: Tidak ada produk yang valid. Pastikan ada kolom bernama "Kode" dan "Nama" di baris pertama Excel Anda.');
          }
        } catch (error) {
          console.error("Error importing Excel:", error);
          showMessage('error', 'Gagal membaca file Excel. Pastikan format file adalah .xlsx atau .xls yang valid.');
        }
      };
      reader.readAsArrayBuffer(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleStockChange = (id: string, newStock: number) => {
    if (newStock < 0) return;
    updateProduct(id, { stock: newStock });
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 bg-[#eff6ff] min-h-full font-sans">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-[#1e3a8a]">Manajemen Produk</h2>
          <p className="text-[#3b82f6] mt-2 font-medium">Kelola daftar produk, harga, dan stok.</p>
        </div>
        <div className="flex gap-3">
          <input
            type="file"
            accept=".xlsx, .xls"
            className="hidden"
            ref={fileInputRef}
            onChange={handleImport}
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="border-[#bfdbfe] text-[#1e3a8a] hover:bg-[#dbeafe]">
            <Upload className="w-4 h-4 mr-2" /> Impor Excel
          </Button>
          <Button variant="outline" onClick={handleExport} className="border-[#bfdbfe] text-[#1e3a8a] hover:bg-[#dbeafe]">
            <Download className="w-4 h-4 mr-2" /> Ekspor Excel
          </Button>
          <Button onClick={() => {
            setEditingProduct(null);
            setNewProduct({ code: '', name: '', price: '', stock: '', category: '' });
            setIsAdding(!isAdding);
          }} className="bg-[#1e3a8a] hover:bg-[#1e40af] text-white">
            <Plus className="w-4 h-4 mr-2" /> Tambah Produk
          </Button>
        </div>
      </div>

      {importMessage && (
        <div className={`mb-6 p-4 rounded-lg border flex items-center justify-between ${importMessage.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
          <span>{importMessage.text}</span>
          <button onClick={() => setImportMessage(null)} className="text-current opacity-50 hover:opacity-100">
            &times;
          </button>
        </div>
      )}

      {isAdding && (
        <Card className="mb-8 border-[#bfdbfe] shadow-sm rounded-2xl">
          <CardHeader>
            <CardTitle className="text-[#1e3a8a]">{editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <Input
                placeholder="Kode Barang"
                value={newProduct.code}
                onChange={(e) => setNewProduct({ ...newProduct, code: e.target.value })}
                required
                className="border-[#bfdbfe] focus-visible:ring-[#1e3a8a]"
              />
              <Input
                placeholder="Nama Produk"
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                required
                className="border-[#bfdbfe] focus-visible:ring-[#1e3a8a]"
              />
              <Input
                type="number"
                placeholder="Harga"
                value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                required
                className="border-[#bfdbfe] focus-visible:ring-[#1e3a8a]"
              />
              <Input
                type="number"
                placeholder="Stok"
                value={newProduct.stock}
                onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                required
                className="border-[#bfdbfe] focus-visible:ring-[#1e3a8a]"
              />
              <Input
                placeholder="Kategori"
                value={newProduct.category}
                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                required
                className="border-[#bfdbfe] focus-visible:ring-[#1e3a8a]"
              />
              <div className="md:col-span-5 flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => {
                  setIsAdding(false);
                  setEditingProduct(null);
                  setNewProduct({ code: '', name: '', price: '', stock: '', category: '' });
                }} className="text-[#3b82f6] hover:text-[#1e3a8a] hover:bg-[#dbeafe]">Batal</Button>
                <Button type="submit" className="bg-[#1e3a8a] hover:bg-[#1e40af] text-white">Simpan</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="border-[#bfdbfe] shadow-sm rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-[#bfdbfe] bg-white">
          <Input
            placeholder="Cari produk..."
            className="max-w-sm border-[#bfdbfe] focus-visible:ring-[#1e3a8a]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-[#3b82f6]">
            <thead className="text-xs text-[#2563eb] uppercase bg-[#eff6ff] border-b border-[#bfdbfe]">
              <tr>
                <th className="px-6 py-4 font-semibold tracking-wider">Kode</th>
                <th className="px-6 py-4 font-semibold tracking-wider">Nama Produk</th>
                <th className="px-6 py-4 font-semibold tracking-wider">Kategori</th>
                <th className="px-6 py-4 font-semibold tracking-wider">Harga</th>
                <th className="px-6 py-4 font-semibold tracking-wider">Stok</th>
                <th className="px-6 py-4 font-semibold tracking-wider text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id} className="bg-white border-b border-[#dbeafe] hover:bg-[#eff6ff] transition-colors">
                  <td className="px-6 py-4 font-medium text-[#1e3a8a]">{product.code}</td>
                  <td className="px-6 py-4 text-[#1e3a8a]">{product.name}</td>
                  <td className="px-6 py-4">
                    <span className="bg-[#dbeafe] text-[#1e3a8a] text-xs font-semibold px-3 py-1 rounded-full border border-[#bfdbfe]">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-[#1e3a8a]">Rp {product.price.toLocaleString('id-ID')}</td>
                  <td className="px-6 py-4 font-medium text-[#1e3a8a]">
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="h-6 w-6 rounded-full border-[#bfdbfe] text-[#1e3a8a] hover:bg-[#dbeafe]"
                        onClick={() => handleStockChange(product.id, product.stock - 1)}
                        disabled={product.stock <= 0}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="w-8 text-center">{product.stock}</span>
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="h-6 w-6 rounded-full border-[#bfdbfe] text-[#1e3a8a] hover:bg-[#dbeafe]"
                        onClick={() => handleStockChange(product.id, product.stock + 1)}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-[#60a5fa] hover:text-[#1e3a8a] hover:bg-[#bfdbfe] mr-1"
                      onClick={() => handleEditClick(product)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-[#60a5fa] hover:text-[#e11d48] hover:bg-[#ffe4e6]"
                      onClick={() => deleteProduct(product.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#3b82f6]">
                    Tidak ada produk ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
