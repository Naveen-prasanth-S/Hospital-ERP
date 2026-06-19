import React, { useState, useMemo } from 'react';
import { Database, ShoppingCart, Trash2, FileText, CreditCard, X, Search, Sparkles } from 'lucide-react';
import { useBillingController } from './useBillingController';

export default function BillingPOSView({ role, setSchemaModalTable }) {
  const {
    medicines,
    billingCart,
    billingMedId,
    setBillingMedId,
    billingQty,
    setBillingQty,
    patientName,
    setPatientName,
    billDiscount,
    setBillDiscount,
    billTax,
    setBillTax,
    checkoutModal,
    setCheckoutModal,
    payCash,
    setPayCash,
    payUPI,
    setPayUPI,
    payCard,
    setPayCard,
    insuranceAmount,
    setInsuranceAmount,
    isCreditSale,
    setIsCreditSale,
    addToCart,
    removeFromCart,
    getSubtotal,
    getDiscountAmount,
    getTaxAmount,
    getGrandTotal,
    handleCheckoutSubmit,
    barcodeInput,
    setBarcodeInput,
    handleBarcodeScan
  } = useBillingController(role);

  // Autocomplete state
  const [medSearch, setMedSearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Filter medicines based on search term
  const filteredMeds = useMemo(() => {
    const query = medSearch.trim().toLowerCase();
    if (!query) return [];
    return medicines.filter(m => 
      m.name.toLowerCase().includes(query) ||
      m.brand.toLowerCase().includes(query) ||
      m.generic.toLowerCase().includes(query)
    );
  }, [medicines, medSearch]);

  // Handle autocomplete choice selection
  const handleSelectMed = (med) => {
    setBillingMedId(med.id.toString());
    setMedSearch(med.name);
    setDropdownOpen(false);
  };

  // Currently selected medicine object for card details lookup
  const selectedMedObj = medicines.find(m => m.id === parseInt(billingMedId));

  return (
    <div className="space-y-6">
      
      {/* Header section with compact barcode scanner */}
      <div className="text-left flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-extrabold text-[#013527] uppercase flex items-center gap-2">
            Billing & Patient Checkout
            <button 
              onClick={() => setSchemaModalTable('pharmacy_bill')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Database Table Info"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Create patient bills, adjust taxes/discounts, and collect cash or digital payments.</p>
        </div>

        {/* Compact Barcode Scanner */}
        <form onSubmit={handleBarcodeScan} className="flex items-center gap-2 bg-[#013527]/5 border border-[#013527]/10 p-1.5 rounded-xl self-start md:self-center shrink-0">
          <span className="text-[9px] font-black uppercase text-emerald-800 tracking-wider pl-1.5 hidden sm:inline">SKU Scan:</span>
          <input
            type="text"
            placeholder="Scan barcode/SKU..."
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-600 w-44 shadow-inner"
          />
          <button
            type="submit"
            className="px-3.5 py-1.5 bg-[#013527] hover:bg-[#044434] text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition cursor-pointer shadow-sm shrink-0"
          >
            Scan
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Billing POS Cart */}
        <div className="unique-card lg:col-span-2 p-6 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <ShoppingCart size={15} className="text-emerald-700" />
            Patient Shopping List (Cart)
          </h4>
          
          {/* Autocomplete Input container */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end p-4 bg-slate-50 border border-slate-200 rounded-2xl relative">
            <div className="space-y-1 relative sm:col-span-2">
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Search & Select Medicine</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Type name, brand, or formulation..."
                  value={medSearch}
                  onChange={(e) => {
                    setMedSearch(e.target.value);
                    setDropdownOpen(true);
                    if (!e.target.value.trim()) {
                      setBillingMedId('');
                    }
                  }}
                  onFocus={() => setDropdownOpen(true)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-600 text-slate-800 shadow-sm"
                />
                <Search size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                {medSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setMedSearch('');
                      setBillingMedId('');
                      setDropdownOpen(false);
                    }}
                    className="absolute right-9 top-1/2 -translate-y-1/2 text-[10px] font-extrabold text-slate-400 hover:text-slate-600 transition bg-slate-100 hover:bg-slate-200 px-1.5 py-0.5 rounded cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Suggestions Overlay Dropdown */}
              {dropdownOpen && filteredMeds.length > 0 && (
                <>
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setDropdownOpen(false)} 
                  />
                  <div className="absolute z-20 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto divide-y divide-slate-100 animate-fade-in-up">
                    {filteredMeds.map(m => {
                      const isOutOfStock = m.stock === 0;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => handleSelectMed(m)}
                          className={`w-full text-left p-3 flex justify-between items-center text-xs transition cursor-pointer ${
                            isOutOfStock ? 'opacity-50 cursor-not-allowed bg-slate-50' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="space-y-0.5">
                            <div className="font-extrabold text-slate-800">{m.name}</div>
                            <div className="text-[10px] text-slate-400 font-semibold uppercase">{m.brand} • {m.generic}</div>
                          </div>
                          
                          <div className="text-right space-y-0.5">
                            <div className="font-black text-slate-700">₹{m.price.toFixed(2)}</div>
                            <div className="flex items-center gap-1.5 justify-end">
                              {m.rxRequired && (
                                <span className="text-[8px] font-black bg-red-50 text-red-700 border border-red-100 rounded px-1">Rx</span>
                              )}
                              <span className={`text-[9px] font-extrabold ${
                                isOutOfStock ? 'text-red-500 font-black' : m.stock <= m.minStock ? 'text-amber-500' : 'text-slate-400'
                              }`}>
                                {isOutOfStock ? 'Out of stock' : `${m.stock} left`}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Qty Input & Add Button */}
            <div className="grid grid-cols-3 gap-2 sm:col-span-1">
              <div className="space-y-1 col-span-1">
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Qty</label>
                <input
                  type="number"
                  min="1"
                  value={billingQty}
                  onChange={(e) => setBillingQty(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none text-center font-bold text-slate-700"
                />
              </div>
              <button
                onClick={() => {
                  if (!billingMedId) {
                    alert('Please search and select a medicine from autocomplete suggestions first.');
                    return;
                  }
                  addToCart();
                  setMedSearch('');
                  setBillingMedId('');
                }}
                className="col-span-2 px-4 py-2.5 bg-[#013527] hover:bg-[#044434] text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center flex items-center justify-center gap-1 h-[42px]"
              >
                Add to Bill
              </button>
            </div>
          </div>

          {/* Selected Medicine Preview Details Block */}
          {selectedMedObj && (
            <div className="p-3.5 bg-emerald-50/20 border border-emerald-100/50 rounded-2xl text-left space-y-1.5 animate-fade-in-up">
              <div className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-[#013527]">{selectedMedObj.name}</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">({selectedMedObj.brand})</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                  selectedMedObj.rxRequired 
                    ? 'bg-red-50 text-red-700 border border-red-200/50' 
                    : 'bg-emerald-50 text-emerald-800'
                }`}>
                  {selectedMedObj.rxRequired ? 'Rx Prescription Needed' : 'OTC - Over The Counter'}
                </span>
              </div>
              <div className="text-[10px] text-slate-400 font-bold">
                Generic: {selectedMedObj.generic} • SKU: {selectedMedObj.sku}
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-500 font-extrabold border-t border-slate-200/40 pt-2 mt-1">
                <span>Storage Rack Slot: <span className="text-slate-800 font-black">{selectedMedObj.rack || 'N/A'}</span></span>
                <span>Available Stock: <span className={selectedMedObj.stock === 0 ? 'text-red-500 font-black' : 'text-slate-800 font-black'}>{selectedMedObj.stock} pcs</span></span>
                <span>Retail price: <span className="text-emerald-700 font-black">₹{selectedMedObj.price.toFixed(2)} / pc</span></span>
              </div>
            </div>
          )}

          {/* Cart Table list */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Medicine Name</th>
                  <th className="py-2.5 text-center">Price Per Piece</th>
                  <th className="py-2.5 text-center">Tax (GST %)</th>
                  <th className="py-2.5 text-center">Qty</th>
                  <th className="py-2.5 text-right">Subtotal</th>
                  <th className="py-2.5 text-center">Remove</th>
                </tr>
              </thead>
              <tbody>
                {billingCart.map((item, index) => (
                  <tr key={index} className="border-b border-slate-100 hover:bg-slate-50/30">
                    <td className="py-3.5 font-bold text-slate-700">{item.name}</td>
                    <td className="py-3.5 text-center text-slate-600 font-semibold">₹ {item.price.toFixed(2)}</td>
                    <td className="py-3.5 text-center text-slate-500 font-bold">{item.gstRate}%</td>
                    <td className="py-3.5 text-center font-bold text-slate-700">{item.qty} pcs</td>
                    <td className="py-3.5 text-right font-black text-slate-750">₹ {item.total.toFixed(2)}</td>
                    <td className="py-3.5 text-center">
                      <button
                        onClick={() => removeFromCart(index)}
                        className="p-1 hover:text-red-500 rounded transition cursor-pointer text-slate-400"
                        title="Remove Item"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
                {billingCart.length === 0 && (
                  <tr>
                    <td colSpan="6" className="py-10 text-center text-slate-400 text-xs font-semibold">
                      Add items to patient shopping list using the search panel to start billing.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bill Calculator Summary & Payment Action */}
        <div className="unique-form-panel p-6 text-left space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="text-xs font-extrabold text-[#013527] uppercase tracking-wider flex items-center gap-2 pb-1.5 border-b border-slate-100">
              <FileText size={15} className="text-emerald-700" />
              Invoice Summary Preview
            </h4>
            
            {/* Patient Detail */}
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Patient Name</label>
              <input
                type="text"
                placeholder="Walk-in Patient"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Discount (%) {role !== 'Admin' && role !== 'Pharmacy Manager' && '🔒'}
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={billDiscount}
                  onChange={(e) => setBillDiscount(e.target.value)}
                  disabled={role !== 'Admin' && role !== 'Pharmacy Manager'}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Government Tax (GST %)</label>
                <input
                  type="number"
                  min="0"
                  max="28"
                  value={billTax}
                  onChange={(e) => setBillTax(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-2 text-xs text-slate-500 font-bold">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="text-slate-800">₹ {getSubtotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Discount Allowed:</span>
                <span className="text-red-500">- ₹ {getDiscountAmount().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Government Tax (GST):</span>
                <span className="text-slate-850 font-black">₹ {getTaxAmount().toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-sm font-black text-slate-800">
                <span>Total Net Payable:</span>
                <span className="text-emerald-700 font-black">₹ {getGrandTotal().toFixed(2)}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              if (billingCart.length === 0) {
                alert('Your invoice builder cart is empty.');
                return;
              }
              setCheckoutModal(true);
            }}
            className="w-full mt-4 py-3 bg-[#013527] hover:bg-[#044434] text-white rounded-xl text-xs font-bold transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer text-center"
          >
            <CreditCard size={14} /> Open Payment Window
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* CHECKOUT SPLIT PAYMENT DIALOG MODAL */}
      {/* ========================================================= */}
      {checkoutModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[32px] border border-slate-200 shadow-2xl p-6 sm:p-8 w-full max-w-md text-left space-y-5 animate-fade-in-up">
            
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#013527] uppercase flex items-center gap-2">
                <CreditCard size={16} className="text-emerald-700" />
                Collect Payment (Cash / UPI / Card)
              </h3>
              <button
                onClick={() => setCheckoutModal(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-655 transition cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs space-y-2 font-semibold">
              <div className="flex justify-between">
                <span>Total Bill Amount:</span>
                <span className="text-emerald-700 font-extrabold text-sm">₹ {getGrandTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 border-t border-slate-200/50 pt-2">
                <span>Patient Name:</span>
                <span>{patientName || 'Walk-in Patient'}</span>
              </div>
            </div>

            {/* Payment Inputs */}
            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Cash Payment (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={payCash}
                    disabled={isCreditSale}
                    onChange={(e) => setPayCash(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white text-slate-800 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">UPI / GPay / PhonePe (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={payUPI}
                    disabled={isCreditSale}
                    onChange={(e) => setPayUPI(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white text-slate-800 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Card Payment (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={payCard}
                    disabled={isCreditSale}
                    onChange={(e) => setPayCard(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white text-slate-800 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Insurance / Co-Pay (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={insuranceAmount}
                    disabled={isCreditSale}
                    onChange={(e) => setInsuranceAmount(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white text-slate-800 disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Credit Sale Checkbox */}
              <div className="flex items-center pt-1">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-500 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isCreditSale}
                    disabled={role !== 'Admin' && role !== 'Pharmacy Manager'}
                    onChange={(e) => {
                      setIsCreditSale(e.target.checked);
                      if (e.target.checked) {
                        setPayCash('');
                        setPayUPI('');
                        setPayCard('');
                        setInsuranceAmount('');
                      }
                    }}
                    className="rounded text-emerald-600 accent-emerald-600 h-4.5 w-4.5 cursor-pointer disabled:cursor-not-allowed"
                  /> 
                  <span>Mark as Credit Sale (Outstanding Ledger) {role !== 'Admin' && role !== 'Pharmacy Manager' && '🔒'}</span>
                </label>
              </div>

              {/* Status Validation badge */}
              {!isCreditSale && (
                <div className="text-xs font-bold text-slate-500 flex justify-between items-center pt-2 border-t border-slate-100">
                  <span>Money Entered:</span>
                  <span className={
                    Math.abs((parseFloat(payCash || 0) + parseFloat(payUPI || 0) + parseFloat(payCard || 0) + parseFloat(insuranceAmount || 0)) - getGrandTotal()) < 0.05
                      ? 'text-emerald-700 font-extrabold'
                      : 'text-amber-500 animate-pulse font-extrabold'
                  }>
                    ₹ {(parseFloat(payCash || 0) + parseFloat(payUPI || 0) + parseFloat(payCard || 0) + parseFloat(insuranceAmount || 0)).toFixed(2)} / ₹ {getGrandTotal().toFixed(2)}
                  </span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-[#013527] hover:bg-[#044434] text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center flex items-center justify-center gap-1.5"
              >
                <Sparkles size={13} /> Finish Bill & Print Receipt
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
