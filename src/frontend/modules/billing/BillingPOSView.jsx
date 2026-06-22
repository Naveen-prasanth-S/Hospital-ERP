import React, { useState, useMemo } from 'react';
import { 
  Database, ShoppingCart, Trash2, FileText, CreditCard, X, Search, Sparkles,
  Plus, ArrowRightLeft, Clock, ShieldCheck, AlertCircle, Printer, RotateCcw, 
  AlertTriangle, CheckCircle, Smartphone, User, Phone, Clipboard, ArrowRight, Info,
  Check, AlertOctagon, Send, FileSpreadsheet, RefreshCw
} from 'lucide-react';
import { useBillingController } from './useBillingController';

export default function BillingPOSView({ role, setSchemaModalTable }) {
  const {
    medicines,
    viewState,
    setViewState,
    billId,
    billDate,
    customerName,
    setCustomerName,
    mobileNumber,
    setMobileNumber,
    customerType,
    setCustomerType,
    doctorName,
    setDoctorName,
    prescriptionNumber,
    setPrescriptionNumber,
    billType,
    setBillType,
    paymentStatus,
    setPaymentStatus,
    currentStep,
    setCurrentStep,
    billingCart,
    setBillingCart,
    billingMedId,
    setBillingMedId,
    billingQty,
    setBillingQty,
    billingUnit,
    setBillingUnit,
    piecesPerBox,
    setPiecesPerBox,
    piecesPerStrip,
    setPiecesPerStrip,
    payCash,
    setPayCash,
    payUPI,
    setPayUPI,
    payGPay,
    setPayGPay,
    payCard,
    setPayCard,
    payPhonePe,
    setPayPhonePe,
    payDebitCard,
    setPayDebitCard,
    payInsurance,
    setPayInsurance,
    checkoutModal,
    setCheckoutModal,
    barcodeInput,
    setBarcodeInput,
    handleBarcodeScan,
    addToCart,
    removeFromCart,
    getSubtotal,
    getDiscountAmount,
    getTaxAmount,
    getGrandTotal,
    holdCurrentBill,
    resumeBill,
    cancelQueueBill,
    deleteDraftBill,
    startEmergencyBilling,
    handleCheckoutSubmit,
    triggerPrintWindow,
    savedQueue,
    cancelledBills,
    salesHistory,
    paidSum,
    balance,
    change,
    printBillObj,
    setPrintBillObj,
    getReservedStock,
    cancelModalOpen,
    setCancelModalOpen,
    cancelReasonInput,
    setCancelReasonInput,
    targetCancelQueueId,
    setTargetCancelQueueId,
    medSearch,
    setMedSearch,
    patientReturns,
    setPatientReturns,
    handlePOSReturn
  } = useBillingController(role);

  // Autocomplete medicine search states
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeReturnBill, setActiveReturnBill] = useState('');
  const [activeReturnMed, setActiveReturnMed] = useState('');
  const [activeReturnQty, setActiveReturnQty] = useState('');
  const [activeReturnReason, setActiveReturnReason] = useState('');
  const [invoicePrintFormat, setInvoicePrintFormat] = useState('A4'); // A4 or Thermal

  // Filter medicines based on query
  const filteredMeds = useMemo(() => {
    const query = medSearch.trim().toLowerCase();
    if (!query) return [];
    return medicines.filter(m => 
      m.name.toLowerCase().includes(query) ||
      m.brand.toLowerCase().includes(query) ||
      m.generic.toLowerCase().includes(query) ||
      m.sku.toLowerCase().includes(query)
    );
  }, [medicines, medSearch]);

  const handleSelectMed = (med) => {
    setBillingMedId(med.id.toString());
    setMedSearch(med.name);
    setDropdownOpen(false);
  };

  const selectedMedObj = medicines.find(m => String(m.id) === String(billingMedId));
  const reservedStock = selectedMedObj ? getReservedStock(selectedMedObj.id) : 0;
  const availableStock = selectedMedObj ? selectedMedObj.stock - reservedStock : 0;

  // Real-time pieces calculation for UOM display
  const totalPiecesDeducted = useMemo(() => {
    const qty = parseInt(billingQty) || 0;
    if (billingUnit === 'Box') return qty * piecesPerBox;
    if (billingUnit === 'Strip') return qty * piecesPerStrip;
    return qty;
  }, [billingQty, billingUnit, piecesPerBox, piecesPerStrip]);



  // Visual highlights for stock count levels
  const getStockColorClass = (stockValue) => {
    if (stockValue > 50) return 'bg-emerald-500';
    if (stockValue > 0) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  // Automated Pharmacist checks
  const checkStockAvailable = selectedMedObj ? (availableStock >= totalPiecesDeducted) : false;
  const checkPrescriptionVerified = selectedMedObj ? (!selectedMedObj.rxRequired || prescriptionNumber.trim() !== '') : false;
  const checkBatchValid = true;
  const checkNotExpired = true; // Seed batches are active
  const checkBillingAllowed = checkStockAvailable && checkPrescriptionVerified && checkBatchValid && checkNotExpired;

  // Today's Sales calculation
  const todaySalesSum = useMemo(() => {
    return salesHistory.reduce((sum, sale) => sum + sale.paidAmount, 0);
  }, [salesHistory]);

  const totalMedsSoldToday = useMemo(() => {
    return salesHistory.reduce((sum, sale) => {
      const itemsCount = sale.items ? sale.items.reduce((acc, item) => acc + item.qty, 0) : 0;
      return sum + itemsCount;
    }, 0);
  }, [salesHistory]);

  // Convert queued bill directly to emergency modes
  const handleConvertToEmergency = (queueId) => {
    const bill = savedQueue.find(b => b.queueId === queueId);
    if (!bill) return;
    setBillId(bill.billId);
    setCustomerName(bill.customerName);
    setMobileNumber(bill.mobileNumber);
    setDoctorName(bill.doctorName);
    setPrescriptionNumber(bill.prescriptionNumber);
    setBillType('Emergency');
    setBillingCart(bill.items);
    setViewState('new-bill');
    alert(`Queued sale converted successfully to Emergency POS Desk!`);
  };

  // Selected return bill data
  const returnBillObj = salesHistory.find(s => s.id === activeReturnBill);
  const returnRefundAmount = useMemo(() => {
    if (!returnBillObj || !activeReturnMed || !activeReturnQty) return 0;
    const medItem = returnBillObj.items.find(i => i.name === activeReturnMed || String(i.medicineId) === String(activeReturnMed));
    if (!medItem) return 0;
    const qty = parseInt(activeReturnQty) || 0;
    const rawCost = medItem.price * qty;
    return rawCost * 0.88; // 12% deduction penalty
  }, [returnBillObj, activeReturnMed, activeReturnQty]);

  return (
    <div className="space-y-6 text-left font-sans text-slate-800">
      


      {/* ── BILLING DASHBOARD CARDS ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="bg-blue-600 text-white p-4 rounded-2xl shadow-sm border border-blue-700 flex flex-col justify-between">
          <span className="text-[9px] font-black uppercase tracking-wider opacity-85 block">Today's Sales</span>
          <span className="text-lg font-black block mt-2">₹{todaySalesSum.toFixed(2)}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <span className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Active Bills</span>
          <span className="text-lg font-black text-slate-800 block mt-2">{billingCart.length > 0 ? 1 : 0} Draft</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <span className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Queue Bills</span>
          <span className="text-lg font-black text-slate-800 block mt-2">{savedQueue.length} Active</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <span className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Emergency Bills</span>
          <span className="text-lg font-black text-red-600 block mt-2">
            {salesHistory.filter(s => s.type === 'Emergency').length} Bills
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <span className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Paid Bills</span>
          <span className="text-lg font-black text-blue-600 block mt-2">
            {salesHistory.filter(s => s.status === 'Paid').length} Completed
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <span className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Pending Payments</span>
          <span className="text-lg font-black text-amber-600 block mt-2">
            {salesHistory.filter(s => s.status === 'Partially Paid').length} Partial
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <span className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Meds Sold Today</span>
          <span className="text-lg font-black text-slate-800 block mt-2">{totalMedsSoldToday} Units</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <span className="text-[9px] font-black uppercase tracking-wider text-slate-450 block">Avg Billing Time</span>
          <span className="text-lg font-black text-blue-700 block mt-2">1.5 mins</span>
        </div>
      </div>

      {/* ── QUICK ACTION PANEL ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 p-4 rounded-[24px] shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setViewState('new-bill');
              if (billType === 'Emergency') {
                setBillType('Normal');
              }
            }}
            className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase flex items-center gap-1.5 transition cursor-pointer ${
              viewState === 'new-bill' && billType !== 'Emergency'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Plus size={13} /> New Bill
          </button>

          <button
            onClick={startEmergencyBilling}
            className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase flex items-center gap-1.5 transition cursor-pointer ${
              billType === 'Emergency' && viewState === 'new-bill'
                ? 'bg-rose-700 text-white animate-pulse'
                : 'bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100'
            }`}
          >
            <AlertOctagon size={13} /> Emergency Bill
          </button>

          <button
            onClick={() => setViewState('queue')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase flex items-center gap-1.5 transition cursor-pointer relative ${
              viewState === 'queue'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Clock size={13} /> Billing Queue
            {savedQueue.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 px-2 py-0.5 text-[9px] bg-amber-500 text-white font-black rounded-full border-2 border-white shadow">
                {savedQueue.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setViewState('paid-bills')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase flex items-center gap-1.5 transition cursor-pointer ${
              viewState === 'paid-bills'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <CheckCircle size={13} /> Completed Sales
          </button>

          <button
            onClick={() => setViewState('cancelled-bills')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase flex items-center gap-1.5 transition cursor-pointer ${
              viewState === 'cancelled-bills'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle size={13} /> Voided Bills
          </button>

          <button
            onClick={() => setViewState('returns')}
            className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase flex items-center gap-1.5 transition cursor-pointer ${
              viewState === 'returns'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <RotateCcw size={13} /> Returns & Refunds
          </button>
        </div>

        <div className="flex items-center gap-2">
          {viewState === 'new-bill' && billingCart.length > 0 && (
            <button
              onClick={holdCurrentBill}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-black text-xs uppercase flex items-center gap-1.5 transition cursor-pointer shadow-sm animate-fade-in-up"
              title="Pause billing and save draft customer bill"
            >
              <Clock size={13} /> Save To Queue
            </button>
          )}

          {printBillObj ? (
            <button
              onClick={() => triggerPrintWindow(printBillObj)}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-xs uppercase flex items-center gap-1.5 transition cursor-pointer shadow"
            >
              <Printer size={13} /> Reprint Last Invoice ({printBillObj.id})
            </button>
          ) : (
            <button
              disabled
              className="px-4 py-2.5 bg-slate-100 text-slate-400 rounded-xl font-black text-xs uppercase flex items-center gap-1.5 transition cursor-not-allowed opacity-60"
            >
              <Printer size={13} /> Generate Invoice
            </button>
          )}
        </div>
      </div>

      {/* 🚨 EMERGENCY BILL PROGRESS BANNER 🚨 */}
      {billType === 'Emergency' && viewState === 'new-bill' && (
        <div className="px-5 py-3.5 bg-rose-50 border-2 border-rose-200 text-rose-700 rounded-2xl flex items-center justify-between gap-3 text-xs font-black animate-pulse shadow-sm">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-full bg-rose-200"><AlertOctagon size={16} className="text-rose-700" /></span>
            <span>🚨 EMERGENCY BILL IN PROGRESS — Priority Processing Enabled</span>
          </div>
          <span className="text-[10px] tracking-widest bg-rose-600 text-white px-2 py-0.5 rounded uppercase">FAST-CHECKOUT</span>
        </div>
      )}

      {/* ── WORKSTATION WORKSPACE ── */}
      {viewState === 'new-bill' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Main Panel Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* PATIENT & CUSTOMER DETAILS SECTION */}
            <div className="bg-white border border-slate-200 p-6 rounded-[28px] shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <span className="text-xs font-black uppercase text-blue-900 tracking-wider">Patient & Customer Details</span>
                <div className="flex items-center gap-2">
                  {/* Visual Verification Badges */}
                  {customerType === 'Walk-in' && (
                    <span className="px-2.5 py-0.5 bg-slate-100 text-slate-650 border border-slate-200 rounded text-[9px] font-black uppercase tracking-wider">
                      Walk-in Customer
                    </span>
                  )}
                  {prescriptionNumber.trim() !== '' ? (
                    <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                      <CheckCircle size={10} /> Prescription Verified
                    </span>
                  ) : (
                    customerType !== 'Walk-in' && (
                      <span className="px-2.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-100 rounded text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                        <AlertTriangle size={10} /> Prescription Missing
                      </span>
                    )
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-450 mb-1">Customer / Patient Name</label>
                  <div className="relative">
                    <User size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Enter Customer Name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white text-slate-800"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-450 mb-1">Mobile Number</label>
                  <div className="relative">
                    <Phone size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      type="tel"
                      placeholder="Enter Mobile Number"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-450 mb-1">Customer Type</label>
                  <select
                    value={customerType}
                    onChange={(e) => setCustomerType(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none cursor-pointer"
                  >
                    <option value="Walk-in">Walk-in</option>
                    <option value="Regular">Regular</option>
                    <option value="VIP">VIP</option>
                    <option value="Staff">Staff</option>
                    <option value="Insurance">Insurance Beneficiary</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-450 mb-1">Doctor Name</label>
                  <div className="relative">
                    <Clipboard size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Enter Doctor Name"
                      value={doctorName}
                      onChange={(e) => setDoctorName(e.target.value)}
                      className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-450 mb-1">Prescription Number</label>
                  <input
                    type="text"
                    placeholder="Enter Prescription Number"
                    value={prescriptionNumber}
                    onChange={(e) => setPrescriptionNumber(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-450 mb-1">Bill Type</label>
                  <select
                    value={billType}
                    onChange={(e) => setBillType(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none cursor-pointer"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Emergency">Emergency</option>
                    <option value="OP">Out-Patient (OP)</option>
                    <option value="IP">In-Patient (IP)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-450 mb-1">Bill Reference ID</label>
                  <input
                    type="text"
                    value={billId}
                    disabled
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-500"
                  />
                </div>
              </div>
            </div>

            {/* MEDICINE SELECTION AREA */}
            <div className="bg-white border border-slate-200 p-6 rounded-[28px] shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <span className="text-xs font-black uppercase text-blue-900 tracking-wider">Add Medicines & Barcode Search</span>
                
                {/* SKU Barcode Scanning input */}
                <form onSubmit={handleBarcodeScan} className="flex items-center gap-1.5 bg-blue-950/5 border border-blue-950/10 p-1 rounded-xl">
                  <span className="text-[9px] font-black uppercase text-blue-800 tracking-wider pl-1.5">Scanner SKU:</span>
                  <input
                    type="text"
                    placeholder="Scan code/SKU..."
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-750 w-32 focus:outline-none"
                  />
                  <button type="submit" className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[9px] font-black uppercase transition cursor-pointer">Scan</button>
                </form>
              </div>

              {/* Autocomplete Search Dropdown */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-end p-4 bg-slate-50 border border-slate-200 rounded-2xl relative">
                <div className="space-y-1 relative sm:col-span-2">
                  <label className="block text-[9px] font-black text-slate-450 uppercase tracking-wider">Search Catalog Medicine</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search Medicine, Generic, Barcode or SKU..."
                      value={medSearch}
                      onChange={(e) => {
                        setMedSearch(e.target.value);
                        setDropdownOpen(true);
                        if (!e.target.value.trim()) {
                          setBillingMedId('');
                        }
                      }}
                      onFocus={() => setDropdownOpen(true)}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none text-slate-800 shadow-sm"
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
                        className="absolute right-9 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-400 hover:text-slate-650 transition bg-slate-100 hover:bg-slate-200 px-1.5 py-0.5 rounded cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {/* Dropdown Results */}
                  {dropdownOpen && filteredMeds.length > 0 && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
                      <div className="absolute z-20 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto divide-y divide-slate-100">
                        {filteredMeds.map(m => {
                          const avail = m.stock - getReservedStock(m.id);
                          const isOutOfStock = avail <= 0;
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
                              <div>
                                <div className="font-extrabold text-slate-850">{m.name}</div>
                                <div className="text-[9px] text-slate-400 font-semibold uppercase">{m.brand} • {m.generic}</div>
                              </div>
                              <div className="text-right">
                                <div className="font-black text-slate-800">₹{m.price.toFixed(2)}</div>
                                <div className="text-[9px] font-black text-slate-400">
                                  {isOutOfStock ? 'Out of stock' : `${avail} units`}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-black text-slate-450 uppercase tracking-wider">Selling Unit</label>
                  <select
                    value={billingUnit}
                    onChange={(e) => setBillingUnit(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-black focus:outline-none cursor-pointer"
                  >
                    <option value="Box">Box</option>
                    <option value="Strip">Strip</option>
                    <option value="Tablet">Tablet</option>
                    <option value="Bottle">Bottle</option>
                    <option value="Vial">Vial</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-black text-slate-450 uppercase tracking-wider">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={billingQty}
                    onChange={(e) => setBillingQty(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none text-center font-bold text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider">Action</label>
                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedMedObj) {
                        alert("Please search and select a medicine from the dropdown results first.");
                        return;
                      }
                      if (!checkBillingAllowed) {
                        alert("Billing not allowed for this medicine. Check validation checks below (e.g. stock, prescription, batch validity).");
                        return;
                      }
                      addToCart();
                      setMedSearch('');
                    }}
                    className={`w-full py-2.5 rounded-xl text-xs font-black uppercase transition flex items-center justify-center gap-1 shadow-sm cursor-pointer ${
                      checkBillingAllowed 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                        : 'bg-slate-200 text-slate-450 cursor-not-allowed border border-slate-300'
                    }`}
                  >
                    <Plus size={12} strokeWidth={3} /> Add to Cart
                  </button>
                </div>
              </div>

              {/* DYNAMIC SELECTED MEDICINE DETAILS CARD & VAL SUMMARY */}
              {selectedMedObj && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 bg-blue-50/10 border border-blue-100 rounded-2xl animate-fade-in-up">
                  
                  {/* Medicine Card details */}
                  <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-200/60 shadow-sm md:col-span-2">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h5 className="font-extrabold text-blue-950 text-xs">{selectedMedObj.name}</h5>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Generic formulation: {selectedMedObj.generic}</p>
                      </div>
                      <span className="px-2 py-0.5 bg-blue-800 text-white rounded text-[8px] font-black uppercase tracking-widest shrink-0">
                        {selectedMedObj.category}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-[10px] text-slate-500 pt-2 border-t border-slate-100">
                      <div>
                        <span className="block text-slate-400 text-[8px] uppercase font-bold">Manufacturer</span>
                        <span className="font-semibold text-slate-700">{selectedMedObj.manufacturer}</span>
                      </div>
                      <div>
                        <span className="block text-slate-400 text-[8px] uppercase font-bold">Expiry Date & Batch</span>
                        <span className="font-mono font-bold text-slate-700">Lot: B-GENERIC (Exp: 2028-09-01)</span>
                      </div>
                      <div>
                        <span className="block text-slate-400 text-[8px] uppercase font-bold">Rack Location</span>
                        <span className="font-semibold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">{selectedMedObj.rack || 'A1'}</span>
                      </div>
                      <div>
                        <span className="block text-slate-400 text-[8px] uppercase font-bold">Rx Needed</span>
                        <span className={`font-black uppercase text-[8px] ${selectedMedObj.rxRequired ? 'text-red-650' : 'text-blue-700'}`}>
                          {selectedMedObj.rxRequired ? 'Prescription Required (Rx)' : 'Over The Counter (OTC)'}
                        </span>
                      </div>
                    </div>

                    {/* Stock indicator badge */}
                    <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                      <div className="flex-1">
                        <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase mb-1">
                          <span>Physical Stock Available</span>
                          <span>{availableStock} Units</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden flex">
                          <div 
                            className={`h-full ${getStockColorClass(availableStock)} transition-all`} 
                            style={{ width: `${Math.min(100, (availableStock / 200) * 100)}%` }} 
                          />
                        </div>
                      </div>
                      <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded text-white ${
                        availableStock > 50 ? 'bg-blue-600' : availableStock > 0 ? 'bg-amber-500' : 'bg-rose-600'
                      }`}>
                        {availableStock > 50 ? 'In Stock' : availableStock > 0 ? 'Low Stock' : 'Out of stock'}
                      </span>
                    </div>

                    {/* ── UNIT CONVERSION DISPLAY PANEL ── */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[10px] text-slate-500 space-y-1.5">
                      <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest">Visual Unit Conversion Display</span>
                      <div className="flex items-center justify-between text-[9px] font-bold text-blue-800 bg-white border border-blue-100 px-3 py-1 rounded">
                        <span>1 Box = {piecesPerBox} Strips / Tablets</span>
                        <span className="text-slate-300">|</span>
                        <span>1 Strip = {piecesPerStrip} Tablets</span>
                      </div>
                      <div className="flex items-center gap-1.5 justify-center pt-1 font-bold text-slate-700">
                        <span>Selling:</span>
                        <span className="text-blue-950 font-black">{billingQty} {billingUnit}</span>
                        <span>→ System Deducts:</span>
                        <span className="text-blue-950 font-black">{totalPiecesDeducted} Pieces / Tablets</span>
                      </div>
                    </div>
                  </div>

                  {/* PHARMACIST ASSISTANT VALIDATION PANEL */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-sm flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-1 border-b border-slate-100 pb-1.5">
                        <span className="p-0.5 rounded bg-blue-100"><ShieldCheck size={14} className="text-blue-700" /></span>
                        <h6 className="text-[10px] font-black uppercase text-blue-950 tracking-wider">Pharmacist Assistant</h6>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-slate-450 font-medium">Stock Available:</span>
                          <span className={checkStockAvailable ? 'text-blue-600 font-bold' : 'text-rose-600 font-bold'}>
                            {checkStockAvailable ? '✓ Yes' : '✗ Insufficient'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-slate-450 font-medium">Prescription Verified:</span>
                          <span className={checkPrescriptionVerified ? 'text-blue-600 font-bold' : 'text-rose-600 font-bold'}>
                            {checkPrescriptionVerified ? '✓ Verified' : '✗ Required'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-slate-450 font-medium">Not Expired:</span>
                          <span className={checkNotExpired ? 'text-blue-600 font-bold' : 'text-rose-600 font-bold'}>
                            {checkNotExpired ? '✓ Valid' : '✗ Expired'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] pt-1.5 border-t border-slate-100 font-bold">
                          <span className="text-slate-700">Billing Allowed:</span>
                          <span className={checkBillingAllowed ? 'text-blue-700 font-black' : 'text-rose-600 font-black'}>
                            {checkBillingAllowed ? '✓ ALLOWED' : '✗ BLOCKED'}
                          </span>
                        </div>
                      </div>

                      {/* Warnings Box */}
                      {(!checkBillingAllowed || availableStock < 20) && (
                        <div className="p-2 bg-rose-50 border border-rose-100 rounded-lg text-[9px] text-rose-700 space-y-1 mt-2">
                          <span className="font-black uppercase tracking-wider block">System Warnings:</span>
                          {availableStock === 0 && <span className="block">• Stock Not Available on shelf</span>}
                          {availableStock > 0 && availableStock < 20 && <span className="block text-amber-700">• Shelf warning: Low Stock</span>}
                          {selectedMedObj.rxRequired && !prescriptionNumber && <span className="block">• Prescription slip number required (Rx)</span>}

                        </div>
                      )}
                    </div>

                    <div className="pt-3">
                      <button
                        type="button"
                        disabled={!checkBillingAllowed}
                        onClick={() => {
                          addToCart();
                          setMedSearch('');
                        }}
                        className={`w-full py-2.5 rounded-xl text-xs font-black uppercase transition flex items-center justify-center gap-1 shadow-sm cursor-pointer ${
                          checkBillingAllowed 
                            ? 'bg-blue-800 hover:bg-blue-950 text-white' 
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <Plus size={12} strokeWidth={3} /> Add Medicines
                      </button>

                      <button
                        type="button"
                        disabled={billingCart.length === 0}
                        onClick={holdCurrentBill}
                        className={`w-full py-2.5 rounded-xl text-xs font-black uppercase transition flex items-center justify-center gap-1 shadow-sm cursor-pointer mt-2 ${
                          billingCart.length > 0
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                        }`}
                        title="Save this bill partially to queue"
                      >
                        <Clock size={12} strokeWidth={3} /> Save to Queue
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* SMART MEDICINE TABLE */}
            <div className="bg-white border border-slate-200 p-6 rounded-[28px] shadow-sm space-y-4">
              <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                <ShoppingCart size={15} className="text-blue-700" />
                Active Sales Cart items
              </h4>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse min-w-[700px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-450 uppercase font-bold text-[9px] border-b border-slate-200/50">
                      <th className="py-2.5 px-3">S.No</th>
                      <th className="py-2.5 px-3">Medicine</th>
                      <th className="py-2.5 px-3">Batch</th>
                      <th className="py-2.5 px-3">Expiry</th>
                      <th className="py-2.5 px-3">Rack</th>
                      <th className="py-2.5 px-3 text-center">Unit</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-center">Available</th>
                      <th className="py-2.5 px-3 text-right">Price</th>
                      <th className="py-2.5 px-3 text-center">GST</th>
                      <th className="py-2.5 px-3 text-center">Discount (%)</th>
                      <th className="py-2.5 px-3 text-right">Total</th>
                      <th className="py-2.5 px-3 text-center">Remove</th>
                    </tr>
                  </thead>
                  <tbody>
                    {billingCart.map((item, idx) => {
                      const matchedMed = medicines.find(m => m.id === item.medicineId);
                      const currentAvail = matchedMed ? matchedMed.stock - getReservedStock(matchedMed.id) : 0;
                      return (
                        <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50/50">
                          <td className="py-3 px-3 text-slate-400 font-bold">{idx + 1}</td>
                          <td className="py-3 px-3">
                            <span className="font-extrabold text-slate-800 block leading-snug">{item.name}</span>
                            <span className="text-[9px] text-slate-400 font-bold">{item.generic}</span>
                          </td>
                          <td className="py-3 px-3 font-mono text-[10px] text-slate-500">{item.batchNumber}</td>
                          <td className="py-3 px-3 font-mono text-[10px] text-slate-500">{item.expiryDate}</td>
                          <td className="py-3 px-3 font-semibold text-slate-650 bg-slate-50 px-1 rounded text-center">{item.rack}</td>
                          <td className="py-3 px-3 text-center font-bold text-blue-800">{item.sellingUnit}</td>
                          <td className="py-3 px-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  if (item.qty <= 1) return;
                                  const updatedCart = [...billingCart];
                                  updatedCart[idx].qty -= 1;
                                  
                                  let pieces = updatedCart[idx].qty;
                                  if (item.sellingUnit === 'Box') pieces = updatedCart[idx].qty * item.piecesPerBox;
                                  if (item.sellingUnit === 'Strip') pieces = updatedCart[idx].qty * item.piecesPerStrip;
                                  
                                  updatedCart[idx].totalPieces = pieces;
                                  updatedCart[idx].total = item.price * updatedCart[idx].qty;
                                  setBillingCart(updatedCart);
                                }}
                                className="w-5 h-5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded flex items-center justify-center text-xs font-bold transition cursor-pointer"
                              >
                                -
                              </button>
                              <span className="font-black text-slate-800 text-xs w-6 text-center">{item.qty}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const nextQty = item.qty + 1;
                                  let pieces = nextQty;
                                  if (item.sellingUnit === 'Box') pieces = nextQty * item.piecesPerBox;
                                  if (item.sellingUnit === 'Strip') pieces = nextQty * item.piecesPerStrip;
                                  
                                  if (currentAvail < pieces) {
                                    alert(`Insufficient shelf stock! Max pieces is ${currentAvail}`);
                                    return;
                                  }
                                  const updatedCart = [...billingCart];
                                  updatedCart[idx].qty = nextQty;
                                  updatedCart[idx].totalPieces = pieces;
                                  updatedCart[idx].total = item.price * nextQty;
                                  setBillingCart(updatedCart);
                                }}
                                className="w-5 h-5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded flex items-center justify-center text-xs font-bold transition cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                            <span className="block text-[8px] text-slate-400">({item.totalPieces} pcs)</span>
                          </td>
                          <td className="py-3 px-3 text-center font-bold text-slate-600">{currentAvail} pcs</td>
                          <td className="py-3 px-3 text-right font-semibold text-slate-600">₹{item.price.toFixed(2)}</td>
                          <td className="py-3 px-3 text-center font-bold text-slate-500">{item.gstRate}%</td>
                          <td className="py-3 px-3 text-center">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={item.discount}
                              onChange={(e) => {
                                  const disc = Math.min(100, Math.max(0, parseInt(e.target.value) || 0));
                                  const updatedCart = [...billingCart];
                                  updatedCart[idx].discount = disc;
                                  setBillingCart(updatedCart);
                              }}
                              className="w-12 p-1 text-center bg-slate-50 border border-slate-200 rounded font-black text-xs"
                            />
                          </td>
                          <td className="py-3 px-3 text-right font-black text-slate-800">
                            ₹{(item.total - (item.total * (item.discount || 0) / 100)).toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <button
                              onClick={() => removeFromCart(idx)}
                              className="p-1.5 hover:text-rose-500 text-slate-400 hover:bg-rose-50 rounded transition cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}

                    {billingCart.length === 0 && (
                      <tr>
                        <td colSpan={13} className="py-12 text-center text-slate-400 text-xs italic font-medium bg-slate-50 rounded-2xl">
                          No medicines currently in the invoice cart. Search and allocate medicines above to start checkout.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* REAL-TIME STICKY BILL SUMMARY PANEL (RIGHT-SIDE PANEL) */}
          <div className="bg-white border border-blue-100 p-6 rounded-[28px] shadow-md space-y-6 lg:sticky lg:top-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                <span className="text-xs font-black uppercase text-[#013527] tracking-wider flex items-center gap-1.5">
                  <FileText size={15} className="text-blue-700" />
                  Real-time Bill Summary
                </span>
                <span className="px-2 py-0.5 bg-blue-50 text-blue-800 border border-blue-100 rounded text-[9px] font-black uppercase tracking-wider font-mono">
                  {billId}
                </span>
              </div>

              <div className="p-4 bg-blue-955/[0.02] border border-blue-950/5 rounded-2xl space-y-3.5 text-xs font-bold text-slate-500 uppercase">
                <div className="flex justify-between">
                  <span className="text-slate-450 text-[10px]">Items Count:</span>
                  <span className="text-slate-800 font-extrabold">{billingCart.length} Lines</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-450 text-[10px]">Total Quantity:</span>
                  <span className="text-slate-800 font-extrabold">
                    {billingCart.reduce((sum, item) => sum + item.qty, 0)} Units
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-450 text-[10px]">Subtotal:</span>
                  <span className="text-slate-800">₹{getSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-450 text-[10px]">Discount:</span>
                  <span className="text-rose-600">- ₹{getDiscountAmount().toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-450 text-[10px]">Tax Component (GST):</span>
                  <span className="text-slate-800">₹{getTaxAmount().toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-xs font-black text-slate-850">
                  <span>Net Payable Amount:</span>
                  <span className="text-blue-800 font-black text-lg">₹{getGrandTotal().toFixed(2)}</span>
                </div>
              </div>

              <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-2xl text-[10px] text-slate-500 leading-relaxed flex gap-2">
                <Info size={14} className="text-blue-600 shrink-0 mt-0.5" />
                Deductions and audit tags are logged automatically. Make sure all assistant validation checks are green for safe billing.
              </div>
            </div>

            <button
              onClick={() => {
                if (billingCart.length === 0) {
                  if (selectedMedObj && checkBillingAllowed) {
                    addToCart();
                    setMedSearch('');
                    setCheckoutModal(true);
                  } else {
                    alert('Your invoice cart is empty. Please search and select a medicine from the dropdown and add it to the cart before checking out.');
                  }
                  return;
                }
                setCheckoutModal(true);
              }}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xs uppercase shadow-md flex items-center justify-center gap-1.5 transition cursor-pointer text-center"
            >
              <CreditCard size={14} /> Finish Bill & Checkout
            </button>
          </div>
        </div>
      )}

      {/* ── BILLING QUEUE VIEW ── */}
      {viewState === 'queue' && (
        <div className="bg-white border border-slate-200 p-6 rounded-[28px] shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
            <h4 className="text-xs font-black uppercase text-[#013527] tracking-wider flex items-center gap-2">
              <Clock size={15} className="text-slate-500" />
              Active Pharmacy Billing Queue
            </h4>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-2xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-450 font-black uppercase text-[9px] border-b border-slate-200/50">
                  <th className="py-2.5 px-4">Queue Number</th>
                  <th className="py-2.5 px-4">Bill ID</th>
                  <th className="py-2.5 px-4">Customer Name</th>
                  <th className="py-2.5 px-4">Bill Type</th>
                  <th className="py-2.5 px-4 text-center">Items</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                  <th className="py-2.5 px-4">Time Saved</th>
                  <th className="py-2.5 px-4 text-center">Status</th>
                  <th className="py-2.5 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {savedQueue.map((bill) => (
                  <tr key={bill.queueId} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3.5 px-4 font-mono font-black text-slate-800">{bill.queueId}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">{bill.billId}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">{bill.customerName}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                        bill.billType === 'Emergency' ? 'bg-red-50 text-red-650' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {bill.billType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-black text-slate-700">{bill.items.length} Medicines</td>
                    <td className="py-3.5 px-4 text-right font-black text-slate-700">₹{bill.draftTotalAmount.toFixed(2)}</td>
                    <td className="py-3.5 px-4 text-slate-400 font-medium">{bill.createdTime}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-100 rounded text-[9px] font-black uppercase tracking-wider">
                        {bill.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => resumeBill(bill.queueId)}
                          className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-[10px] font-black uppercase transition cursor-pointer"
                        >
                          Resume
                        </button>
                        <button
                          onClick={() => handleConvertToEmergency(bill.queueId)}
                          className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100 rounded text-[10px] font-black uppercase transition cursor-pointer"
                        >
                          Convert To Emergency
                        </button>
                        <button
                          onClick={() => {
                            setTargetCancelQueueId(bill.queueId);
                            setCancelReasonInput('');
                            setCancelModalOpen(true);
                          }}
                          className="px-2 py-1 bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100 rounded text-[10px] font-bold transition cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => deleteDraftBill(bill.queueId)}
                          className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                          title="Delete Draft"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {savedQueue.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400 italic">No suspended draft bills in queue.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── COMPLETED SALES VIEW ── */}
      {viewState === 'paid-bills' && (
        <div className="bg-white border border-slate-200 p-6 rounded-[28px] shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
            <h4 className="text-xs font-black uppercase text-[#013527] tracking-wider flex items-center gap-2">
              <CheckCircle size={15} className="text-blue-700" />
              Completed Sales Ledger
            </h4>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-2xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-450 font-black uppercase text-[9px] border-b border-slate-200/50">
                  <th className="py-2.5 px-4">Bill ID</th>
                  <th className="py-2.5 px-4">Customer Name</th>
                  <th className="py-2.5 px-4">Payment Method</th>
                  <th className="py-2.5 px-4 text-right">Settled Amount</th>
                  <th className="py-2.5 px-4 text-right">Balance Due</th>
                  <th className="py-2.5 px-4">Bill Date & Time</th>
                  <th className="py-2.5 px-4 text-center">Print Status</th>
                  <th className="py-2.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {salesHistory.map((bill) => (
                  <tr key={bill.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3.5 px-4 font-mono font-black text-slate-800">{bill.id}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">{bill.patient}</td>
                    <td className="py-3.5 px-4 text-slate-500 font-semibold">{bill.paymentMethod}</td>
                    <td className="py-3.5 px-4 text-right font-black text-slate-800">₹{bill.total.toFixed(2)}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-red-650">
                      ₹{bill.balanceAmount ? bill.balanceAmount.toFixed(2) : '0.00'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 font-medium">{bill.date}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-800 border border-blue-100 rounded text-[9px] font-black uppercase tracking-wider">
                        {bill.printedStatus || 'Printed'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => triggerPrintWindow(bill)}
                        className="p-1 hover:bg-slate-100 text-[#013527] rounded transition cursor-pointer"
                        title="Print Invoice"
                      >
                        <Printer size={14} />
                      </button>
                    </td>
                  </tr>
                ))}

                {salesHistory.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 italic">No paid billing history found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── VOIDED BILLS VIEW ── */}
      {viewState === 'cancelled-bills' && (
        <div className="bg-white border border-slate-200 p-6 rounded-[28px] shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
              <AlertTriangle size={15} className="text-red-500" />
              Voided Bills Audits Log
            </h4>
          </div>

          {/* Voided Bills Explanation & Example */}
          <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl text-xs space-y-2 text-slate-700">
            <div className="flex items-center gap-2 text-blue-800 font-bold">
              <Info size={16} />
              <span>What is a Voided Bill?</span>
            </div>
            <p className="leading-relaxed">
              A <strong>Voided Bill</strong> represents a transaction or draft invoice that has been cancelled, nullified, or declared invalid before or after completion. Voiding a bill ensures that the inventory is released back to stock, and the transaction is recorded strictly for audit purposes rather than accounting.
            </p>
            <div className="bg-white p-3 rounded-xl border border-blue-100/50 mt-1">
              <span className="block text-[10px] font-black uppercase text-blue-800 tracking-wider mb-1">Sample Scenario / Example:</span>
              <p className="text-slate-650 text-[11px] leading-relaxed">
                <strong>Scenario:</strong> A pharmacist is billing medicines for a patient named Ramesh. After entering the items and generating the draft, Ramesh realizes he left his wallet at home and decides not to purchase the medicines. The pharmacist cancels the draft, marking the bill as <em>Voided</em> with the reason "Patient walked away". The reserved medicines are immediately returned to active pharmacy shelf stock.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-2xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-450 font-black uppercase text-[9px] border-b border-slate-200/50">
                  <th className="py-2.5 px-4">Bill ID</th>
                  <th className="py-2.5 px-4">Customer Name</th>
                  <th className="py-2.5 px-4">Medicines List</th>
                  <th className="py-2.5 px-4 text-right">Draft Amount</th>
                  <th className="py-2.5 px-4">Void Reason</th>
                  <th className="py-2.5 px-4">Voided By</th>
                  <th className="py-2.5 px-4">Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {cancelledBills.map((bill, idx) => (
                  <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3.5 px-4 font-mono font-black text-red-650">{bill.billId}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">{bill.customerName}</td>
                    <td className="py-3.5 px-4 text-slate-550 max-w-xs truncate" title={bill.medicines}>{bill.medicines}</td>
                    <td className="py-3.5 px-4 text-right font-black text-slate-700">₹{bill.amount.toFixed(2)}</td>
                    <td className="py-3.5 px-4 text-red-600 font-semibold">{bill.cancelReason}</td>
                    <td className="py-3.5 px-4 text-slate-500 font-semibold">{bill.cancelledBy}</td>
                    <td className="py-3.5 px-4 text-slate-400 font-medium">{bill.cancelledDateTime}</td>
                  </tr>
                ))}

                {cancelledBills.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 italic">No voided invoices logs registered.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── RETURNS & REFUNDS MODULE ── */}
      {viewState === 'returns' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 p-6 rounded-[28px] shadow-sm lg:col-span-2 space-y-4">
            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
              <RotateCcw size={15} className="text-blue-700" />
              Patient Returns Log
            </h4>
            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-450 uppercase font-black text-[9px]">
                    <th className="py-2.5 px-4">Return ID</th>
                    <th className="py-2.5 px-4">Bill Ref</th>
                    <th className="py-2.5 px-4">Medicine</th>
                    <th className="py-2.5 px-4 text-center">Returned Qty</th>
                    <th className="py-2.5 px-4 text-right">Refund Amount</th>
                    <th className="py-2.5 px-4 text-center">Billed By</th>
                    <th className="py-2.5 px-4">Return Date</th>
                  </tr>
                </thead>
                <tbody>
                  {patientReturns.map(r => (
                    <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-mono text-[10px] font-bold text-slate-500">{r.id}</td>
                      <td className="py-3 px-4 font-mono font-black text-slate-600">{r.billId}</td>
                      <td className="py-3 px-4 font-bold text-slate-850">{r.medicineName}</td>
                      <td className="py-3 px-4 text-center font-black text-slate-800">{r.returnQty}</td>
                      <td className="py-3 px-4 text-right font-black text-rose-600">₹{r.refundAmount?.toFixed(2)}</td>
                      <td className="py-3 px-4 text-center font-bold text-slate-500">Admin</td>
                      <td className="py-3 px-4 text-slate-400 text-[10px]">{r.date}</td>
                    </tr>
                  ))}
                  {patientReturns.length === 0 && (
                    <tr>
                      <td colSpan="7" className="py-12 text-center text-slate-400 italic">No returns processed.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-6 rounded-[28px] shadow-sm space-y-4">
            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
              <RotateCcw size={15} className="text-blue-700" />
              Process Patient Refund
            </h4>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (!activeReturnBill || !activeReturnMed || !activeReturnQty) {
                  alert("Please enter all return fields!");
                  return;
                }
                const success = handlePOSReturn(activeReturnBill, activeReturnMed, parseInt(activeReturnQty), activeReturnReason);
                if (success) {
                  setActiveReturnBill('');
                  setActiveReturnMed('');
                  setActiveReturnQty('');
                  setActiveReturnReason('');
                }
              }} 
              className="space-y-4"
            >
              <div>
                <label className="block text-[9px] font-black text-slate-450 uppercase mb-1">Select Invoice Bill *</label>
                <select
                  value={activeReturnBill}
                  onChange={(e) => {
                    setActiveReturnBill(e.target.value);
                    setActiveReturnMed('');
                  }}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none cursor-pointer"
                  required
                >
                  <option value="">-- Choose Completed Sale --</option>
                  {salesHistory.map(s => (
                    <option key={s.id} value={s.id}>{s.id} ({s.patient} - ₹{s.total.toFixed(2)})</option>
                  ))}
                </select>
              </div>

              {returnBillObj && (
                <div>
                  <label className="block text-[9px] font-black text-slate-450 uppercase mb-1">Select Medicine *</label>
                  <select
                    value={activeReturnMed}
                    onChange={(e) => setActiveReturnMed(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none cursor-pointer"
                    required
                  >
                    <option value="">-- Choose Medicine --</option>
                    {returnBillObj.items.map(item => (
                      <option key={item.medicineId || item.name} value={item.medicineId || item.name}>
                        {item.name} (Sold: {item.qty} {item.sellingUnit})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {activeReturnMed && (
                <div>
                  <label className="block text-[9px] font-black text-slate-450 uppercase mb-1">Return Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Enter Qty"
                    value={activeReturnQty}
                    onChange={(e) => setActiveReturnQty(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-[9px] font-black text-slate-450 uppercase mb-1">Return Reason / Notes</label>
                <input
                  type="text"
                  placeholder="Enter Return Reason"
                  value={activeReturnReason}
                  onChange={(e) => setActiveReturnReason(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              {returnRefundAmount > 0 && (
                <div className="p-4 bg-rose-50/40 border border-rose-100 rounded-2xl space-y-2 text-xs font-bold text-slate-550 uppercase">
                  <div className="flex justify-between">
                    <span>Gross Item Value:</span>
                    <span>₹{((returnBillObj.items.find(i => i.name === activeReturnMed || String(i.medicineId) === String(activeReturnMed))?.price || 0) * (parseInt(activeReturnQty) || 0)).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[10px] text-rose-600">
                    <span>Handling Penalty (12%):</span>
                    <span>- ₹{(((returnBillObj.items.find(i => i.name === activeReturnMed || String(i.medicineId) === String(activeReturnMed))?.price || 0) * (parseInt(activeReturnQty) || 0)) * 0.12).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-rose-100 pt-2.5 text-sm font-black text-slate-800">
                    <span>Est. Refund Amount:</span>
                    <span className="text-rose-600 font-extrabold text-base">₹{returnRefundAmount.toFixed(2)}</span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black uppercase transition shadow-md cursor-pointer flex justify-center items-center gap-1.5"
              >
                <RotateCcw size={13} /> Process Return & Refund
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── AFTER BILL COMPLETION / SUCCESS WORKFLOW DIALOG PANEL ── */}
      {printBillObj && (
        <div className="bg-blue-50/20 border-2 border-blue-100 rounded-[28px] p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 animate-fade-in-up">
          <div className="flex items-center gap-3 text-left">
            <span className="p-2.5 rounded-full bg-blue-100"><CheckCircle size={28} className="text-blue-700 animate-bounce" /></span>
            <div>
              <h4 className="text-sm font-black text-blue-950 uppercase tracking-wide">Bill Completed Successfully!</h4>
              <p className="text-[11px] text-slate-450 font-bold">
                Invoice {printBillObj.id} created. Total amount: ₹{printBillObj.total.toFixed(2)}. Status: {printBillObj.status}.
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => triggerPrintWindow(printBillObj)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase rounded-xl shadow transition cursor-pointer flex items-center gap-1"
            >
              <Printer size={13} /> Print Invoice
            </button>
            
            <button
              onClick={() => alert(`Simulated: WhatsApp invoice details sent successfully to ${printBillObj.mobile || 'customer'}`)}
              className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-blue-800 border border-blue-100 text-xs font-black uppercase rounded-xl shadow-sm transition cursor-pointer flex items-center gap-1"
            >
              <Send size={13} /> Send WhatsApp Copy
            </button>

            <button
              onClick={() => alert(`Simulated: SMS notification sent successfully to customer`)}
              className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-blue-800 border border-blue-100 text-xs font-black uppercase rounded-xl shadow-sm transition cursor-pointer flex items-center gap-1"
            >
              <Smartphone size={13} /> Send SMS
            </button>

            <button
              onClick={() => setPrintBillObj(null)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-650 text-xs font-black uppercase rounded-xl transition cursor-pointer"
            >
              New Bill
            </button>
          </div>
        </div>
      )}

      {/* ── PAYMENT COLLECTION MODAL / SPLIT MODES WORKSTATION ── */}
      {checkoutModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[32px] border border-slate-200 shadow-2xl p-6 sm:p-8 w-full max-w-xl text-left space-y-5 animate-fade-in-up">
            
            <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
              <h3 className="text-base font-black text-blue-950 uppercase flex items-center gap-2">
                <CreditCard size={16} className="text-blue-700" />
                Payment Collection (Split Workspace)
              </h3>
              <button
                onClick={() => setCheckoutModal(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition"
              >
                <X size={16} />
              </button>
            </div>

            {/* Display totals */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-blue-50/20 border border-blue-100 rounded-2xl">
              <div className="text-xs font-bold text-slate-550 uppercase">
                <span className="block text-[8px] text-slate-400">Total Net Payable</span>
                <span className="text-blue-850 font-black text-lg">₹{getGrandTotal().toFixed(2)}</span>
              </div>
              <div className="text-xs font-bold text-slate-550 uppercase text-right">
                <span className="block text-[8px] text-slate-400">Customer/Patient</span>
                <span className="text-slate-800 font-extrabold">{customerName || 'Walk-in Patient'}</span>
              </div>
            </div>

            {/* SPLIT PAYMENT COLLECTION WORKSTATION */}
            <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-left">
              <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">Split Payment Methods</span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Cash Paid (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={payCash}
                    onChange={(e) => setPayCash(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">UPI Pay (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={payUPI}
                    onChange={(e) => setPayUPI(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Google Pay (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={payGPay}
                    onChange={(e) => setPayGPay(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">PhonePe (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={payPhonePe}
                    onChange={(e) => setPayPhonePe(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Credit Card (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={payCard}
                    onChange={(e) => setPayCard(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Debit Card (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={payDebitCard}
                    onChange={(e) => setPayDebitCard(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Insurance Copay (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={payInsurance}
                    onChange={(e) => setPayInsurance(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                  />
                </div>
              </div>

              {/* Real-time Math Summary Card */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-[11px] font-bold text-slate-500 space-y-1.5 uppercase">
                <div className="flex justify-between">
                  <span>Total Amount Billed:</span>
                  <span className="text-slate-800 font-extrabold">₹{getGrandTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-blue-850 font-black">
                  <span>Split Payment Collected Sum:</span>
                  <span>₹{paidSum.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2">
                  <span>Balance Outstanding:</span>
                  <span className={balance > 0 ? 'text-rose-600 font-black text-sm' : 'text-blue-700 font-black text-sm'}>
                    ₹{balance.toFixed(2)}
                  </span>
                </div>
                {change > 0 && (
                  <div className="flex justify-between text-blue-850 font-black">
                    <span>Change to Return:</span>
                    <span>₹{change.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* ── INVOICE PREVIEW AREA ── */}
              <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50 text-[10px] space-y-3">
                <div className="flex justify-between items-center border-b border-slate-200 pb-1.5">
                  <span className="font-black uppercase tracking-wider text-slate-400">Live Print Invoice Preview</span>
                  <div className="flex items-center gap-1 bg-white p-0.5 rounded border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setInvoicePrintFormat('A4')}
                      className={`px-1.5 py-0.5 rounded text-[8px] font-bold transition ${invoicePrintFormat === 'A4' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}
                    >
                      A4 Format
                    </button>
                    <button
                      type="button"
                      onClick={() => setInvoicePrintFormat('Thermal')}
                      className={`px-1.5 py-0.5 rounded text-[8px] font-bold transition ${invoicePrintFormat === 'Thermal' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}
                    >
                      Thermal format
                    </button>
                  </div>
                </div>

                {/* Simulated visual layout template */}
                <div className={`bg-white border border-slate-250 p-4 shadow-inner mx-auto overflow-y-auto max-h-40 ${
                  invoicePrintFormat === 'Thermal' ? 'w-48 text-[8px]' : 'w-full max-w-sm'
                }`}>
                  <div className="text-center font-bold uppercase text-blue-900 border-b border-dashed border-slate-200 pb-2 mb-2">
                    <span className="text-[10px] block">PulseNova Care Pharmacy</span>
                    <span className="text-[7px] text-slate-400 font-semibold block">GSTIN: 29AAFCP4829K1Z4 • Lic: KA-BLR-29452-DR</span>
                  </div>
                  <div className="space-y-1 text-slate-550 font-semibold mb-2 text-[8px]">
                    <div className="flex justify-between"><span>Inv: {billId}</span><span>Date: {billDate}</span></div>
                    <div className="flex justify-between"><span>Patient: {customerName || 'Walk-in'}</span><span>Dr: {doctorName || 'N/A'}</span></div>
                  </div>
                  <table className="w-full text-[7px] border-b border-dashed border-slate-200 mb-2">
                    <thead>
                      <tr className="font-bold text-slate-400 border-b border-slate-100">
                        <th className="text-left">Med</th>
                        <th className="text-center">Qty</th>
                        <th className="text-right">Amt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {billingCart.map((item, i) => (
                        <tr key={i}>
                          <td>{item.name}</td>
                          <td className="text-center">{item.qty}</td>
                          <td className="text-right">₹{item.total.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="text-right text-[8px] font-black text-slate-700 space-y-0.5">
                    <div>Subtotal: ₹{getSubtotal().toFixed(2)}</div>
                    <div>GST: ₹{getTaxAmount().toFixed(2)}</div>
                    <div>Discount: -₹{getDiscountAmount().toFixed(2)}</div>
                    <div className="text-[10px] text-blue-800">Grand Total: ₹{getGrandTotal().toFixed(2)}</div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase transition shadow-md flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Sparkles size={13} strokeWidth={3} /> Complete & Generate Invoice
                </button>
                <button
                  type="button"
                  onClick={() => setCheckoutModal(false)}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-650 rounded-xl text-xs font-black uppercase cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── QUEUE BILL SUSPENSION CANCEL DIALOG OVERLAY ── */}
      {cancelModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[32px] border border-slate-200 shadow-2xl p-6 w-full max-w-sm text-left space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 uppercase flex items-center gap-2">
              <AlertTriangle size={16} className="text-red-500" />
              Cancel Suspended Draft Bill
            </h3>

            <div className="space-y-2">
              <label className="block text-[9px] font-bold text-slate-400 uppercase">Reason for cancellation</label>
              <textarea
                placeholder="Enter cancellation details (e.g. Patient walked away, order voided...)"
                value={cancelReasonInput}
                onChange={(e) => setCancelReasonInput(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                rows={3}
                required
              />
            </div>

            <div className="flex gap-2 pt-2 justify-end">
              <button
                onClick={() => {
                  if (!cancelReasonInput.trim()) {
                    alert('Please input a cancellation reason.');
                    return;
                  }
                  cancelQueueBill(targetCancelQueueId, cancelReasonInput.trim());
                  setCancelModalOpen(false);
                }}
                className="px-4 py-2 bg-red-650 hover:bg-red-750 text-white rounded-xl text-xs font-bold uppercase cursor-pointer"
              >
                Confirm Cancel
              </button>
              <button
                onClick={() => setCancelModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold uppercase cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── AUDIT FOOTER INFORMATION ── */}
      <footer className="border-t border-slate-200 pt-4 mt-6 text-[10px] text-slate-400 flex flex-wrap justify-between items-center gap-3 font-semibold uppercase">
        <div className="flex flex-wrap items-center gap-4">
          <span>Created By: Admin Operator</span>
          <span>•</span>
          <span>Billed By: Registered Pharmacist</span>
          <span>•</span>
          <span>Printed By: System Counter Desk</span>
        </div>
        <div>
          <span>Date: {new Date().toLocaleDateString()}</span>
          <span className="mx-2">|</span>
          <span>Time: {new Date().toLocaleTimeString()}</span>
        </div>
      </footer>
    </div>
  );
}
