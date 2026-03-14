'use client';

import { useState, useMemo } from 'react';
import { Plus, Search, Edit2, Trash2, X, Check, Calendar, FileText, Mail, Phone, User, Package, TrendingUp, History, Filter } from 'lucide-react';
import { subDays, isAfter, parseISO } from 'date-fns';
import { Order, OrderStatus, PaymentStatus } from '../types';

interface CustomerManagementProps {
  activeProjectId: string;
}

const INITIAL_ORDERS: Order[] = [
  {
    id: '1',
    customerName: 'Alice Smith',
    customerEmail: 'alice@example.com',
    customerPhone: '123-456-7890',
    customerNote: 'Leave at front door',
    orderStatus: 'PENDING',
    paymentStatus: 'UNPAID',
    deliveryDate: '2026-03-20',
    createdAt: new Date().toISOString(),
    productPrice: 150.00,
    deliveryCharge: 15.00,
    projectId: '1'
  },
  {
    id: '2',
    customerName: 'Bob Jones',
    customerEmail: 'bob@example.com',
    customerPhone: '987-654-3210',
    customerNote: 'Call before delivery',
    orderStatus: 'SHIPPED',
    paymentStatus: 'PAID',
    deliveryDate: '2026-03-15',
    createdAt: subDays(new Date(), 3).toISOString(),
    productPrice: 85.50,
    deliveryCharge: 0,
    projectId: '1'
  },
  {
    id: '3',
    customerName: 'Charlie Brown',
    customerEmail: 'charlie@example.com',
    customerPhone: '555-0199',
    orderStatus: 'DELIVERED',
    paymentStatus: 'PAID',
    deliveryDate: '2026-03-01',
    createdAt: subDays(new Date(), 15).toISOString(),
    productPrice: 240.00,
    deliveryCharge: 20.00,
    projectId: '1'
  }
];

export default function CustomerManagement({ activeProjectId }: CustomerManagementProps) {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [isAddingOrder, setIsAddingOrder] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [timeRange, setTimeRange] = useState<'all' | '1d' | '7d' | '30d'>('all');

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [orderStatus, setOrderStatus] = useState<OrderStatus>('PENDING');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('UNPAID');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [productPrice, setProductPrice] = useState<number | ''>('');
  const [deliveryCharge, setDeliveryCharge] = useState<number | ''>('');

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchesProject = o.projectId === activeProjectId;
      const matchesSearch = o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           o.customerEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           o.customerPhone?.includes(searchQuery);
      
      if (!matchesProject || !matchesSearch) return false;

      if (timeRange === 'all') return true;
      
      const days = timeRange === '1d' ? 1 : timeRange === '7d' ? 7 : 30;
      const cutoff = subDays(new Date(), days);
      return isAfter(parseISO(o.createdAt), cutoff);
    });
  }, [orders, activeProjectId, searchQuery, timeRange]);

  const activeOrders = filteredOrders;

  const resetForm = () => {
    setCustomerName('');
    setCustomerEmail('');
    setCustomerPhone('');
    setCustomerNote('');
    setOrderStatus('PENDING');
    setPaymentStatus('UNPAID');
    setDeliveryDate('');
    setProductPrice('');
    setDeliveryCharge('');
    setIsAddingOrder(false);
    setEditingOrderId(null);
  };

  const handleSaveOrder = () => {
    if (!customerName.trim()) return;

    if (editingOrderId) {
      setOrders(orders.map(o => o.id === editingOrderId ? {
        ...o,
        customerName,
        customerEmail,
        customerPhone,
        customerNote,
        orderStatus,
        paymentStatus,
        deliveryDate,
        productPrice: productPrice === '' ? undefined : Number(productPrice),
        deliveryCharge: deliveryCharge === '' ? undefined : Number(deliveryCharge)
      } : o));
    } else {
      const newOrder: Order = {
        id: crypto.randomUUID(),
        customerName,
        customerEmail,
        customerPhone,
        customerNote,
        orderStatus,
        paymentStatus,
        deliveryDate,
        createdAt: new Date().toISOString(),
        productPrice: productPrice === '' ? undefined : Number(productPrice),
        deliveryCharge: deliveryCharge === '' ? undefined : Number(deliveryCharge),
        projectId: activeProjectId
      };
      setOrders([...orders, newOrder]);
    }
    resetForm();
  };

  const startEdit = (order: Order) => {
    setCustomerName(order.customerName);
    setCustomerEmail(order.customerEmail || '');
    setCustomerPhone(order.customerPhone || '');
    setCustomerNote(order.customerNote || '');
    setOrderStatus(order.orderStatus);
    setPaymentStatus(order.paymentStatus);
    setDeliveryDate(order.deliveryDate || '');
    setProductPrice(order.productPrice ?? '');
    setDeliveryCharge(order.deliveryCharge ?? '');
    setEditingOrderId(order.id);
    setIsAddingOrder(true);
  };

  const deleteOrder = (id: string) => {
    setOrders(orders.filter(o => o.id !== id));
  };

  const getStatusAccent = (status: OrderStatus) => {
    switch (status) {
      case 'PENDING': return 'bg-amber-500';
      case 'PROCESSING': return 'bg-blue-500';
      case 'SHIPPED': return 'bg-indigo-500';
      case 'DELIVERED': return 'bg-emerald-500';
      case 'CANCELLED': return 'bg-red-500';
      default: return 'bg-zinc-500';
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'PENDING': return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'PROCESSING': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'SHIPPED': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case 'DELIVERED': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'CANCELLED': return 'bg-red-50 text-red-700 border-red-100';
      default: return 'bg-zinc-50 text-zinc-700 border-zinc-100';
    }
  };

  const getPaymentColor = (status: PaymentStatus) => {
    switch (status) {
      case 'UNPAID': return 'bg-rose-50 text-rose-700 border-rose-100';
      case 'PAID': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'REFUNDED': return 'bg-zinc-50 text-zinc-700 border-zinc-100';
      default: return 'bg-zinc-50 text-zinc-700 border-zinc-100';
    }
  };

  return (
    <div className="flex-1 bg-zinc-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="font-mono">
            <div className="text-2xl font-semibold text-zinc-900 flex items-center gap-2">
              <User className="w-6 h-6 text-red-600" />
              Customer Management
            </div>
            <p className="text-zinc-500 mt-1">Track orders, payments, and customer relationships.</p>
          </div>
          <button
            onClick={() => { resetForm(); setIsAddingOrder(true); }}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-red-200 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            New Order
          </button>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-zinc-50 flex items-center justify-center text-zinc-400">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest block">Total Orders</span>
              <span className="text-xl font-bold text-zinc-900">{activeOrders.length}</span>
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-500">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest block">Total Revenue</span>
                <span className="text-[8px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded uppercase tracking-tighter border border-emerald-100">Paid Only</span>
              </div>
              <span className="text-xl font-bold text-zinc-900">
                <span className="text-xs font-medium mr-1">BDT</span>
                {activeOrders
                  .filter(o => o.paymentStatus === 'PAID')
                  .reduce((acc, o) => acc + (o.productPrice || 0) + (o.deliveryCharge || 0), 0)
                  .toLocaleString()}
              </span>
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500">
              <History className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest block">Pending Orders</span>
              <span className="text-xl font-bold text-zinc-900">
                {activeOrders.filter(o => o.orderStatus === 'PENDING').length}
              </span>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-zinc-200 rounded-xl shadow-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-200 transition-all"
            />
          </div>
          <div className="flex bg-white p-1 rounded-xl border border-zinc-200 shadow-sm shrink-0">
            {(['all', '1d', '7d', '30d'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  timeRange === range 
                    ? 'bg-red-600 text-white shadow-md' 
                    : 'text-zinc-500 hover:bg-zinc-50'
                }`}
              >
                {range === 'all' ? 'All Time' : range === '1d' ? 'Last 24h' : range === '7d' ? '7 Days' : '30 Days'}
              </button>
            ))}
          </div>
        </div>

        {/* Order Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeOrders.length === 0 ? (
            <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-zinc-300">
              <Search className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
              <p className="text-zinc-500">No orders found matching your search.</p>
            </div>
          ) : (
            activeOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl border border-zinc-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all group overflow-hidden flex flex-col relative">
                {/* Status Accent Bar */}
                <div className={`h-1.5 w-full ${getStatusAccent(order.orderStatus)}`} />
                
                <div className="p-5 flex-1">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex gap-3 items-start flex-1 min-w-0">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${getStatusColor(order.orderStatus)} border-0`}>
                        <User className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-zinc-900 text-lg truncate leading-tight" title={order.customerName}>
                          {order.customerName}
                        </h3>
                        <div className="flex flex-col gap-0.5 mt-1">
                          <div className="flex items-center gap-1.5 text-zinc-500 text-[11px]">
                            <Mail className="w-3 h-3" />
                            <span className="truncate">{order.customerEmail || 'No email'}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-zinc-500 text-[11px]">
                            <Phone className="w-3 h-3" />
                            <span className="font-medium">{order.customerPhone || 'No phone'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5 items-end shrink-0">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${getStatusColor(order.orderStatus)}`}>
                        {order.orderStatus}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${getPaymentColor(order.paymentStatus)}`}>
                        {order.paymentStatus}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 py-4 border-y border-zinc-50">
                    <div>
                      <span className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest block mb-1">Total Amount</span>
                      <div className="text-xl font-bold text-zinc-900 flex items-baseline gap-1">
                        <span className="text-[10px] font-medium text-zinc-400">BDT</span>
                        {((order.productPrice || 0) + (order.deliveryCharge || 0)).toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <span className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest block mb-1">Delivery Date</span>
                      <div className="text-sm font-medium text-zinc-700 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                        {order.deliveryDate || 'Not set'}
                      </div>
                    </div>
                  </div>

                  {order.customerNote && (
                    <div className="mt-4 p-3 bg-zinc-50 rounded-xl border border-zinc-100 relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-zinc-200" />
                      <div className="flex items-start gap-2">
                        <FileText className="w-3.5 h-3.5 text-zinc-400 mt-0.5" />
                        <p className="text-[11px] text-zinc-600 leading-relaxed italic">
                          &quot;{order.customerNote}&quot;
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="px-5 py-3 bg-zinc-50/50 border-t border-zinc-100 flex justify-between items-center">
                  <div className="text-[9px] font-medium text-zinc-400 uppercase tracking-tighter">
                    P: {order.productPrice?.toLocaleString()} + D: {order.deliveryCharge?.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => startEdit(order)}
                      className="p-2 text-zinc-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all shadow-sm border border-transparent hover:border-zinc-200"
                      title="Edit Order"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteOrder(order.id)}
                      className="p-2 text-zinc-400 hover:text-rose-600 hover:bg-white rounded-lg transition-all shadow-sm border border-transparent hover:border-zinc-200"
                      title="Delete Order"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isAddingOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
              <div className="text-lg font-semibold text-zinc-900">
                {editingOrderId ? 'Edit Order' : 'New Order'}
              </div>
              <button onClick={resetForm} className="text-zinc-400 hover:text-zinc-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Customer Name *</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  placeholder="John Doe"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                    placeholder="+1 234 567 8900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Order Status</label>
                  <select
                    value={orderStatus}
                    onChange={(e) => setOrderStatus(e.target.value as OrderStatus)}
                    className="w-full px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 bg-white"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="PROCESSING">Processing</option>
                    <option value="SHIPPED">Shipped</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Payment Status</label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                    className="w-full px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 bg-white"
                  >
                    <option value="UNPAID">Unpaid</option>
                    <option value="PAID">Paid</option>
                    <option value="REFUNDED">Refunded</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Product Price</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500 font-medium">BDT</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={productPrice}
                      onChange={(e) => setProductPrice(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full pl-12 pr-3 py-2 border border-zinc-200 rounded-lg outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Delivery Charge</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500 font-medium">BDT</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={deliveryCharge}
                      onChange={(e) => setDeliveryCharge(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full pl-12 pr-3 py-2 border border-zinc-200 rounded-lg outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Delivery Date</label>
                <input
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Customer Note</label>
                <textarea
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 resize-none"
                  rows={3}
                  placeholder="Any special instructions or notes..."
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-zinc-100 flex justify-end gap-3 bg-zinc-50">
              <button
                onClick={resetForm}
                className="px-4 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveOrder}
                disabled={!customerName.trim()}
                className="px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                Save Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
