import React from 'react';
import { Database, ShoppingCart, Trash2, FileText, CreditCard, X } from 'lucide-react';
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

  return (
    <div className="space-y-6">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Billing POS Cart */}
        <div className="unique-card lg:col-span-2 p-6 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <ShoppingCart size={15} className="text-blue-600" />
            Patient Shopping List (Cart)
          </h4>
          
          {/* Barcode Scanner Input */}
          <form onSubmit={handleBarcodeScan} className="flex gap-3 items-end p-4 bg-blue-50/50 border border-blue-200/50 rounded-2xl mb-4">
            <div className="space-y-1 flex-1">
              <label className="block text-[9px] font-bold text-blue-800 uppercase tracking-wider">Barcode Scanner (Type SKU & Press Enter)</label>
              <input
                type="text"
                placeholder="e.g. SKU-CAL-001, SKU-AMX-003"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                className="w-full p-2 bg-white border border-blue-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer shrink-0"
            >
              Scan Barcode
            </button>
          </form>

          {/* Cart Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end p-4 bg-slate-50 border border-slate-200 rounded-2xl">
            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Select Medicine</label>
              <select
                value={billingMedId}
                onChange={(e) => setBillingMedId(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none cursor-pointer"
              >
                <option value="">-- Choose medicine from shelf --</option>
                {medicines.map(m => (
                  <option key={m.id} value={m.id} disabled={m.stock === 0}>
                    {m.name} (Stock: {m.stock} | ₹{m.price.toFixed(2)})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">No. of Pieces to Buy</label>
              <input
                type="number"
                min="1"
                value={billingQty}
                onChange={(e) => setBillingQty(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none"
              />
            </div>
            <button
              onClick={addToCart}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer"
            >
              Add to Bill
            </button>
          </div>

          {/* Cart Table list */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2">Medicine Name</th>
                  <th className="py-2 text-center">Price Per Piece</th>
                  <th className="py-2 text-center">Tax (GST %)</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Subtotal</th>
                  <th className="py-2 text-center">Remove</th>
                </tr>
              </thead>
              <tbody>
                {billingCart.map((item, index) => (
                  <tr key={index} className="border-b border-slate-100">
                    <td className="py-3.5 font-bold text-slate-700">{item.name}</td>
                    <td className="py-3.5 text-center text-slate-600">₹ {item.price.toFixed(2)}</td>
                    <td className="py-3.5 text-center text-slate-500 font-bold">{item.gstRate}%</td>
                    <td className="py-3.5 text-center font-bold text-slate-700">{item.qty} pcs</td>
                    <td className="py-3.5 text-right font-black text-slate-700">₹ {item.total.toFixed(2)}</td>
                    <td className="py-3.5 text-center">
                      <button
                        onClick={() => removeFromCart(index)}
                        className="p-1 hover:text-red-500 rounded transition cursor-pointer text-slate-400"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
                {billingCart.length === 0 && (
                  <tr>
                    <td colSpan="6" className="py-6 text-center text-slate-400 text-xs font-semibold">
                      Add items to patient shopping list to start billing.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bill Calculator Summary & Payment Action */}
        <div className="unique-form-panel p-6 text-left space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <FileText size={15} className="text-blue-600" />
              Total Bill Amount Preview
            </h4>
            
            {/* Patient Detail */}
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Patient Name</label>
              <input
                type="text"
                placeholder="Walk-in Patient"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
              />
            </div>

            {/* Discount/Tax config */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Discount (%)</label>
                <input
                  type="number"
                  value={billDiscount}
                  onChange={(e) => setBillDiscount(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Government Tax (GST %)</label>
                <input
                  type="number"
                  value={billTax}
                  onChange={(e) => setBillTax(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs text-slate-500 font-semibold">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="text-slate-800">₹ {getSubtotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Discount Given:</span>
                <span className="text-red-500">- ₹ {getDiscountAmount().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Government Tax (GST):</span>
                <span className="text-slate-800">₹ {getTaxAmount().toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-sm font-black text-slate-800">
                <span>Final Total to Pay:</span>
                <span className="text-blue-600 font-bold">₹ {getGrandTotal().toFixed(2)}</span>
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
            className="w-full mt-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md flex items-center justify-center gap-1 cursor-pointer"
          >
            <CreditCard size={14} /> Open Payment Window
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* CHECKOUT SPLIT PAYMENT DIALOG MODAL (Payment Module POS) */}
      {/* ========================================================= */}
      {checkoutModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[32px] border border-slate-200 shadow-2xl p-6 sm:p-8 w-full max-w-md text-left space-y-5 animate-fade-in-up">
            
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
                <CreditCard size={16} className="text-blue-600" />
                Collect Payment (Cash / UPI / Card)
              </h3>
              <button
                onClick={() => setCheckoutModal(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs space-y-2 font-semibold">
              <div className="flex justify-between">
                <span>Total Bill Amount:</span>
                <span className="text-blue-600 font-extrabold text-sm">₹ {getGrandTotal().toFixed(2)}</span>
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
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">UPI / PhonePe / Google Pay (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={payUPI}
                    disabled={isCreditSale}
                    onChange={(e) => setPayUPI(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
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
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Insurance / Help Fund Share (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={insuranceAmount}
                    disabled={isCreditSale}
                    onChange={(e) => setInsuranceAmount(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  />
                </div>
              </div>

              {/* Credit Sale Checkbox */}
              <div className="flex items-center">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isCreditSale}
                    onChange={(e) => {
                      setIsCreditSale(e.target.checked);
                      if (e.target.checked) {
                        setPayCash('');
                        setPayUPI('');
                        setPayCard('');
                        setInsuranceAmount('');
                      }
                    }}
                    className="rounded text-blue-600 accent-blue-600 h-4.5 w-4.5 cursor-pointer"
                  /> Mark as Credit Sale (Patient pays later)
                </label>
              </div>

              {/* Status Validation badge */}
              {!isCreditSale && (
                <div className="text-xs font-bold text-slate-500 flex justify-between items-center pt-1">
                  <span>Money Entered:</span>
                  <span className={
                    Math.abs((parseFloat(payCash || 0) + parseFloat(payUPI || 0) + parseFloat(payCard || 0) + parseFloat(insuranceAmount || 0)) - getGrandTotal()) < 0.05
                      ? 'text-blue-600 font-extrabold'
                      : 'text-amber-500 animate-pulse'
                  }>
                    ₹ {(parseFloat(payCash || 0) + parseFloat(payUPI || 0) + parseFloat(payCard || 0) + parseFloat(insuranceAmount || 0)).toFixed(2)} / ₹ {getGrandTotal().toFixed(2)}
                  </span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
              >
                Finish Bill and Print
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
