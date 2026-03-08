import React, { useState, useEffect, useRef } from 'react';
import { useProductStore, useCartStore, useAuthStore, useOrderStore, useSettingsStore } from '@/src/store';
import { Input } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';
import { Search, Plus, Minus, Trash2, ShoppingBag, Receipt as ReceiptIcon } from 'lucide-react';
import { format } from 'date-fns';
import { useReactToPrint } from 'react-to-print';

export default function POS() {
  const { products } = useProductStore();
  const { items, addItem, removeItem, updateQuantity, clearCart, getTotal } = useCartStore();
  const { user } = useAuthStore();
  const { storeName, storeAddress } = useSettingsStore();
  const addOrder = useOrderStore((state) => state.addOrder);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<typeof products>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const [discount, setDiscount] = useState<number>(0);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [isPrinting, setIsPrinting] = useState(false);
  const [lastOrder, setLastOrder] = useState<any>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  
  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrintAction = useReactToPrint({
    contentRef: () => receiptRef.current,
    documentTitle: `Struk-${lastOrder?.id || 'POS'}`,
    onAfterPrint: () => {
      console.log('Print completed');
      handleCloseSuccessModal();
    },
  });

  const subtotal = getTotal();
  const total = Math.max(0, subtotal - discount);
  const change = paidAmount - total;

  useEffect(() => {
    if (selectedIndex >= 0) {
      const element = document.getElementById(`search-result-${selectedIndex}`);
      if (element) {
        element.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    setSelectedIndex(-1);

    if (query.length > 0) {
      const results = products.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.code.toLowerCase().includes(query.toLowerCase())
      );
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (searchResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 2 < searchResults.length ? prev + 2 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 2 >= 0 ? prev - 2 : prev));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < searchResults.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < searchResults.length) {
        addItem(searchResults[selectedIndex]);
        setSearchQuery('');
        setSearchResults([]);
        setSelectedIndex(-1);
      } else if (searchResults.length === 1) {
        // If only one result, enter selects it automatically
        addItem(searchResults[0]);
        setSearchQuery('');
        setSearchResults([]);
        setSelectedIndex(-1);
      }
    }
  };

  const canPay = items.length > 0 && paidAmount >= total;

  const handleCheckout = () => {
    if (items.length === 0) return;
    if (paidAmount < total) {
      setPaymentMessage({ type: 'error', text: 'Jumlah bayar kurang dari total!' });
      setTimeout(() => setPaymentMessage(null), 3000);
      return;
    }

    const newOrder = {
      id: `ORD-${Date.now()}`,
      items: [...items],
      subtotal,
      discount,
      total,
      paidAmount,
      change,
      date: new Date().toISOString(),
      cashierId: user?.id || 'unknown',
    };

    addOrder(newOrder);
    setLastOrder(newOrder);
    
    // Show success modal instead of printing directly
    setShowSuccessModal(true);
    setIsPrinting(true); // Prepare the printable receipt in the DOM
  };

  const handlePrint = () => {
    setShowReceiptModal(true);
  };

  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
    setShowReceiptModal(false);
    setIsPrinting(false);
    clearCart();
    setDiscount(0);
    setPaidAmount(0);
  };

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1') {
        e.preventDefault();
        document.getElementById('search-product-input')?.focus();
      } else if (e.key === 'F2') {
        e.preventDefault();
        document.getElementById('paid-amount-input')?.focus();
      } else if (e.key === 'F3') {
        e.preventDefault();
        document.getElementById('discount-input')?.focus();
      } else if (e.key === 'Enter') {
        if (showReceiptModal) {
          e.preventDefault();
          handlePrintAction();
        } else if (showSuccessModal) {
          e.preventDefault();
          handleCloseSuccessModal();
        } else if (document.activeElement?.id !== 'search-product-input' && canPay) {
          e.preventDefault();
          handleCheckout();
        }
      } else if (e.key === 'p' && e.ctrlKey && showSuccessModal) {
        e.preventDefault();
        if (showReceiptModal) {
          handlePrintAction();
        } else {
          handlePrint();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [canPay, handleCheckout, showSuccessModal, showReceiptModal, handlePrintAction]);

  return (
    <div className="flex flex-col h-full bg-[#eff6ff] font-sans print:block print:h-auto print:bg-white">
      {/* Header */}
      <header className="bg-white border-b border-[#bfdbfe] px-8 py-5 flex items-center justify-between shadow-sm z-10 print:hidden">
        <h2 className="text-2xl font-bold tracking-tight text-[#1e3a8a]">Point of Sale</h2>
        <div className="text-sm font-medium text-[#3b82f6] bg-[#dbeafe] px-4 py-2 rounded-full">
          {format(new Date(), 'dd MMM yyyy, HH:mm')}
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden print:hidden">
        {/* Main Content - Search & Cart */}
        <div className="flex-1 flex flex-col p-8 overflow-hidden gap-6">
          {/* Search Bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-[#60a5fa]" />
            </div>
            <Input
              id="search-product-input"
              type="text"
              placeholder="Cari kode barang atau nama produk... [F1]"
              className="pl-12 h-14 text-lg shadow-sm rounded-full border-2 border-[#bfdbfe] focus-visible:ring-[#1e3a8a] bg-white text-[#1e3a8a] transition-all"
              value={searchQuery}
              onChange={handleSearch}
              onKeyDown={handleKeyDown}
            />
            
            {/* Search Results Dropdown */}
            {searchQuery.length > 0 && (
              <div className="absolute z-20 w-full mt-3 bg-white border border-[#bfdbfe] rounded-2xl shadow-xl max-h-[400px] overflow-y-auto custom-scrollbar p-2">
                {searchResults.length > 0 ? (
                  <div className="grid grid-cols-2 gap-1">
                    {searchResults.map((product, index) => (
                      <div
                        key={product.id}
                        id={`search-result-${index}`}
                        className={`px-4 py-3 rounded-md cursor-pointer flex items-center justify-between transition-none ${
                          index === selectedIndex ? 'bg-[#2563eb] text-white' : 'bg-white text-gray-800 hover:bg-gray-100'
                        }`}
                        onClick={() => {
                          addItem(product);
                          setSearchQuery('');
                          setSearchResults([]);
                          setSelectedIndex(-1);
                        }}
                      >
                        <div className="flex flex-col">
                          <p className="font-bold text-base leading-tight">{product.name}</p>
                          <p className={`text-xs mt-0.5 ${index === selectedIndex ? 'text-blue-100' : 'text-gray-500'}`}>{product.code} • Stok: {product.stock}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">Rp {product.price.toLocaleString('id-ID')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="px-6 py-8 text-gray-500 text-center font-medium">Produk tidak ditemukan</div>
                )}
              </div>
            )}
          </div>

          {/* Cart Items */}
          <div className="flex-1 bg-white border-t border-[#dbeafe] flex flex-col">
            <div className="px-8 py-5 border-b border-[#dbeafe] bg-white flex justify-between items-center">
              <h3 className="font-bold text-black flex items-center gap-2 text-lg">
                <ShoppingBag className="w-5 h-5 text-black" />
                Daftar Pesanan
              </h3>
              <span className="bg-purple-100 text-purple-700 text-xs font-bold px-3 py-1 rounded-full border border-purple-200">
                {items.length} Item
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-[#60a5fa] space-y-4">
                  <div className="w-24 h-24 bg-[#eff6ff] rounded-full flex items-center justify-center mb-2">
                    <ShoppingBag className="w-10 h-10 text-[#D4D4D4]" />
                  </div>
                  <p className="text-lg font-medium">Belum ada barang yang diorder.</p>
                </div>
              ) : (
                <div className="space-y-0">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-4 border-b border-gray-200 last:border-0 bg-white">
                      <div className="flex-1">
                        <h4 className="font-bold text-black text-lg">{item.name}</h4>
                        <p className="text-sm text-gray-600 mt-1">{item.code} &bull; Rp {item.price.toLocaleString('id-ID')}</p>
                      </div>
                      
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-1 bg-purple-100 rounded-full p-1">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1.5 hover:bg-white hover:shadow-sm rounded-full text-purple-700 transition-all"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-8 text-center font-bold text-purple-700">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1.5 hover:bg-white hover:shadow-sm rounded-full text-purple-700 transition-all"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        
                        <div className="w-32 text-right font-bold text-black text-lg">
                          Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                        </div>
                        
                        <button
                          onClick={() => removeItem(item.id)}
                          className="p-3 text-[#e11d48] hover:bg-[#ffe4e6] rounded-xl transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar - Summary */}
        <div className="w-[350px] bg-white border-l border-[#bfdbfe] flex flex-col shadow-[-4px_0_24px_rgba(0,0,0,0.02)] z-10">
          <div className="p-6 border-b border-[#dbeafe]">
            <h3 className="font-bold text-[#1e3a8a] text-lg">Ringkasan Pembayaran</h3>
          </div>
          
          <div className="p-6 flex-1 space-y-4 overflow-y-auto custom-scrollbar">
            <div className="space-y-3">
              <div className="flex justify-between text-[#2563eb] text-sm">
                <span>Subtotal</span>
                <span className="font-semibold text-[#1e3a8a]">Rp {subtotal.toLocaleString('id-ID')}</span>
              </div>
              
              <div className="flex justify-between items-center text-[#2563eb] text-sm">
                <span>Diskon (Rp) <span className="text-xs text-blue-400 font-normal ml-1">[F3]</span></span>
                <Input 
                  id="discount-input"
                  type="number" 
                  value={discount || ''} 
                  onChange={(e) => setDiscount(Number(e.target.value))}
                  className="w-24 h-8 text-right font-semibold text-sm rounded-lg border-[#bfdbfe] focus-visible:ring-[#1e3a8a]"
                  placeholder="0"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-dashed border-[#bfdbfe]">
              <div className="flex justify-between items-end mb-4">
                <span className="font-bold text-[#1e3a8a] text-lg">Total</span>
                <span className="text-2xl font-black text-[#1e3a8a] tracking-tight">
                  Rp {total.toLocaleString('id-ID')}
                </span>
              </div>

              <div className="space-y-2 bg-[#eff6ff] p-4 rounded-xl border border-[#dbeafe]">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-[#2563eb] uppercase tracking-wider">Tunai <span className="text-[10px] text-blue-400 font-normal ml-1">[F2]</span></label>
                  <Input 
                    id="paid-amount-input"
                    type="number" 
                    value={paidAmount || ''} 
                    onChange={(e) => setPaidAmount(Number(e.target.value))}
                    className="w-32 h-10 text-right font-bold text-lg rounded-lg border-[#bfdbfe] focus-visible:ring-[#1e3a8a]"
                    placeholder="0"
                  />
                </div>
                
                <div className="flex justify-between items-center pt-2">
                  <span className="font-semibold text-[#2563eb] text-sm">Kembali</span>
                  <span className={`text-lg font-bold ${change >= 0 ? 'text-[#059669]' : 'text-[#e11d48]'}`}>
                    Rp {change >= 0 ? change.toLocaleString('id-ID') : '0'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-[#dbeafe] space-y-3 bg-white">
            <Button 
              className={`w-full h-12 text-base font-bold rounded-xl shadow-lg transition-all ${canPay ? 'bg-[#1e3a8a] hover:bg-[#1e40af] text-white shadow-black/10' : 'bg-[#dbeafe] text-[#60a5fa] shadow-none'}`}
              onClick={handleCheckout}
              disabled={!canPay}
            >
              <ReceiptIcon className="w-5 h-5 mr-2" />
              Bayar & Cetak [Enter]
            </Button>
            <Button 
              variant="ghost" 
              className="w-full h-10 text-[#3b82f6] hover:text-[#1e3a8a] hover:bg-[#dbeafe] rounded-lg font-semibold text-sm"
              onClick={() => {
                clearCart();
                setDiscount(0);
                setPaidAmount(0);
              }}
              disabled={items.length === 0}
            >
              Batalkan Pesanan
            </Button>
          </div>
        </div>
      </div>

      {/* Hidden Printable Receipt for 80mm Thermal Printer */}
      <div className="hidden print:block print:w-[80mm] print:p-0 print:m-0">
        <div ref={receiptRef}>
          {isPrinting && lastOrder && (
            <div style={{ 
              width: '80mm', 
              padding: '4mm', 
              fontFamily: "'Courier New', Courier, monospace", 
              fontSize: '14px', 
              color: '#000',
              lineHeight: '1.2',
              pageBreakAfter: 'always'
            }}>
              <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                <h2 style={{ margin: 0, fontSize: '22px', fontWeight: '900', textTransform: 'uppercase' }}>{storeName}</h2>
                <p style={{ margin: '4px 0 0 0', fontSize: '14px', fontWeight: 'bold' }}>{storeAddress}</p>
                <div style={{ borderBottom: '2px dashed #000', margin: '8px 0' }}></div>
                <p style={{ margin: '2px 0', fontSize: '12px', fontWeight: 'bold' }}>{format(new Date(lastOrder.date), 'dd/MM/yyyy HH:mm')}</p>
                <p style={{ margin: '2px 0', fontSize: '12px', fontWeight: 'bold' }}>Kasir: {user?.name}</p>
                <p style={{ margin: '2px 0', fontSize: '12px', fontWeight: 'bold' }}>Order ID: {lastOrder.id}</p>
              </div>
              
              <div style={{ borderTop: '2px dashed #000', borderBottom: '2px dashed #000', padding: '8px 0', margin: '12px 0' }}>
                {lastOrder.items.map((item: any) => (
                  <div key={item.id} style={{ marginBottom: '8px' }}>
                    <div style={{ fontWeight: '900', fontSize: '14px' }}>{item.name}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 'bold' }}>
                      <span>{item.quantity} x {item.price.toLocaleString('id-ID')}</span>
                      <span>{(item.quantity * item.price).toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                ))}
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                <span>Subtotal:</span>
                <span>{lastOrder.subtotal.toLocaleString('id-ID')}</span>
              </div>
              {lastOrder.discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                  <span>Diskon:</span>
                  <span>-{lastOrder.discount.toLocaleString('id-ID')}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '900', fontSize: '18px', margin: '8px 0' }}>
                <span>TOTAL:</span>
                <span>{lastOrder.total.toLocaleString('id-ID')}</span>
              </div>
              
              <div style={{ borderTop: '2px dashed #000', padding: '8px 0', margin: '12px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                  <span>Tunai:</span>
                  <span>{lastOrder.paidAmount.toLocaleString('id-ID')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                  <span>Kembali:</span>
                  <span>{lastOrder.change.toLocaleString('id-ID')}</span>
                </div>
              </div>
              
              <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', fontWeight: 'bold' }}>
                <p style={{ margin: 0 }}>*** TERIMA KASIH ***</p>
                <p style={{ margin: '4px 0 0 0' }}>Selamat Belanja Kembali</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && lastOrder && !showReceiptModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 print:hidden">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-green-500 p-6 text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white">Pembayaran Berhasil!</h3>
            </div>
            
            <div className="p-6">
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-gray-500">Total Tagihan</span>
                <span className="font-bold text-lg">Rp {lastOrder.total.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-gray-500">Tunai</span>
                <span className="font-bold text-lg">Rp {lastOrder.paidAmount.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between items-center py-4 bg-green-50 rounded-lg mt-4 px-4">
                <span className="font-bold text-green-800">Kembalian</span>
                <span className="font-bold text-2xl text-green-600">Rp {lastOrder.change.toLocaleString('id-ID')}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-8">
                <Button 
                  onClick={handlePrint}
                  className="w-full h-14 text-lg bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md"
                >
                  <ReceiptIcon className="w-5 h-5 mr-2" />
                  Cetak Struk
                </Button>
                <Button 
                  onClick={handleCloseSuccessModal}
                  className="w-full h-14 text-lg bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl"
                >
                  Selesai (Enter)
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Receipt Preview Modal */}
      {showReceiptModal && lastOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 print:hidden">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
            <div className="bg-gray-100 p-4 border-b flex justify-between items-center">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <ReceiptIcon className="w-5 h-5" />
                Pratinjau Struk
              </h3>
              <button 
                onClick={() => setShowReceiptModal(false)}
                className="text-gray-500 hover:text-gray-800"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto bg-white flex-1 flex justify-center">
              {/* Receipt Content */}
              <div style={{ 
                width: '100%', 
                maxWidth: '80mm',
                fontFamily: "'Courier New', Courier, monospace", 
                fontSize: '14px', 
                color: '#000',
                lineHeight: '1.2',
              }}>
                <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                  <h2 style={{ margin: 0, fontSize: '22px', fontWeight: '900', textTransform: 'uppercase' }}>{storeName}</h2>
                  <p style={{ margin: '4px 0 0 0', fontSize: '14px', fontWeight: 'bold' }}>{storeAddress}</p>
                  <div style={{ borderBottom: '2px dashed #000', margin: '8px 0' }}></div>
                  <p style={{ margin: '2px 0', fontSize: '12px', fontWeight: 'bold' }}>{format(new Date(lastOrder.date), 'dd/MM/yyyy HH:mm')}</p>
                  <p style={{ margin: '2px 0', fontSize: '12px', fontWeight: 'bold' }}>Kasir: {user?.name}</p>
                  <p style={{ margin: '2px 0', fontSize: '12px', fontWeight: 'bold' }}>Order ID: {lastOrder.id}</p>
                </div>
                
                <div style={{ borderTop: '2px dashed #000', borderBottom: '2px dashed #000', padding: '8px 0', margin: '12px 0' }}>
                  {lastOrder.items.map((item: any) => (
                    <div key={item.id} style={{ marginBottom: '8px' }}>
                      <div style={{ fontWeight: '900', fontSize: '14px' }}>{item.name}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 'bold' }}>
                        <span>{item.quantity} x {item.price.toLocaleString('id-ID')}</span>
                        <span>{(item.quantity * item.price).toLocaleString('id-ID')}</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                  <span>Subtotal:</span>
                  <span>{lastOrder.subtotal.toLocaleString('id-ID')}</span>
                </div>
                {lastOrder.discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                    <span>Diskon:</span>
                    <span>-{lastOrder.discount.toLocaleString('id-ID')}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '900', fontSize: '18px', margin: '8px 0' }}>
                  <span>TOTAL:</span>
                  <span>{lastOrder.total.toLocaleString('id-ID')}</span>
                </div>
                
                <div style={{ borderTop: '2px dashed #000', padding: '8px 0', margin: '12px 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                    <span>Tunai:</span>
                    <span>{lastOrder.paidAmount.toLocaleString('id-ID')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                    <span>Kembali:</span>
                    <span>{lastOrder.change.toLocaleString('id-ID')}</span>
                  </div>
                </div>
                
                <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', fontWeight: 'bold' }}>
                  <p style={{ margin: 0 }}>*** TERIMA KASIH ***</p>
                  <p style={{ margin: '4px 0 0 0' }}>Selamat Belanja Kembali</p>
                </div>
              </div>
            </div>
            
            <div className="p-4 border-t bg-gray-50 flex flex-col gap-3">
              <p className="text-xs text-center text-gray-500">
                Jika dialog print tidak muncul, buka aplikasi di tab baru.
              </p>
              <div className="flex gap-3">
                <Button 
                  onClick={() => handlePrintAction()}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <ReceiptIcon className="w-4 h-4 mr-2" />
                  Print (Enter)
                </Button>
                <Button 
                  onClick={handleCloseSuccessModal}
                  variant="outline"
                  className="flex-1"
                >
                  Selesai
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
