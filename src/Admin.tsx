import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  RotateCcw, 
  Search, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Package, 
  IndianRupee,
  Calendar,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Lock,
  User,
  Info,
  Download,
  Sparkles,
  Heart,
  Mail,
  Check,
  Copy,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';

const formatAmount = (val: number) => {
  if (val === undefined || val === null || isNaN(val)) return '0';
  return val % 1 === 0 
    ? val.toLocaleString() 
    : val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

interface Stats {
  totalOrders: number;
  totalCollected: number;
  totalRefunded: number;
  pendingOrders: number;
  failedOrders: number;
  completedOrders: number;
  netRevenue: number;
  allTimeTotalCompleted?: number;
  allTimeFreeCompleted?: number;
  allTimePaidCompleted?: number;
  problematicOrders: Array<{
    orderId: string;
    name: string;
    email: string;
    status: string;
    refundStatus?: string;
    refundAmount?: number | null;
    createdAt: string;
  }>;
}

interface OrderDetails {
  orderId: string;
  name: string;
  email: string;
  phone?: string;
  dob?: string;
  tob?: string;
  birthPlace?: string;
  lang?: string;
  plan: string;
  status: string;
  amount: number;
  reportText?: string | null;
  geoData?: any;
  refundAmount?: number | null;
  refundStatus?: string;
  refundId?: string;
  createdAt: string;
}

const Admin: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [regenLoading, setRegenLoading] = useState(false);
  const [orderQuery, setOrderQuery] = useState('');
  const [foundOrder, setFoundOrder] = useState<OrderDetails | null>(null);
  const [msg, setMsg] = useState<{ text: string, type: 'success' | 'error' } | null>(null);
  const [loginError, setLoginError] = useState('');

  // Manual generation & dispatch states
  const [scratchLoading, setScratchLoading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [showEmailConfirm, setShowEmailConfirm] = useState(false);
  const [uploadedFileBase64, setUploadedFileBase64] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [customEmailMessage, setCustomEmailMessage] = useState<string>('');
  
  // Date range
  const today = new Date().toISOString().split('T')[0];
  // Start from several months back to catch existing data if any
  const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const [dateRange, setDateRange] = useState({ start: monthAgo, end: today });

  const fetchStats = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/stats?start=${dateRange.start}&end=${dateRange.end}`);
      const data = await res.json();
      if (res.ok) setStats(data);
    } catch (err) {
      console.error("Stats error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [dateRange, isAuthenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      if (res.ok) {
        setIsAuthenticated(true);
        sessionStorage.setItem('admin_auth', 'true');
      } else {
        setLoginError('Invalid Administrator Password');
      }
    } catch (err) {
      setLoginError('Connection failed');
    }
  };

  useEffect(() => {
    if (sessionStorage.getItem('admin_auth') === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const selectOrderById = async (id: string) => {
    if (!id) return;
    setSearching(true);
    setMsg(null);
    setFoundOrder(null);
    setOrderQuery(id);
    try {
      const res = await fetch(`/api/admin/order/${id.trim().toUpperCase()}`);
      const data = await res.json();
      if (res.ok) {
        setFoundOrder(data);
      } else {
        setMsg({ text: data.error || 'Order not found', type: 'error' });
      }
    } catch (err) {
      setMsg({ text: 'Search failed', type: 'error' });
    } finally {
      setSearching(false);
    }
  };

  const findOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    await selectOrderById(orderQuery);
  };

  const handleUpdateRefundDetails = async (fieldsToUpdate: Partial<OrderDetails>) => {
    if (!foundOrder) return;
    try {
      const res = await fetch('/api/admin/update-refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: foundOrder.orderId,
          ...fieldsToUpdate
        })
      });
      if (res.ok) {
        setFoundOrder(prev => prev ? { ...prev, ...fieldsToUpdate } : null);
        fetchStats();
      } else {
        const errData = await res.json().catch(() => ({}));
        setMsg({ text: errData.error || 'Failed to update order details', type: 'error' });
      }
    } catch (err) {
      setMsg({ text: 'Connection failed while updating details', type: 'error' });
    }
  };

  const handleRegenerate = async (targetOrderId?: string) => {
    const id = targetOrderId || foundOrder?.orderId;
    if (!id) return;
    
    setRegenLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/admin/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: id })
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ text: 'Regeneration Flow Restarted!', type: 'success' });
        if (!targetOrderId) {
          setFoundOrder(null);
          setOrderQuery('');
        }
        fetchStats(); // Refresh list
      } else {
        setMsg({ text: data.error || 'Failed to trigger', type: 'error' });
      }
    } catch (err) {
      setMsg({ text: 'Network error', type: 'error' });
    } finally {
      setRegenLoading(false);
    }
  };

  const downloadBlobFromBase64 = (base64: string, filename: string) => {
    try {
      const binaryString = window.atob(base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Failed to download file from base64:", e);
      setMsg({ text: 'Error compiling local PDF file download stream', type: 'error' });
    }
  };

  const handleRegenerateFromScratch = async () => {
    if (!foundOrder) return;
    setScratchLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/admin/regenerate-scratch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: foundOrder.orderId })
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ text: 'Report regenerated from scratch successfully! Stored in database & downloaded.', type: 'success' });
        // Retrieve fresh order metadata
        const freshRes = await fetch(`/api/admin/order/${foundOrder.orderId}`);
        if (freshRes.ok) {
          const freshData = await freshRes.json();
          setFoundOrder(freshData);
        }
        // Trigger download of the regenerated PDF
        if (data.pdfBase64) {
          downloadBlobFromBase64(data.pdfBase64, `Regenerated_${foundOrder.name}_Order_${foundOrder.orderId}.pdf`);
        }
        fetchStats();
      } else {
        setMsg({ text: data.error || 'Failed to regenerate report from scratch', type: 'error' });
      }
    } catch (err) {
      setMsg({ text: 'Network error occurred during manual scratch regeneration', type: 'error' });
    } finally {
      setScratchLoading(false);
    }
  };

  const handleGeneratePdfFromExisting = async () => {
    if (!foundOrder) return;
    setDownloadingPdf(true);
    setMsg(null);
    try {
      const res = await fetch('/api/admin/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: foundOrder.orderId })
      });
      const data = await res.json();
      if (res.ok && data.pdfBase64) {
        setMsg({ text: 'Existing stored report text compiled and downloaded successfully!', type: 'success' });
        downloadBlobFromBase64(data.pdfBase64, `Stored_${foundOrder.name}_Order_${foundOrder.orderId}.pdf`);
      } else {
        setMsg({ text: data.error || 'Failed to generate PDF from existing stored data', type: 'error' });
      }
    } catch (err) {
      setMsg({ text: 'Network representation error during existing PDF compilation', type: 'error' });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64String = result.split(',')[1];
      setUploadedFileBase64(base64String);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitRequestConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foundOrder || !uploadedFileBase64) return;
    setShowEmailConfirm(true);
  };

  const handleSendEmailWithUpload = async () => {
    if (!foundOrder || !uploadedFileBase64) return;
    setShowEmailConfirm(false);
    setEmailSending(true);
    setMsg(null);
    try {
      const res = await fetch('/api/admin/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: foundOrder.orderId,
          fileBase64: uploadedFileBase64,
          filename: uploadedFileName,
          customMessage: customEmailMessage
        })
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ text: data.message || 'Custom manual report file dispatched to customer successfully!', type: 'success' });
        // Reset file local forms
        setUploadedFileBase64(null);
        setUploadedFileName('');
        setCustomEmailMessage('');
        // Refresh display metadata to completed
        const freshRes = await fetch(`/api/admin/order/${foundOrder.orderId}`);
        if (freshRes.ok) {
          const freshData = await freshRes.json();
          setFoundOrder(freshData);
        }
        fetchStats();
      } else {
        setMsg({ text: data.error || 'Failed to dispatch uploaded report through email', type: 'error' });
      }
    } catch (err) {
      setMsg({ text: 'Network error dispatching custom report email', type: 'error' });
    } finally {
      setEmailSending(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white w-full max-w-md p-10 rounded-[40px] shadow-2xl overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <ShieldCheck className="w-48 h-48" />
          </div>
          <div className="relative z-10">
            <div className="w-16 h-16 bg-amber-600 rounded-3xl flex items-center justify-center mb-8 mx-auto shadow-xl shadow-amber-600/20">
              <Lock className="text-white w-8 h-8" />
            </div>
            <h1 className="text-3xl font-serif font-black text-center italic mb-2">Restricted Access</h1>
            <p className="text-slate-400 text-center font-bold text-[10px] uppercase tracking-[0.3em] mb-10">Administrator Credentials Required</p>
            
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Access Key</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-100 p-5 rounded-3xl text-center text-xl tracking-[0.5em] focus:ring-4 focus:ring-amber-500/10 placeholder:tracking-normal outline-none transition-all"
                />
              </div>
              <button className="w-full bg-[#0F172A] text-white p-5 rounded-3xl font-bold uppercase tracking-[0.2em] text-xs hover:bg-slate-800 transition-all shadow-xl">
                Unlock Console
              </button>
            </form>
            <AnimatePresence>
              {loginError && (
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-6 text-rose-500 text-center text-xs font-bold uppercase tracking-widest"
                >
                  {loginError}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-amber-600 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-600/20">
              <ShieldCheck className="text-white w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight">Admin Console</h1>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Command Center / Reports</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 px-3">
              <Calendar className="w-4 h-4 text-slate-400" />
              <input 
                type="date" 
                value={dateRange.start}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                className="text-xs font-bold bg-transparent border-none focus:ring-0 p-0"
              />
            </div>
            <div className="text-slate-300">to</div>
            <div className="flex items-center gap-2 px-3 border-l border-slate-100">
              <input 
                type="date" 
                value={dateRange.end}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                className="text-xs font-bold bg-transparent border-none focus:ring-0 p-0"
              />
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {loading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="h-32 bg-slate-200 rounded-3xl animate-pulse" />
            ))
          ) : stats ? (
            <>
              <StatCard 
                title="Net Revenue" 
                value={`₹${formatAmount(stats.netRevenue)}`} 
                icon={<TrendingUp className="w-6 h-6" />}
                color="bg-emerald-500"
                subtitle={`Collected: ₹${formatAmount(stats.totalCollected)}`}
              />
              <StatCard 
                title="Total Orders" 
                value={stats.totalOrders} 
                icon={<Package className="w-6 h-6" />}
                color="bg-amber-600"
                subtitle={`${stats.completedOrders} Completed`}
              />
              <StatCard 
                title="Refunds" 
                value={`₹${formatAmount(stats.totalRefunded)}`} 
                icon={<RotateCcw className="w-6 h-6" />}
                color="bg-rose-500"
                subtitle="Canceled/Failed flow"
              />
              <StatCard 
                title="In Execution" 
                value={stats.pendingOrders} 
                icon={<Loader2 className="w-6 h-6" />}
                color="bg-blue-500"
                subtitle={`${stats.failedOrders} Final Failures`}
              />
            </>
          ) : null}
        </div>

        {/* Net All-Time Reports Summary */}
        <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm mb-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold italic">All-Time Report Diagnostics (Net Value)</h2>
              <p className="text-xs text-slate-400 font-semibold tracking-wider uppercase">Cumulative totals since system launch (independent of selected date range)</p>
            </div>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-24 bg-slate-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : stats ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-[#0F172A] text-white rounded-2xl border border-slate-100/10 shadow-lg relative overflow-hidden">
                <div className="absolute right-0 bottom-0 p-4 opacity-5">
                  <FileText className="w-20 h-20" />
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Reports Generated</p>
                <p className="text-3xl font-black font-mono text-amber-400">{stats.allTimeTotalCompleted || 0}</p>
                <p className="text-[10px] text-slate-400 mt-2">All successful calculations</p>
              </div>
              
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200/60 shadow-sm relative overflow-hidden">
                <div className="absolute right-0 bottom-0 p-4 opacity-5">
                  <Heart className="w-20 h-20 text-slate-800" />
                </div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Free Reports Generated</p>
                <p className="text-3xl font-black font-mono text-slate-800">{stats.allTimeFreeCompleted || 0}</p>
                <p className="text-[10px] text-slate-400 mt-2">Basic free AI Kundlis</p>
              </div>

              <div className="p-6 bg-amber-50/50 rounded-2xl border border-amber-100 shadow-sm relative overflow-hidden">
                <div className="absolute right-0 bottom-0 p-4 opacity-5">
                  <IndianRupee className="w-20 h-20 text-amber-900" />
                </div>
                <p className="text-[10px] font-bold text-amber-800 uppercase tracking-widest mb-1">Paid Reports Generated</p>
                <p className="text-3xl font-black font-mono text-amber-900">{stats.allTimePaidCompleted || 0}</p>
                <p className="text-[10px] text-amber-600/80 mt-2">Premium professional plans</p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Operations */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            {/* Search Box */}
            <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold italic">Regenerate Report</h2>
              </div>
              <p className="text-sm text-slate-500 mb-8">
                Force the system to re-analyze astronomical alignments for a specific order.
              </p>

              {!foundOrder ? (
                <form onSubmit={findOrder} className="space-y-4">
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Search className="w-4 h-4" />
                    </span>
                    <input 
                      type="text" 
                      placeholder="Enter Order ID" 
                      value={orderQuery}
                      onChange={(e) => setOrderQuery(e.target.value)}
                      className="w-full pl-11 pr-4 py-4 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all font-mono text-sm"
                    />
                  </div>
                  <button 
                    disabled={searching || !orderQuery}
                    className="w-full bg-[#0F172A] text-white py-4 rounded-2xl font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-slate-800 disabled:opacity-50 transition-all shadow-lg"
                  >
                    {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search Order"}
                  </button>
                </form>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6"
                >
                  {/* Found Order Card */}
                  <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-slate-200 text-[10px] font-black tracking-widest text-slate-500 font-mono">
                        <User className="w-3 h-3 text-amber-600" />
                        {foundOrder.orderId}
                      </div>
                      <button 
                        onClick={() => {
                          setFoundOrder(null);
                          setUploadedFileBase64(null);
                          setUploadedFileName('');
                          setCustomEmailMessage('');
                        }} 
                        className="text-[10px] font-black text-amber-700 hover:underline hover:text-amber-800"
                      >
                        Reset / Search Another
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-xs font-medium border-b border-slate-200/60 pb-4 mb-4">
                      <div>
                        <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Name</p>
                        <p className="font-bold text-slate-800 text-sm mt-0.5">{foundOrder.name}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Status</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className={`w-2 h-2 rounded-full ${foundOrder.status === 'completed' ? 'bg-emerald-500' : foundOrder.status === 'failed' ? 'bg-rose-500' : 'bg-amber-500'}`} />
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">{foundOrder.status}</span>
                        </div>
                      </div>
                      <div className="col-span-2">
                        <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Email Address</p>
                        <p className="text-slate-600 font-medium truncate mt-0.5">{foundOrder.email}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-[11px] text-slate-500 bg-white/60 p-3 rounded-2xl border border-slate-100 font-mono">
                      <div>
                        <span className="text-slate-400 uppercase text-[8px] font-bold tracking-widest block font-sans">DOB:</span>
                        <span className="text-slate-700 font-bold">{foundOrder.dob || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 uppercase text-[8px] font-bold tracking-widest block font-sans">TOB:</span>
                        <span className="text-slate-700 font-bold">{foundOrder.tob || 'N/A'}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-slate-400 uppercase text-[8px] font-bold tracking-widest block font-sans">Birth Place:</span>
                        <span className="text-slate-700 font-bold truncate block">{foundOrder.birthPlace || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 uppercase text-[8px] font-bold tracking-widest block font-sans">Language:</span>
                        <span className="text-amber-800 font-bold uppercase">{foundOrder.lang || 'en'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 uppercase text-[8px] font-bold tracking-widest block font-sans">Plan:</span>
                        <span className="text-slate-700 font-bold truncate block">{foundOrder.plan || 'Premium'}</span>
                      </div>
                    </div>

                    {/* Refund & Status Control */}
                    <div className="mt-4 pt-4 border-t border-slate-200/60 bg-amber-50/20 p-4 rounded-2xl border border-amber-100/50 space-y-3">
                      <p className="text-[10px] font-black uppercase text-amber-800 tracking-widest flex items-center gap-1.5">
                        <IndianRupee className="w-3.5 h-3.5 text-amber-700" />
                        Refund & Status Management
                      </p>
                      
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Order Status</label>
                          <select 
                            value={foundOrder.status}
                            onChange={async (e) => {
                              const newStatus = e.target.value;
                              await handleUpdateRefundDetails({ status: newStatus });
                            }}
                            className="w-full bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 font-bold text-slate-700 focus:outline-none focus:border-amber-500"
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="completed">Completed</option>
                            <option value="failed">Failed</option>
                            <option value="refunded">Refunded</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Refund Status Text</label>
                          <input 
                            type="text"
                            value={foundOrder.refundStatus || ""}
                            placeholder="e.g. Refund Successful"
                            onChange={(e) => {
                              setFoundOrder({ ...foundOrder, refundStatus: e.target.value });
                            }}
                            onBlur={async () => {
                              await handleUpdateRefundDetails({ refundStatus: foundOrder.refundStatus });
                            }}
                            className="w-full bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 font-medium text-slate-700 focus:outline-none focus:border-amber-500"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Refund Amount (₹)</label>
                          <input 
                            type="number"
                            step="0.01"
                            value={foundOrder.refundAmount === null || foundOrder.refundAmount === undefined ? "" : foundOrder.refundAmount}
                            placeholder="e.g. 2.99"
                            onChange={(e) => {
                              const val = e.target.value === "" ? null : parseFloat(e.target.value);
                              setFoundOrder({ ...foundOrder, refundAmount: val });
                            }}
                            onBlur={async () => {
                              await handleUpdateRefundDetails({ refundAmount: foundOrder.refundAmount });
                            }}
                            className="w-full bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 font-bold text-amber-900 focus:outline-none focus:border-amber-500"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Refund Txn ID</label>
                          <input 
                            type="text"
                            value={foundOrder.refundId || ""}
                            placeholder="e.g. rfnd_ABC123"
                            onChange={(e) => {
                              setFoundOrder({ ...foundOrder, refundId: e.target.value });
                            }}
                            onBlur={async () => {
                              await handleUpdateRefundDetails({ refundId: foundOrder.refundId });
                            }}
                            className="w-full bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono text-[10px] text-slate-700 focus:outline-none focus:border-amber-500"
                          />
                        </div>
                      </div>
                      <p className="text-[9px] text-slate-400 italic">
                        * Values auto-save when clicking outside or changing option. Partial refunds (e.g. ₹2.99) can be captured here manually.
                      </p>
                    </div>
                  </div>

                  {/* Option 1: Regenerate from Scratch */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-amber-50 flex items-center justify-center text-amber-700 font-black text-xs font-mono">1</div>
                      <h3 className="font-serif font-black text-slate-900 text-sm italic">Regenerate from Scratch</h3>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Re-calculates planets and re-generates astro analysis using Gemini. Safe to run. The resulting PDF will download instantly and **will not** be emailed automatically.
                    </p>
                    <button 
                      onClick={handleRegenerateFromScratch}
                      disabled={scratchLoading || downloadingPdf || emailSending}
                      className="w-full bg-[#0F172A] hover:bg-slate-800 text-white py-3.5 rounded-2xl font-bold uppercase tracking-wider text-[10px] flex items-center justify-center gap-2 disabled:opacity-50 transition-all shadow-lg active:scale-[0.98]"
                    >
                      {scratchLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                      Regenerate & Download PDF
                    </button>
                  </div>

                  {/* Option 2: Generate PDF from Existing */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-amber-50 flex items-center justify-center text-amber-700 font-black text-xs font-mono">2</div>
                      <h3 className="font-serif font-black text-slate-900 text-sm italic">Generate PDF from Existing</h3>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Compiles the existing `reportText` in Firebase directly into our styled PDF template. Instantaneous compilation.
                    </p>
                    {!foundOrder.reportText && (
                      <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl text-[10px] text-amber-800 font-bold flex items-center gap-1.5 font-mono">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        Warning: Stored report text is empty. Run Option 1 first.
                      </div>
                    )}
                    <button 
                      onClick={handleGeneratePdfFromExisting}
                      disabled={!foundOrder.reportText || scratchLoading || downloadingPdf || emailSending}
                      className="w-full bg-amber-600 hover:bg-amber-700 text-white py-3.5 rounded-2xl font-bold uppercase tracking-wider text-[10px] flex items-center justify-center gap-2 disabled:opacity-40 transition-all shadow-lg active:scale-[0.98]"
                    >
                      {downloadingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                      Compile & Download Existing
                    </button>
                  </div>

                  {/* Option 3: Send Email with Manual Upload */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 relative overflow-hidden">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-amber-50 flex items-center justify-center text-amber-700 font-black text-xs font-mono">3</div>
                      <h3 className="font-serif font-black text-slate-900 text-sm italic">Manual Email Dispatch</h3>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Upload any generated PDF and dispatch it as an email attachment to the customer's email.
                    </p>
                    
                    <form onSubmit={handleSubmitRequestConfirm} className="space-y-3 pt-1 relative">
                      <label className="block">
                        <span className="sr-only">Choose PDF File</span>
                        <div className="border-2 border-dashed border-slate-200 hover:border-amber-400 transition-all rounded-2xl p-4 text-center cursor-pointer bg-slate-50/50">
                          <input 
                            type="file" 
                            accept="application/pdf" 
                            onChange={handleFileChange} 
                            className="hidden" 
                          />
                          <p className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                            {uploadedFileName ? `✓ Selected: ${uploadedFileName}` : "Click to select PDF report"}
                          </p>
                        </div>
                      </label>

                      {uploadedFileBase64 && !showEmailConfirm && (
                        <div className="space-y-3 animate-fade-in">
                          <textarea
                            placeholder="Optional: Custom personal message for the customer (e.g. Please check spam folder)..."
                            value={customEmailMessage}
                            onChange={(e) => setCustomEmailMessage(e.target.value)}
                            rows={3}
                            className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:border-amber-500 outline-none text-slate-700 leading-normal"
                          />
                          <button 
                            type="submit"
                            disabled={emailSending || scratchLoading || downloadingPdf}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 rounded-2xl font-bold uppercase tracking-wider text-[10px] flex items-center justify-center gap-2 disabled:opacity-50 transition-all shadow-lg active:scale-[0.98]"
                          >
                            {emailSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
                            Upload & Dispatch Email
                          </button>
                        </div>
                      )}

                      <AnimatePresence>
                        {showEmailConfirm && (
                          <motion.div 
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            className="absolute inset-0 bg-white/95 rounded-2xl p-4 flex flex-col justify-center items-center text-center space-y-3 border-2 border-amber-500/20 z-10"
                          >
                            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center border border-amber-100">
                              <AlertCircle className="w-4 h-4 text-amber-700" />
                            </div>
                            <div>
                              <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Confirm Email Dispatch</h4>
                              <p className="text-[10px] text-slate-500 mt-1.5 leading-normal max-w-xs">
                                Are you sure you want to email this manually uploaded PDF report to:
                              </p>
                              <strong className="block text-amber-800 bg-amber-50/80 px-2 py-1.5 rounded-xl border border-amber-200/50 text-[11px] font-mono select-all mt-2 max-w-full truncate">
                                {foundOrder.email}
                              </strong>
                            </div>
                            <div className="flex gap-2 w-full pt-2">
                              <button
                                type="button"
                                onClick={() => setShowEmailConfirm(false)}
                                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={handleSendEmailWithUpload}
                                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-md hover:shadow-lg"
                              >
                                Yes, Send
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </form>
                  </div>
                </motion.div>
              )}

              <AnimatePresence>
                {msg && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`mt-6 p-4 rounded-2xl text-sm font-medium flex items-center gap-3 ${msg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-rose-50 text-rose-800 border border-rose-100'}`}
                  >
                    {msg.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                    {msg.text}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Performance Summary Small */}
            <div className="bg-[#0F172A] text-white p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
               <div className="relative z-10">
                <h2 className="text-xl font-serif font-bold italic mb-6">Insights</h2>
                
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Synthesis Rate</span>
                       <span className="text-amber-400 font-bold">{stats?.totalOrders ? Math.round((stats.completedOrders / stats.totalOrders) * 100) : 0}%</span>
                    </div>
                    <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-amber-400 h-full transition-all duration-1000" 
                        style={{ width: `${stats?.totalOrders ? (stats.completedOrders / stats.totalOrders) * 100 : 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/5 space-y-4">
                     <div className="flex justify-between">
                        <span className="text-xs text-slate-400">Total Volume</span>
                        <span className="text-xs font-bold font-mono">₹{formatAmount(stats?.totalCollected || 0)}</span>
                     </div>
                     <div className="flex justify-between">
                        <span className="text-xs text-slate-400">Net Position</span>
                        <span className="text-xs font-bold text-emerald-400 font-mono">₹{formatAmount(stats?.netRevenue || 0)}</span>
                     </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold italic">Processing Attention Required</h2>
                </div>
                <div className="px-4 py-1.5 bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-slate-100">
                  {stats?.problematicOrders?.length || 0} Issues
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-400">
                      <th className="px-8 py-4">Order / User</th>
                      <th className="px-8 py-4">Status</th>
                      <th className="px-8 py-4">Date</th>
                      <th className="px-8 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {stats?.problematicOrders && stats.problematicOrders.length > 0 ? (
                      stats.problematicOrders.map((order) => (
                        <tr key={order.orderId} className="group hover:bg-slate-50 transition-colors">
                          <td 
                            className="px-8 py-5 cursor-pointer" 
                            onClick={() => selectOrderById(order.orderId)}
                            title="Click to view details"
                          >
                            <div className="font-mono text-[10px] font-bold text-amber-700 mb-0.5">{order.orderId}</div>
                            <div className="font-bold text-sm text-slate-800 flex items-center gap-1.5 group-hover:text-amber-700 transition-colors">
                              {order.name}
                              <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-amber-600 transition-all transform translate-x-[-4px] group-hover:translate-x-0" />
                            </div>
                            <div className="text-[10px] text-slate-400 font-medium">{order.email}</div>
                          </td>
                          <td 
                            className="px-8 py-5 cursor-pointer"
                            onClick={() => selectOrderById(order.orderId)}
                          >
                            <div className="flex flex-col gap-1.5 items-start">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                                order.status === 'failed' 
                                  ? 'bg-rose-50 text-rose-600 border-rose-100' 
                                  : order.status === 'refunded'
                                  ? 'bg-slate-100 text-slate-500 border-slate-200'
                                  : 'bg-amber-50 text-amber-600 border-amber-100'
                              }`}>
                                {order.status}
                              </span>
                              {(order.refundStatus || order.refundAmount) && (
                                <div className="text-[9px] font-semibold text-slate-600 bg-amber-500/10 border border-amber-200/40 px-2 py-0.5 rounded flex items-center gap-1">
                                  <span className="font-black text-amber-800">REFUND:</span>
                                  <span>{order.refundStatus || "Successful"}</span>
                                  {order.refundAmount !== undefined && order.refundAmount !== null && (
                                    <span className="font-mono text-amber-900 font-black"> - ₹{order.refundAmount}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </td>
                          <td 
                            className="px-8 py-5 cursor-pointer"
                            onClick={() => selectOrderById(order.orderId)}
                          >
                            <div className="text-xs font-bold text-slate-600">
                              {new Date(order.createdAt).toLocaleDateString([], { day: '2-digit', month: 'short' })}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </td>
                          <td className="px-8 py-5 text-right">
                             <button 
                                onClick={() => handleRegenerate(order.orderId)}
                                className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-amber-600 hover:border-amber-200 rounded-lg transition-all shadow-sm active:scale-95"
                                title="Regenerate"
                             >
                               <RotateCcw className="w-4 h-4" />
                             </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-8 py-12 text-center">
                          <div className="flex flex-col items-center gap-3 opacity-30">
                            <CheckCircle2 className="w-12 h-12" />
                            <p className="text-sm font-bold uppercase tracking-widest italic">All Quiet in the Galaxy</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color, subtitle }: { title: string, value: string | number, icon: React.ReactNode, color: string, subtitle: string }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm"
  >
    <div className="flex items-center gap-4 mb-4">
      <div className={`w-12 h-12 ${color} text-white rounded-2xl flex items-center justify-center shadow-lg shadow-${color.split('-')[1]}-500/20`}>
        {icon}
      </div>
      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{title}</h3>
        <p className="text-2xl font-black tracking-tight">{value}</p>
      </div>
    </div>
    <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-slate-400">
      <span className="text-[10px] font-bold uppercase tracking-widest">{subtitle}</span>
      <ArrowRight className="w-4 h-4 opacity-30" />
    </div>
  </motion.div>
);

export default Admin;
