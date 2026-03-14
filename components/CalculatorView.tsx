'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Calculator, 
  DollarSign, 
  TrendingUp, 
  Percent, 
  Package, 
  Truck, 
  Megaphone, 
  PlusCircle, 
  HelpCircle, 
  RotateCcw, 
  Layers, 
  Save, 
  History, 
  Trash2, 
  FileText, 
  Box, 
  Calendar,
  Image as ImageIcon,
  Upload,
  X,
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Image from 'next/image';

interface SavedCalculation {
  id: string;
  name: string;
  image?: string;
  productCost: number;
  deliveryCost: number;
  returnCost: number;
  adCost: number;
  packagingCost: number;
  othersCost: number;
  sellingPrice: number;
  quantity: number;
  stock: number;
  notes: string;
  date: string;
  totalProfit: number;
}

interface CalculatorViewProps {
  activeProjectId?: string;
}

export default function CalculatorView({ activeProjectId }: CalculatorViewProps) {
  const idCounter = useRef(0);
  // Core Inputs
  const [productName, setProductName] = useState('');
  const [productImage, setProductImage] = useState('');
  const [productCost, setProductCost] = useState<number>(0);
  const [deliveryCost, setDeliveryCost] = useState<number>(0);
  const [returnCost, setReturnCost] = useState<number>(0);
  const [adCost, setAdCost] = useState<number>(0);
  const [packagingCost, setPackagingCost] = useState<number>(0);
  const [othersCost, setOthersCost] = useState<number>(0);
  const [sellingPrice, setSellingPrice] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [stock, setStock] = useState<number>(0);
  const [notes, setNotes] = useState('');
  const [showDetails, setShowDetails] = useState(false);

  // Saved Calculations
  const [savedCalcs, setSavedCalcs] = useState<SavedCalculation[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('kanban_calcs');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error('Failed to load calculations', e);
        }
      }
    }
    return [];
  });
  const [showHistory, setShowHistory] = useState(false);

  // Save to localStorage when savedCalcs changes
  useEffect(() => {
    localStorage.setItem('kanban_calcs', JSON.stringify(savedCalcs));
  }, [savedCalcs]);

  const unitCost = useMemo(() => {
    return productCost + deliveryCost + returnCost + adCost + packagingCost + othersCost;
  }, [productCost, deliveryCost, returnCost, adCost, packagingCost, othersCost]);

  const totalCost = useMemo(() => unitCost * quantity, [unitCost, quantity]);
  const totalRevenue = useMemo(() => sellingPrice * quantity, [sellingPrice, quantity]);
  const unitProfit = useMemo(() => sellingPrice - unitCost, [sellingPrice, unitCost]);
  const totalProfit = useMemo(() => totalRevenue - totalCost, [totalRevenue, totalCost]);

  const profitPercentage = useMemo(() => {
    if (sellingPrice === 0) return 0;
    return (unitProfit / sellingPrice) * 100;
  }, [unitProfit, sellingPrice]);

  const isProfitable = unitProfit > 0;

  // Projections
  const dailyProfit = totalProfit; // Assuming current quantity is daily target
  const weeklyProfit = dailyProfit * 7;
  const monthlyProfit = dailyProfit * 30;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('Image size should be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProductImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!productName.trim()) {
      alert('Please enter a product name');
      return;
    }
    const newCalc: SavedCalculation = {
      id: `calc-${idCounter.current++}`,
      name: productName,
      image: productImage,
      productCost,
      deliveryCost,
      returnCost,
      adCost,
      packagingCost,
      othersCost,
      sellingPrice,
      quantity,
      stock,
      notes,
      date: new Date().toLocaleDateString(),
      totalProfit
    };
    setSavedCalcs([newCalc, ...savedCalcs]);
    resetForm();
  };

  const resetForm = () => {
    setProductName('');
    setProductImage('');
    setProductCost(0);
    setDeliveryCost(0);
    setReturnCost(0);
    setAdCost(0);
    setPackagingCost(0);
    setOthersCost(0);
    setSellingPrice(0);
    setQuantity(1);
    setStock(0);
    setNotes('');
  };

  const deleteCalc = (id: string) => {
    setSavedCalcs(savedCalcs.filter(c => c.id !== id));
  };

  const loadCalc = (calc: SavedCalculation) => {
    setProductName(calc.name);
    setProductImage(calc.image || '');
    setProductCost(calc.productCost);
    setDeliveryCost(calc.deliveryCost);
    setReturnCost(calc.returnCost);
    setAdCost(calc.adCost);
    setPackagingCost(calc.packagingCost);
    setOthersCost(calc.othersCost);
    setSellingPrice(calc.sellingPrice);
    setQuantity(calc.quantity);
    setStock(calc.stock);
    setNotes(calc.notes);
    setShowHistory(false);
  };

  return (
    <div className="flex-1 bg-zinc-50 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div className="font-sans">
            <div className="text-2xl font-semibold text-zinc-900 flex items-center gap-3">
              <div className="p-2 bg-indigo-600 rounded-xl shadow-md shadow-indigo-100">
                <Calculator className="w-6 h-6 text-white" />
              </div>
              লাভ ক্যালকুলেটর
            </div>
            <p className="text-zinc-500 mt-1 font-normal">আপনার ব্যবসার লাভ-ক্ষতি সহজে হিসাব করুন।</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-zinc-200 rounded-xl text-zinc-600 hover:bg-zinc-50 transition-all shadow-sm font-semibold text-sm"
            >
              <History className="w-4 h-4" />
              {showHistory ? 'ক্যালকুলেটরে ফিরুন' : 'আগের হিসাব দেখুন'}
            </button>
          </div>
        </header>

        {!showHistory && (
          <div className="mb-8 grid grid-cols-3 gap-2">
            <StepIndicator step={1} label="পণ্যের তথ্য" active={true} />
            <StepIndicator step={2} label="খরচের হিসাব" active={productName.length > 0} />
            <StepIndicator step={3} label="বিক্রয় মূল্য" active={unitCost > 0} />
          </div>
        )}

        <AnimatePresence mode="wait">
          {showHistory ? (
            <motion.div 
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {savedCalcs.length === 0 ? (
                <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-zinc-300">
                  <History className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                  <p className="text-zinc-500">No saved calculations yet.</p>
                </div>
              ) : (
                savedCalcs.map((calc) => (
                  <div key={calc.id} className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden group">
                    {calc.image && (
                      <div className="h-40 w-full relative overflow-hidden bg-zinc-100">
                        <Image 
                          src={calc.image} 
                          alt={calc.name} 
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-zinc-900 truncate flex-1">{calc.name}</h4>
                        <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">{calc.date}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <span className="text-[10px] text-zinc-400 uppercase font-semibold block">Total Profit</span>
                          <span className={`text-sm font-semibold ${calc.totalProfit > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            BDT {calc.totalProfit.toLocaleString()}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 uppercase font-semibold block">Stock</span>
                          <span className="text-sm font-semibold text-zinc-700">{calc.stock} units</span>
                        </div>
                      </div>
                      <div className="flex gap-2 pt-4 border-t border-zinc-100">
                        <button 
                          onClick={() => loadCalc(calc)}
                          className="flex-1 py-2 bg-zinc-900 text-white rounded-lg text-xs font-semibold hover:bg-zinc-800 transition-colors"
                        >
                          Load
                        </button>
                        <button 
                          onClick={() => deleteCalc(calc.id)}
                          className="p-2 text-zinc-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="calculator"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Inputs Section */}
              <div className="lg:col-span-8 space-y-6">
                {/* Step 1: Product Info */}
                <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500" />
                  <h3 className="text-lg font-semibold text-zinc-900 mb-6 flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white text-sm flex items-center justify-center font-semibold shadow-md shadow-indigo-100">১</span>
                    পণ্যের তথ্য দিন
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-5">
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">পণ্যের নাম</label>
                        <input
                          type="text"
                          value={productName}
                          onChange={(e) => setProductName(e.target.value)}
                          className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium"
                          placeholder="যেমন: স্মার্ট ওয়াচ"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">পণ্যের ছবি</label>
                        <div className="flex gap-5 items-center">
                          {productImage ? (
                            <div className="relative w-28 h-28 rounded-2xl overflow-hidden border-2 border-zinc-100 shrink-0 shadow-sm">
                              <Image 
                                src={productImage} 
                                alt="Preview" 
                                fill 
                                className="object-cover"
                                referrerPolicy="no-referrer"
                              />
                              <button 
                                onClick={() => setProductImage('')}
                                className="absolute top-1.5 right-1.5 p-1.5 bg-white/90 hover:bg-white text-rose-500 rounded-full shadow-md transition-colors"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <label className="w-28 h-28 rounded-2xl border-2 border-dashed border-zinc-200 hover:border-indigo-400 hover:bg-indigo-50 transition-all cursor-pointer flex flex-col items-center justify-center gap-2 shrink-0 group">
                              <div className="p-2 bg-zinc-50 group-hover:bg-indigo-100 rounded-xl transition-colors">
                                <Upload className="w-6 h-6 text-zinc-400 group-hover:text-indigo-600" />
                              </div>
                              <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest">ছবি দিন</span>
                              <input 
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={handleImageUpload}
                              />
                            </label>
                          )}
                          <div className="flex-1 text-[11px] text-zinc-400 leading-relaxed font-medium">
                            <p>পণ্যের একটি ছবি দিন যাতে পরে চিনতে সুবিধা হয়।</p>
                            <div className="flex items-center gap-1 mt-2 text-indigo-500">
                              <Info className="w-3 h-3" />
                              <span>সাইজ: ২ মেগাবাইটের কম</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-5">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">পরিমাণ</label>
                          <div className="relative">
                            <Layers className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                            <input
                              type="number"
                              value={quantity || ''}
                              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                              className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-semibold"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">স্টক</label>
                          <div className="relative">
                            <Package className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                            <input
                              type="number"
                              value={stock || ''}
                              onChange={(e) => setStock(Number(e.target.value))}
                              className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-semibold"
                            />
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">নোট (ঐচ্ছিক)</label>
                        <textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all h-[100px] resize-none font-normal"
                          placeholder="পণ্যের বিশেষ কোনো তথ্য থাকলে এখানে লিখুন..."
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 2: Costs */}
                <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500" />
                  <h3 className="text-lg font-semibold text-zinc-900 mb-2 flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-amber-500 text-white text-sm flex items-center justify-center font-semibold shadow-md shadow-amber-100">২</span>
                    আপনার খরচগুলো লিখুন
                  </h3>
                  <p className="text-sm text-zinc-500 mb-8 font-normal">প্রতিটি পণ্যের পিছনে আপনার কত খরচ হচ্ছে তা এখানে দিন।</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <CostInput label="কেনা দাম" value={productCost} onChange={setProductCost} icon={<Package className="w-4 h-4" />} />
                    <CostInput label="ডেলিভারি খরচ" value={deliveryCost} onChange={setDeliveryCost} icon={<Truck className="w-4 h-4" />} />
                    <CostInput label="রিটার্ন খরচ" value={returnCost} onChange={setReturnCost} icon={<RotateCcw className="w-4 h-4" />} />
                    <CostInput label="বিজ্ঞাপন খরচ" value={adCost} onChange={setAdCost} icon={<Megaphone className="w-4 h-4" />} />
                    <CostInput label="প্যাকেজিং" value={packagingCost} onChange={setPackagingCost} icon={<PlusCircle className="w-4 h-4" />} />
                    <CostInput label="অন্যান্য" value={othersCost} onChange={setOthersCost} icon={<HelpCircle className="w-4 h-4" />} />
                  </div>
                </div>

                {/* Step 3: Selling Price */}
                <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500" />
                  <h3 className="text-lg font-semibold text-zinc-900 mb-6 flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-emerald-500 text-white text-sm flex items-center justify-center font-semibold shadow-md shadow-emerald-100">৩</span>
                    বিক্রয় মূল্য ঠিক করুন
                  </h3>
                  <div className="max-w-md">
                    <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">আপনি কত টাকায় বিক্রি করবেন?</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-400">
                        <span className="text-sm font-semibold">BDT</span>
                      </div>
                      <input
                        type="number"
                        value={sellingPrice || ''}
                        onChange={(e) => setSellingPrice(Number(e.target.value))}
                        className="block w-full pl-14 pr-4 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-zinc-900 focus:ring-2 focus:ring-emerald-500 outline-none font-semibold text-2xl"
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Results & Projections */}
              <div className="lg:col-span-4 space-y-6">
                <div className="sticky top-6 space-y-6">
                  {/* Quick Verdict Banner */}
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-2xl border-2 flex items-center gap-3 ${
                      isProfitable 
                        ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
                        : unitProfit < 0 
                          ? 'bg-rose-50 border-rose-100 text-rose-700'
                          : 'bg-zinc-50 border-zinc-100 text-zinc-700'
                    }`}
                  >
                    <div className={`p-2 rounded-xl ${isProfitable ? 'bg-emerald-500' : unitProfit < 0 ? 'bg-rose-500' : 'bg-zinc-500'} text-white`}>
                      {isProfitable ? <TrendingUp className="w-4 h-4" /> : unitProfit < 0 ? <TrendingUp className="w-4 h-4 rotate-180" /> : <Info className="w-4 h-4" />}
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-tight">
                      {isProfitable 
                        ? 'আপনার ব্যবসায় লাভ হচ্ছে!' 
                        : unitProfit < 0 
                          ? 'সতর্ক হোন! লস হচ্ছে।' 
                          : 'লাভ-লস সমান সমান।'}
                    </p>
                  </motion.div>

                  {/* Main Profit Card */}
                  <motion.div 
                    layout
                    className={`p-8 rounded-[32px] border shadow-xl relative overflow-hidden ${
                      isProfitable 
                        ? 'bg-emerald-600 border-emerald-500 text-white' 
                        : unitProfit < 0 
                          ? 'bg-rose-600 border-rose-500 text-white'
                          : 'bg-zinc-900 border-zinc-800 text-white'
                    }`}
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      <TrendingUp className="w-24 h-24" />
                    </div>

                    <div className="relative z-10">
                      <div className="flex flex-col gap-1 mb-8">
                        <span className="text-[11px] font-semibold opacity-80 uppercase tracking-[0.2em]">মোট নিট লাভ</span>
                        <div className="text-4xl font-semibold flex items-baseline gap-2">
                          <span className="text-xl font-medium">BDT</span>
                          {totalProfit.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6 mb-8">
                        <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10">
                          <span className="text-[10px] font-semibold opacity-70 uppercase tracking-widest block mb-1">লাভের হার</span>
                          <div className="text-xl font-semibold flex items-center gap-1">
                            {profitPercentage.toFixed(1)}
                            <Percent className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10">
                          <span className="text-[10px] font-semibold opacity-70 uppercase tracking-widest block mb-1">প্রতি পিসে লাভ</span>
                          <div className="text-xl font-semibold">
                            {unitProfit.toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <div className="mb-8">
                        <ProfitBar cost={totalCost} revenue={totalRevenue} profit={totalProfit} />
                      </div>

                      <div className="p-5 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-sm">
                        <p className="text-sm font-semibold leading-relaxed">
                          {isProfitable 
                            ? `অভিনন্দন! প্রতিটি পণ্য বিক্রি করলে আপনার ${unitProfit.toLocaleString()} টাকা লাভ হবে।`
                            : unitProfit < 0 
                              ? `সতর্কতা! আপনার প্রতিটি পণ্যে ${Math.abs(unitProfit).toLocaleString()} টাকা লস হচ্ছে।`
                              : `আপনার কোনো লাভ বা লস হচ্ছে না।`}
                        </p>
                      </div>

                      <button 
                        onClick={handleSave}
                        className="w-full mt-6 py-4 bg-white text-zinc-900 hover:bg-zinc-100 rounded-2xl text-sm font-semibold transition-all flex items-center justify-center gap-3 shadow-lg active:scale-95"
                      >
                        <Save className="w-5 h-5" />
                        হিসাবটি সেভ করুন
                      </button>
                    </div>
                  </motion.div>

                  {/* Projections */}
                  <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
                    <h4 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-indigo-500" />
                      ভবিষ্যৎ লাভ (Projections)
                    </h4>
                    
                    <div className="space-y-4">
                      <ProjectionRow label="দৈনিক (Daily)" amount={dailyProfit} color="text-zinc-600" />
                      <ProjectionRow label="সাপ্তাহিক (Weekly)" amount={weeklyProfit} color="text-zinc-600" />
                      <ProjectionRow label="মাসিক (Monthly)" amount={monthlyProfit} color="text-indigo-600" isHighlight />
                    </div>

                    <div className="pt-4 border-t border-zinc-100">
                      <div className="flex justify-between items-center text-xs mb-2">
                        <span className="text-zinc-400 font-semibold uppercase tracking-tighter">মোট বিক্রি (Total Revenue)</span>
                        <span className="font-semibold text-zinc-900">BDT {totalRevenue.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-400 font-semibold uppercase tracking-tighter">মোট খরচ (Total Expenses)</span>
                        <span className="font-semibold text-rose-500">- BDT {totalCost.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Calculation Breakdown */}
                  <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
                    <button 
                      onClick={() => setShowDetails(!showDetails)}
                      className="w-full p-5 flex items-center justify-between hover:bg-zinc-50 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Info className="w-4 h-4 text-indigo-500" />
                        <h4 className="text-sm font-semibold text-zinc-900">হিসাবের বিস্তারিত (Breakdown)</h4>
                      </div>
                      {showDetails ? <ChevronUp className="w-4 h-4 text-zinc-400" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
                    </button>
                    
                    <AnimatePresence>
                      {showDetails && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="px-5 pb-5 space-y-4 overflow-hidden"
                        >
                          <div className="space-y-3 text-[11px]">
                            <div className="flex justify-between items-center border-b border-zinc-50 pb-2">
                              <span className="text-zinc-500">প্রতি পিসে খরচ (Unit Cost)</span>
                              <span className="font-mono text-zinc-700">
                                {productCost} + {deliveryCost} + {returnCost} + {adCost} + {packagingCost} + {othersCost} = <span className="font-semibold">{unitCost}</span>
                              </span>
                            </div>
                            <div className="flex justify-between items-center border-b border-zinc-50 pb-2">
                              <span className="text-zinc-500">মোট খরচ (Total Cost)</span>
                              <span className="font-mono text-zinc-700">
                                {unitCost} × {quantity} = <span className="font-semibold">{totalCost}</span>
                              </span>
                            </div>
                            <div className="flex justify-between items-center border-b border-zinc-50 pb-2">
                              <span className="text-zinc-500">মোট বিক্রি (Total Revenue)</span>
                              <span className="font-mono text-zinc-700">
                                {sellingPrice} × {quantity} = <span className="font-semibold">{totalRevenue}</span>
                              </span>
                            </div>
                            <div className="flex justify-between items-center pt-1">
                              <span className="text-zinc-500 font-semibold">নিট লাভ (Net Profit)</span>
                              <span className="font-mono font-semibold text-indigo-600">
                                {totalRevenue} - {totalCost} = <span className="text-sm">{totalProfit}</span>
                              </span>
                            </div>
                          </div>
                          
                          <div className="p-3 bg-zinc-50 rounded-xl">
                            <p className="text-[10px] text-zinc-400 leading-relaxed italic">
                              * সূত্র: লাভ = (বিক্রয় মূল্য × পরিমাণ) - (মোট খরচ × পরিমাণ)
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Inventory Value & Stock Status */}
                  <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
                        <Package className="w-4 h-4 text-indigo-500" />
                        স্টক এনালাইসিস
                      </h4>
                      <div className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-semibold uppercase tracking-wider border border-indigo-100">
                        {stock} পিস স্টকে আছে
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      <div className="p-5 bg-zinc-50 rounded-3xl border border-zinc-100 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
                          <Box className="w-12 h-12" />
                        </div>
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest">আপনার স্টকের দাম (ক্রয়মূল্য)</span>
                          <div className="group/tip relative">
                            <HelpCircle className="w-4 h-4 text-zinc-300 cursor-help" />
                            <div className="absolute bottom-full right-0 mb-3 w-64 p-4 bg-zinc-900 text-white text-[11px] rounded-2xl opacity-0 group-hover/tip:opacity-100 pointer-events-none transition-all shadow-2xl z-50 leading-relaxed translate-y-2 group-hover/tip:translate-y-0">
                              <p className="font-semibold mb-2 text-indigo-400">স্টকের দাম কি?</p>
                              আপনার স্টকে বর্তমানে যতগুলো পণ্য আছে, সেগুলো কিনতে আপনার মোট কত টাকা খরচ হয়েছে।
                            </div>
                          </div>
                        </div>
                        <div className="text-2xl font-semibold text-zinc-900">
                          <span className="text-sm font-medium mr-1 text-zinc-400">BDT</span>
                          {(stock * unitCost).toLocaleString()}
                        </div>
                        <p className="text-[10px] text-zinc-400 mt-3 font-normal flex items-center gap-1">
                          <Info className="w-3 h-3" />
                          হিসাব: স্টক সংখ্যা × প্রতি ইউনিটের খরচ
                        </p>
                      </div>

                      <div className="p-5 bg-indigo-50/50 rounded-3xl border border-indigo-100/50 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
                          <TrendingUp className="w-12 h-12 text-indigo-600" />
                        </div>
                        <span className="text-[11px] font-semibold text-indigo-400 uppercase tracking-widest block mb-2">সব বিক্রি হলে পাবেন (Potential Revenue)</span>
                        <div className="text-xl font-semibold text-indigo-900">
                          <span className="text-sm font-medium mr-1 opacity-50">BDT</span>
                          {(stock * sellingPrice).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function StepIndicator({ step, label, active }: { step: number; label: string; active: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-2 flex-1 relative`}>
      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-semibold transition-all duration-500 shadow-md ${
        active ? 'bg-indigo-600 text-white scale-110' : 'bg-white text-zinc-300 border border-zinc-200'
      }`}>
        {step}
      </div>
      <span className={`text-[10px] font-semibold uppercase tracking-widest transition-colors duration-500 ${
        active ? 'text-indigo-600' : 'text-zinc-300'
      }`}>
        {label}
      </span>
      {step < 3 && (
        <div className={`absolute top-5 left-[calc(50%+24px)] w-[calc(100%-48px)] h-0.5 transition-colors duration-500 ${
          active ? 'bg-indigo-600' : 'bg-zinc-200'
        }`} />
      )}
    </div>
  );
}

function ProfitBar({ cost, revenue, profit }: { cost: number; revenue: number; profit: number }) {
  if (revenue <= 0) return null;
  
  const costWidth = Math.min(100, (cost / revenue) * 100);
  const profitWidth = Math.max(0, (profit / revenue) * 100);
  
  return (
    <div className="space-y-3">
      <div className="flex justify-between text-[10px] font-semibold uppercase tracking-[0.15em] text-white/60">
        <span>খরচ (Cost)</span>
        <span>লাভ (Profit)</span>
      </div>
      <div className="h-3 w-full bg-black/20 rounded-full overflow-hidden flex border border-white/5">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${costWidth}%` }}
          className="h-full bg-rose-400" 
        />
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${profitWidth}%` }}
          className="h-full bg-emerald-400" 
        />
      </div>
      <div className="flex justify-between text-[10px] font-semibold text-white/40">
        <span>{costWidth.toFixed(0)}%</span>
        <span>{profitWidth.toFixed(0)}%</span>
      </div>
    </div>
  );
}

function ProjectionRow({ label, amount, color, isHighlight }: { label: string, amount: number, color: string, isHighlight?: boolean }) {
  return (
    <div className={`flex justify-between items-center ${isHighlight ? 'bg-zinc-50 p-4 rounded-2xl border border-zinc-100' : 'px-2'}`}>
      <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest">{label}</span>
      <span className={`font-semibold ${amount > 0 ? color : 'text-rose-500'} ${isHighlight ? 'text-lg' : 'text-sm'}`}>
        BDT {amount.toLocaleString()}
      </span>
    </div>
  );
}

function CostInput({ label, value, onChange, icon }: { label: string, value: number, onChange: (val: number) => void, icon: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-2.5 flex items-center gap-2">
        <div className="p-1.5 bg-zinc-50 rounded-lg text-zinc-400">
          {icon}
        </div>
        {label}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-400">
          <span className="text-[10px] font-semibold">BDT</span>
        </div>
        <input
          type="number"
          value={value || ''}
          onChange={(e) => onChange(Number(e.target.value))}
          className="block w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm text-zinc-900 focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-semibold"
          placeholder="0"
        />
      </div>
    </div>
  );
}
