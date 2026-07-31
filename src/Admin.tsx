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
  FileText,
  MessageSquare,
  LogOut,
  Filter,
  RefreshCw,
  Layers,
  Activity,
  Eye,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { buildTransactionalReportEmailHtml, getReportTitleName } from './reportFramework/emailTemplate';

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
  freeKundlis?: Array<{
    orderId: string;
    name: string;
    email: string;
    createdAt: string;
    location: string;
    plan: string;
    status: string;
  }>;
  paidKundlis?: Array<{
    orderId: string;
    name: string;
    email: string;
    createdAt: string;
    location: string;
    plan: string;
    amount: number;
    status: string;
  }>;
  freeUsageStats?: {
    totalZodiacComp: number;
    totalFindPartner: number;
    totalUsage: number;
    recentLogs: Array<{
      id: string;
      type: string;
      userSign: string;
      partnerSign?: string | null;
      location: string;
      date: string;
      createdAt: string;
    }>;
  };
  problematicOrders: Array<{
    orderId: string;
    name: string;
    email: string;
    status: string;
    rawStatus?: string;
    paymentId?: string | null;
    failureReason?: string | null;
    refundStatus?: string;
    refundAmount?: number | null;
    createdAt: string;
    isResolved?: boolean;
  }>;
}

const WhatsAppIcon = ({ className = "w-4 h-4 text-emerald-600" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984a9.96 9.96 0 001.333 4.993L2 22l5.233-1.237a9.96 9.96 0 004.779 1.221h.005c5.505 0 9.988-4.478 9.989-9.984 0-2.669-1.038-5.176-2.925-7.062A9.925 9.925 0 0012.012 2zm5.832 14.19c-.247.691-1.228 1.265-1.988 1.433-.521.115-1.202.207-3.488-.737-2.926-1.208-4.808-4.185-4.954-4.381-.146-.195-1.187-1.58-1.187-3.013 0-1.433.751-2.138 1.018-2.428.267-.291.583-.364.777-.364.194 0 .388.002.558.01.182.008.425-.069.664.505.247.594.849 2.073.923 2.223.074.15.123.325.025.52-.098.195-.147.316-.292.485-.146.17-.307.38-.438.51-.146.145-.298.303-.128.594.17.291.755 1.246 1.621 2.018 1.113.992 2.052 1.3 2.343 1.445.291.146.461.122.631-.073.17-.194.728-.849.922-1.14.195-.291.388-.243.655-.146.267.097 1.699.801 1.99 9.46.291.146.438.219.51.34.073.121.073.704-.174 1.395z"/>
  </svg>
);

interface OrderDetails {
  orderId: string;
  name: string;
  email: string;
  phone?: string;
  whatsappPhone?: string;
  countryCode?: string;
  deliveryMethod?: string;
  dob?: string;
  tob?: string;
  birthPlace?: string;
  lang?: string;
  plan: string;
  status: string;
  amount: number;
  paymentId?: string | null;
  failureReason?: string | null;
  isResolved?: boolean;
  reportText?: string | null;
  geoData?: any;
  refundAmount?: number | null;
  refundStatus?: string;
  refundId?: string;
  createdAt: string;
}

type TabType = 'overview' | 'order_management' | 'problematic' | 'free_usage';

const Admin: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [orderQuery, setOrderQuery] = useState('');
  const [foundOrder, setFoundOrder] = useState<OrderDetails | null>(null);
  const [msg, setMsg] = useState<{ text: string, type: 'success' | 'error' } | null>(null);
  const [loginError, setLoginError] = useState('');

  // Active Tab
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Kundli Modal Pop-up states
  const [kundliModalCategory, setKundliModalCategory] = useState<'free' | 'paid' | 'all' | null>(null);
  const [kundliSearchQuery, setKundliSearchQuery] = useState('');

  // Free Usage Filter states
  const [freeUsageSearchQuery, setFreeUsageSearchQuery] = useState('');
  const [freeUsageTypeFilter, setFreeUsageTypeFilter] = useState<'all' | 'zodiac_compatibility' | 'find_partner'>('all');

  // Manual generation & dispatch states
  const [scratchLoading, setScratchLoading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [showEmailConfirm, setShowEmailConfirm] = useState(false);
  const [uploadedFileBase64, setUploadedFileBase64] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [customEmailMessage, setCustomEmailMessage] = useState<string>('');
  const [showEmailPreviewModal, setShowEmailPreviewModal] = useState(false);
  
  // Date range
  const today = new Date().toISOString().split('T')[0];
  const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const [dateRange, setDateRange] = useState({ start: monthAgo, end: today });

  const getAdminAuthHeaders = () => {
    const token = sessionStorage.getItem('admin_token') || sessionStorage.getItem('admin_auth');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  };

  const fetchStats = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/stats?start=${dateRange.start}&end=${dateRange.end}`, {
        headers: getAdminAuthHeaders()
      });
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
      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
        sessionStorage.setItem('admin_auth', 'true');
        if (data.token) {
          sessionStorage.setItem('admin_token', data.token);
        }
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

  const handleLogout = () => {
    sessionStorage.removeItem('admin_auth');
    sessionStorage.removeItem('admin_token');
    setIsAuthenticated(false);
  };

  const selectOrderById = async (id: string) => {
    if (!id) return;
    const cleanId = id.trim();
    setSearching(true);
    setMsg(null);
    setFoundOrder(null);
    setOrderQuery(cleanId);
    setActiveTab('order_management');
    try {
      const res = await fetch(`/api/admin/order/${encodeURIComponent(cleanId)}`, {
        headers: getAdminAuthHeaders()
      });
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
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify({
          orderId: foundOrder.orderId,
          ...fieldsToUpdate
        })
      });
      if (res.ok) {
        setFoundOrder(prev => prev ? { ...prev, ...fieldsToUpdate } : null);
        setMsg({ text: 'Order details updated successfully!', type: 'success' });
        fetchStats();
      } else {
        const errData = await res.json().catch(() => ({}));
        setMsg({ text: errData.error || 'Failed to update order details', type: 'error' });
      }
    } catch (err) {
      setMsg({ text: 'Connection failed while updating details', type: 'error' });
    }
  };

  const handleMarkResolved = async (orderId: string) => {
    try {
      const res = await fetch('/api/admin/resolve-issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify({ orderId })
      });
      if (res.ok) {
        setStats(prev => {
          if (!prev) return prev;
          const updated = prev.problematicOrders.filter(o => o.orderId !== orderId);
          return {
            ...prev,
            problematicOrders: updated
          };
        });
        if (foundOrder && foundOrder.orderId === orderId) {
          setFoundOrder(prev => prev ? { ...prev, isResolved: true } : null);
        }
        setMsg({ text: `Order ${orderId} marked as resolved!`, type: 'success' });
      } else {
        const errData = await res.json().catch(() => ({}));
        setMsg({ text: errData.error || 'Failed to resolve issue', type: 'error' });
      }
    } catch (err) {
      setMsg({ text: 'Connection error while resolving issue', type: 'error' });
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
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify({ orderId: foundOrder.orderId })
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ text: 'Report regenerated from scratch successfully! PDF downloaded.', type: 'success' });
        const freshRes = await fetch(`/api/admin/order/${foundOrder.orderId}`, {
          headers: getAdminAuthHeaders()
        });
        if (freshRes.ok) {
          const freshData = await freshRes.json();
          setFoundOrder(freshData);
        }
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
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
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
      setMsg({ text: 'Network error during existing PDF compilation', type: 'error' });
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
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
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
        setUploadedFileBase64(null);
        setUploadedFileName('');
        setCustomEmailMessage('');
        const freshRes = await fetch(`/api/admin/order/${foundOrder.orderId}`, {
          headers: getAdminAuthHeaders()
        });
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

  const [waSending, setWaSending] = useState(false);
  const [customWaMessage, setCustomWaMessage] = useState<string>('');

  const handleSendWhatsApp = async () => {
    if (!foundOrder) return;
    setWaSending(true);
    setMsg(null);
    try {
      const res = await fetch('/api/admin/send-whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify({
          orderId: foundOrder.orderId,
          customMessage: customWaMessage,
          fileBase64: uploadedFileBase64 || undefined
        })
      });
      const data = await res.json();
      if (res.ok) {
        if (data.apiDispatched) {
          setMsg({ 
            text: `✨ PDF Report & WhatsApp notification sent directly to customer (+${data.targetPhone}) via Meta WhatsApp Cloud API!`, 
            type: 'success' 
          });
        } else if (data.isUnconfigured) {
          setMsg({ 
            text: `ℹ️ Meta API credentials (META_WHATSAPP_TOKEN) not set in .env. Opening WhatsApp Web link for +${data.targetPhone}...`, 
            type: 'success' 
          });
          if (data.whatsappWebUrl) {
            window.open(data.whatsappWebUrl, '_blank');
          }
        } else {
          const errReason = data.apiError?.message || (typeof data.apiError === 'string' ? data.apiError : 'Meta OAuth/Token Error');
          setMsg({ 
            text: `⚠️ Meta WhatsApp API Error: "${errReason}". Opened WhatsApp Web link as fallback. (Ensure META_WHATSAPP_TOKEN & META_WHATSAPP_PHONE_NUMBER_ID in .env are valid and not expired).`, 
            type: 'error' 
          });
          if (data.whatsappWebUrl) {
            window.open(data.whatsappWebUrl, '_blank');
          }
        }
        setCustomWaMessage('');
        const freshRes = await fetch(`/api/admin/order/${foundOrder.orderId}`, {
          headers: getAdminAuthHeaders()
        });
        if (freshRes.ok) {
          const freshData = await freshRes.json();
          setFoundOrder(freshData);
        }
        fetchStats();
      } else {
        setMsg({ text: data.error || 'Failed to trigger WhatsApp message', type: 'error' });
      }
    } catch (err) {
      setMsg({ text: 'Network error sending WhatsApp message', type: 'error' });
    } finally {
      setWaSending(false);
    }
  };

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white w-full max-w-md p-8 rounded-2xl shadow-2xl border border-slate-200 relative overflow-hidden"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-amber-600 text-white rounded-xl flex items-center justify-center shadow-md">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Admin Control Panel</h1>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">AstroKundli Management</p>
            </div>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Administrator Password
              </label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-slate-50 border border-slate-300 p-3.5 rounded-xl text-slate-900 text-base focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all font-mono"
              />
            </div>
            <button className="w-full bg-slate-900 hover:bg-slate-800 text-white p-3.5 rounded-xl font-bold uppercase tracking-wider text-xs transition-all shadow-md">
              Authenticate & Access
            </button>
          </form>

          <AnimatePresence>
            {loginError && (
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 text-rose-600 text-center text-xs font-bold uppercase tracking-wider bg-rose-50 p-2.5 rounded-lg border border-rose-200"
              >
                {loginError}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Top Header Bar */}
        <header className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 text-amber-400 rounded-xl flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                AstroKundli Operations Center
                <span className="px-2.5 py-0.5 bg-slate-900 text-amber-400 text-[10px] font-extrabold uppercase rounded-full border border-slate-700 shadow-sm">
                  Admin
                </span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">Functional management console for Kundlis, Refunds, and Usage tracking</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Quick Order Direct Search */}
            <form onSubmit={findOrder} className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-700">
              <Search className="w-4 h-4 text-amber-400 ml-2" />
              <input
                type="text"
                placeholder="Search Order ID..."
                value={orderQuery}
                onChange={(e) => setOrderQuery(e.target.value)}
                className="bg-transparent text-xs text-white font-mono font-bold outline-none w-32 md:w-40 placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={searching || !orderQuery}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-lg text-xs font-extrabold transition-all disabled:opacity-50 border border-slate-600"
              >
                {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" /> : "Go"}
              </button>
            </form>

            {/* Date Range Picker */}
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-800">
              <Calendar className="w-4 h-4 text-slate-500" />
              <input 
                type="date" 
                value={dateRange.start}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                className="bg-transparent border-none text-xs font-bold text-slate-900 p-0 focus:ring-0"
              />
              <span className="text-slate-400">to</span>
              <input 
                type="date" 
                value={dateRange.end}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                className="bg-transparent border-none text-xs font-bold text-slate-900 p-0 focus:ring-0"
              />
            </div>

            {/* Refresh Stats */}
            <button
              onClick={fetchStats}
              title="Refresh Stats"
              className="p-2.5 bg-slate-900 hover:bg-slate-800 text-amber-400 rounded-xl border border-slate-700 transition-all shadow-sm"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              title="Logout"
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-rose-400 rounded-xl border border-slate-700 text-xs font-extrabold transition-all shadow-sm"
            >
              <LogOut className="w-4 h-4 text-rose-400" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Global Feedback Banner */}
        <AnimatePresence>
          {msg && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`p-4 rounded-xl text-xs font-bold flex items-center justify-between border shadow-sm ${
                msg.type === 'success' 
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300' 
                  : 'bg-rose-50 text-rose-900 border-rose-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {msg.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> : <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                <span>{msg.text}</span>
              </div>
              <button 
                onClick={() => setMsg(null)}
                className="text-slate-500 hover:text-slate-900 text-sm font-bold ml-4"
              >
                &times;
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-950 p-2.5 rounded-2xl border border-slate-800 shadow-md">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all border ${
              activeTab === 'overview'
                ? 'bg-slate-900 text-amber-400 border-amber-400 ring-2 ring-amber-400/30 shadow-md'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border-slate-800'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-amber-400" />
            <span>Dashboard Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('order_management')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all border ${
              activeTab === 'order_management'
                ? 'bg-slate-900 text-amber-400 border-amber-400 ring-2 ring-amber-400/30 shadow-md'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border-slate-800'
            }`}
          >
            <RotateCcw className="w-4 h-4 text-amber-400" />
            <span>Order Lookup & Operations</span>
            {foundOrder && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('problematic')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all border ${
              activeTab === 'problematic'
                ? 'bg-slate-900 text-amber-400 border-amber-400 ring-2 ring-amber-400/30 shadow-md'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border-slate-800'
            }`}
          >
            <AlertCircle className="w-4 h-4 text-rose-400" />
            <span>Attention Required / Issues</span>
            {stats?.problematicOrders?.length ? (
              <span className="px-2 py-0.5 bg-slate-950 text-rose-400 rounded-full text-[10px] font-black border border-rose-500/40 shadow-sm">
                {stats.problematicOrders.length}
              </span>
            ) : null}
          </button>

          <button
            onClick={() => setActiveTab('free_usage')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all border ${
              activeTab === 'free_usage'
                ? 'bg-slate-900 text-amber-400 border-amber-400 ring-2 ring-amber-400/30 shadow-md'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Free Features Tracking</span>
            {stats?.freeUsageStats?.totalUsage ? (
              <span className="px-2 py-0.5 bg-slate-950 text-amber-400 rounded-full text-[10px] font-black border border-amber-500/30">
                {stats.freeUsageStats.totalUsage}
              </span>
            ) : null}
          </button>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">Net Revenue</span>
                  <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-black font-mono text-slate-900">
                    ₹{loading ? '...' : formatAmount(stats?.netRevenue || 0)}
                  </p>
                  <p className="text-xs text-slate-600 mt-1 font-semibold">
                    Gross Collected: <span className="font-mono text-slate-900">₹{formatAmount(stats?.totalCollected || 0)}</span>
                  </p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">Filtered Orders</span>
                  <div className="p-2 bg-amber-100 text-amber-800 rounded-lg">
                    <Package className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-black font-mono text-slate-900">
                    {loading ? '...' : stats?.totalOrders || 0}
                  </p>
                  <p className="text-xs text-emerald-700 mt-1 font-bold">
                    {stats?.completedOrders || 0} Completed in range
                  </p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">Refunds Issued</span>
                  <div className="p-2 bg-rose-100 text-rose-800 rounded-lg">
                    <RotateCcw className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-black font-mono text-rose-700">
                    ₹{loading ? '...' : formatAmount(stats?.totalRefunded || 0)}
                  </p>
                  <p className="text-xs text-slate-600 mt-1 font-semibold">
                    Refunded transactions
                  </p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">Pending / Failed</span>
                  <div className="p-2 bg-slate-100 text-slate-800 rounded-lg">
                    <Activity className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-black font-mono text-amber-800">
                    {loading ? '...' : (stats?.pendingOrders || 0)}
                  </p>
                  <p className="text-xs text-rose-700 mt-1 font-bold">
                    {stats?.failedOrders || 0} Failed executions
                  </p>
                </div>
              </div>
            </div>

            {/* All-Time Reports Diagnostics Block */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    All-Time Kundli Generation Records
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    Cumulative totals since system launch. Click any category card to view detailed user list with dates & birthplaces.
                  </p>
                </div>
                <div className="text-xs font-bold text-slate-200 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-700 shadow-sm">
                  Total Completed: <span className="font-mono text-amber-400 text-sm font-black">{stats?.allTimeTotalCompleted || 0}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* All Reports Card */}
                <div
                  onClick={() => setKundliModalCategory('all')}
                  className="p-5 bg-slate-900 text-white rounded-xl cursor-pointer hover:bg-slate-800 transition-all border border-slate-800 shadow-sm group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Total Kundlis</span>
                    <span className="text-[10px] font-extrabold bg-slate-950 text-amber-400 border border-slate-700 px-2.5 py-1 rounded-md shadow-sm">
                      View All &rarr;
                    </span>
                  </div>
                  <p className="text-3xl font-black font-mono text-amber-400">
                    {stats?.allTimeTotalCompleted || 0}
                  </p>
                  <p className="text-xs text-slate-300 mt-2 font-medium">
                    Complete list of free & paid reports
                  </p>
                </div>

                {/* Free Reports Card */}
                <div
                  onClick={() => setKundliModalCategory('free')}
                  className="p-5 bg-slate-900 text-white rounded-xl cursor-pointer hover:bg-slate-800 transition-all border border-slate-800 shadow-sm group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Free Reports</span>
                    <span className="text-[10px] font-extrabold bg-slate-950 text-emerald-400 border border-slate-700 px-2.5 py-1 rounded-md shadow-sm">
                      Details &rarr;
                    </span>
                  </div>
                  <p className="text-3xl font-black font-mono text-emerald-400">
                    {stats?.allTimeFreeCompleted || 0}
                  </p>
                  <p className="text-xs text-slate-300 mt-2 font-medium">
                    Free AI Kundlis generated (₹0)
                  </p>
                </div>

                {/* Paid Reports Card */}
                <div
                  onClick={() => setKundliModalCategory('paid')}
                  className="p-5 bg-slate-900 text-white rounded-xl cursor-pointer hover:bg-slate-800 transition-all border border-slate-800 shadow-sm group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Paid Reports</span>
                    <span className="text-[10px] font-extrabold bg-slate-950 text-amber-400 border border-slate-700 px-2.5 py-1 rounded-md shadow-sm">
                      Details &rarr;
                    </span>
                  </div>
                  <p className="text-3xl font-black font-mono text-amber-400">
                    {stats?.allTimePaidCompleted || 0}
                  </p>
                  <p className="text-xs text-slate-300 mt-2 font-medium">
                    Paid premium reports (₹199 / ₹499 / etc)
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Issues Preview */}
            {stats?.problematicOrders && stats.problematicOrders.length > 0 && (
              <div className="bg-amber-50 p-6 rounded-2xl border border-amber-300 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-6 h-6 text-amber-700 shrink-0" />
                  <div>
                    <h3 className="text-sm font-bold text-amber-900">
                      {stats.problematicOrders.length} Order(s) Require Attention
                    </h3>
                    <p className="text-xs text-amber-800 font-medium">
                      There are failed, pending, or refunded orders logged in system.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('problematic')}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-extrabold rounded-xl transition-all shadow-md shrink-0 border border-slate-700"
                >
                  Review Issues Table &rarr;
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ORDER LOOKUP & OPERATIONS */}
        {activeTab === 'order_management' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: Order Search & Selection */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Search className="w-4 h-4 text-amber-600" />
                  Order Direct Lookup
                </h2>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  Enter Order ID (e.g. <span className="font-mono font-bold text-slate-900">AK-C3475D59</span>) to view details, update refund status, or trigger manual actions.
                </p>

                <form onSubmit={findOrder} className="space-y-3">
                  <input
                    type="text"
                    placeholder="e.g. AK-C3475D59"
                    value={orderQuery}
                    onChange={(e) => setOrderQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 p-3 rounded-xl text-slate-900 text-sm font-mono font-bold focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none"
                  />
                  <button
                    type="submit"
                    disabled={searching || !orderQuery}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-amber-400 p-3 rounded-xl font-extrabold uppercase tracking-wider text-xs transition-all disabled:opacity-50 flex items-center justify-center gap-2 border border-slate-700 shadow-md"
                  >
                    {searching ? <Loader2 className="w-4 h-4 animate-spin text-amber-400" /> : <Search className="w-4 h-4 text-amber-400" />}
                    <span>Load Order Details</span>
                  </button>
                </form>
              </div>

              {/* Order Info Summary Card */}
              {foundOrder && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Selected Order</span>
                    <span className="font-mono text-xs font-black text-amber-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-700 shadow-sm">
                      {foundOrder.orderId}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-slate-800">
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">Name:</span>
                      <span className="font-bold text-slate-900">{foundOrder.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">Email:</span>
                      <span className="font-mono text-slate-900 font-semibold truncate max-w-[180px]">{foundOrder.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">Plan:</span>
                      <span className="font-bold text-slate-900">{foundOrder.plan || 'Standard'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">Amount Paid:</span>
                      <span className="font-mono font-bold text-slate-900">₹{foundOrder.amount || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-semibold">Status:</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                        foundOrder.status === 'completed' ? 'bg-slate-900 text-emerald-400 border-emerald-500/40' :
                        foundOrder.status === 'failed' ? 'bg-slate-900 text-rose-400 border-rose-500/40' :
                        foundOrder.status === 'refunded' ? 'bg-slate-900 text-purple-400 border-purple-500/40' :
                        'bg-slate-900 text-amber-400 border-amber-500/40'
                      }`}>
                        {foundOrder.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">Birth Details:</span>
                      <span className="font-mono text-[11px] text-slate-800">{foundOrder.dob} {foundOrder.tob}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">Location:</span>
                      <span className="text-slate-800 font-medium truncate max-w-[180px]">{foundOrder.birthPlace}</span>
                    </div>
                  </div>

                  {/* Refund & Status Manager */}
                  <div className="pt-4 border-t border-slate-200 space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1">
                      <IndianRupee className="w-3.5 h-3.5 text-amber-600" />
                      Refund & Status Controls
                    </h3>

                    <div className="space-y-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Set Order Status</label>
                        <select 
                          value={foundOrder.status}
                          onChange={async (e) => {
                            const newStatus = e.target.value;
                            await handleUpdateRefundDetails({ status: newStatus });
                          }}
                          className="w-full bg-white p-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="completed">Completed</option>
                          <option value="failed">Failed</option>
                          <option value="refunded">Refunded</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Refund Status Text</label>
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
                          className="w-full bg-white p-2 rounded-lg border border-slate-300 text-xs text-slate-900 font-medium focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Refund Amt (₹)</label>
                          <input 
                            type="number"
                            step="0.01"
                            value={foundOrder.refundAmount === null || foundOrder.refundAmount === undefined ? "" : foundOrder.refundAmount}
                            placeholder="e.g. 199"
                            onChange={(e) => {
                              const val = e.target.value === "" ? null : parseFloat(e.target.value);
                              setFoundOrder({ ...foundOrder, refundAmount: val });
                            }}
                            onBlur={async () => {
                              await handleUpdateRefundDetails({ refundAmount: foundOrder.refundAmount });
                            }}
                            className="w-full bg-white p-2 rounded-lg border border-slate-300 text-xs text-slate-900 font-bold focus:outline-none focus:border-amber-500 font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Refund Txn ID</label>
                          <input 
                            type="text"
                            value={foundOrder.refundId || ""}
                            placeholder="e.g. rfnd_123"
                            onChange={(e) => {
                              setFoundOrder({ ...foundOrder, refundId: e.target.value });
                            }}
                            onBlur={async () => {
                              await handleUpdateRefundDetails({ refundId: foundOrder.refundId });
                            }}
                            className="w-full bg-white p-2 rounded-lg border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:border-amber-500"
                          />
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 italic">
                        * Changes auto-save when clicking outside input box.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Operations & Actions Panel */}
            <div className="lg:col-span-2 space-y-6">
              {!foundOrder ? (
                <div className="bg-white p-12 rounded-2xl border border-slate-200 shadow-sm text-center flex flex-col items-center justify-center space-y-3">
                  <div className="w-12 h-12 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center">
                    <Search className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-800">No Order Selected</h3>
                  <p className="text-xs text-slate-500 max-w-sm">
                    Search for an Order ID on the left panel or click any order from the Issues tab to view and trigger actions.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  
                  {/* Action 1: Regenerate from Scratch */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 bg-slate-900 text-amber-400 border border-slate-700 font-extrabold text-xs rounded-full flex items-center justify-center font-mono shadow-sm">1</span>
                      <h3 className="text-sm font-bold text-slate-900">Regenerate AI Report from Scratch</h3>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Re-runs planetary calculations and Gemini analysis for <span className="font-bold text-slate-900">{foundOrder.name}</span>. Saves updated text to database and triggers an instant browser PDF download.
                    </p>
                    <button 
                      onClick={handleRegenerateFromScratch}
                      disabled={scratchLoading || downloadingPdf || emailSending}
                      className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-extrabold text-xs flex items-center gap-2 transition-all shadow-md disabled:opacity-50 border border-slate-700"
                    >
                      {scratchLoading ? <Loader2 className="w-4 h-4 animate-spin text-amber-400" /> : <Sparkles className="w-4 h-4 text-amber-400" />}
                      <span>Run AI Regeneration & Download PDF</span>
                    </button>
                  </div>

                  {/* Action 2: Generate PDF from Stored Data */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 bg-slate-900 text-amber-400 border border-slate-700 font-extrabold text-xs rounded-full flex items-center justify-center font-mono shadow-sm">2</span>
                      <h3 className="text-sm font-bold text-slate-900">Compile Stored Report Text into PDF</h3>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Compiles existing report analysis text in database directly into PDF layout.
                    </p>
                    {!foundOrder.reportText && (
                      <p className="text-xs font-bold text-amber-400 bg-slate-900 p-2.5 rounded-xl border border-slate-700 shadow-sm">
                        Notice: Stored report text is empty. Please run Option 1 above first.
                      </p>
                    )}
                    <button 
                      onClick={handleGeneratePdfFromExisting}
                      disabled={!foundOrder.reportText || scratchLoading || downloadingPdf || emailSending}
                      className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-amber-400 rounded-xl font-extrabold text-xs flex items-center gap-2 transition-all shadow-md disabled:opacity-50 border border-slate-700"
                    >
                      {downloadingPdf ? <Loader2 className="w-4 h-4 animate-spin text-amber-400" /> : <Download className="w-4 h-4 text-amber-400" />}
                      <span>Compile & Download Stored PDF</span>
                    </button>
                  </div>

                  {/* Action 3: Manual File Upload & Email Dispatch */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 bg-slate-900 text-amber-400 border border-slate-700 font-extrabold text-xs rounded-full flex items-center justify-center font-mono shadow-sm">3</span>
                        <h3 className="text-sm font-bold text-slate-900">Manual Email Dispatch</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowEmailPreviewModal(true)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-300"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-600" />
                        <span>Preview Email Template</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Upload any PDF file and dispatch it directly to <strong className="text-slate-900 font-mono">{foundOrder.email}</strong>.
                    </p>

                    <form onSubmit={handleSubmitRequestConfirm} className="space-y-3">
                      <label className="block">
                        <div className="border-2 border-dashed border-slate-300 hover:border-amber-500 transition-all rounded-xl p-4 text-center cursor-pointer bg-slate-50">
                          <input 
                            type="file" 
                            accept="application/pdf" 
                            onChange={handleFileChange} 
                            className="hidden" 
                          />
                          <p className="text-xs font-bold text-slate-700">
                            {uploadedFileName ? `✓ Selected File: ${uploadedFileName}` : "Click to select PDF file to email"}
                          </p>
                        </div>
                      </label>

                      {uploadedFileBase64 && !showEmailConfirm && (
                        <div className="space-y-3">
                          <textarea
                            placeholder="Optional custom message for customer..."
                            value={customEmailMessage}
                            onChange={(e) => setCustomEmailMessage(e.target.value)}
                            rows={2}
                            className="w-full p-2.5 text-xs text-slate-900 border border-slate-300 rounded-xl focus:border-amber-500 outline-none font-medium"
                          />
                          <button 
                            type="submit"
                            disabled={emailSending || scratchLoading || downloadingPdf}
                            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-emerald-400 rounded-xl font-extrabold text-xs flex items-center gap-2 transition-all shadow-md disabled:opacity-50 border border-slate-700"
                          >
                            <Mail className="w-4 h-4 text-emerald-400" />
                            <span>Confirm & Send Email</span>
                          </button>
                        </div>
                      )}

                      {showEmailConfirm && (
                        <div className="bg-amber-50 p-4 rounded-xl border border-amber-300 space-y-3">
                          <p className="text-xs font-bold text-amber-900">
                            Are you sure you want to send this PDF attachment to <span className="font-mono underline">{foundOrder.email}</span>?
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setShowEmailConfirm(false)}
                              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-extrabold border border-slate-600"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={handleSendEmailWithUpload}
                              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-emerald-400 rounded-lg text-xs font-extrabold shadow-md border border-slate-700"
                            >
                              {emailSending ? <Loader2 className="w-4 h-4 animate-spin text-emerald-400" /> : "Yes, Dispatch Email"}
                            </button>
                          </div>
                        </div>
                      )}
                    </form>
                  </div>

                  {/* Action 4: Manual WhatsApp Dispatch - Hidden until WhatsApp template approval */}

                  {/* Email Template Preview Modal */}
                  {showEmailPreviewModal && (
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
                        <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-emerald-400" />
                            <span className="font-bold text-sm">Transactional Delivery Email Preview</span>
                          </div>
                          <button 
                            type="button"
                            onClick={() => setShowEmailPreviewModal(false)}
                            className="p-1 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="p-3 bg-slate-100 border-b border-slate-200 text-xs text-slate-600 flex items-center justify-between font-mono">
                          <span><strong>Subject:</strong> Your {getReportTitleName(foundOrder.plan)} - {foundOrder.name}</span>
                          <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Transactional</span>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 bg-slate-50">
                          <iframe
                            srcDoc={buildTransactionalReportEmailHtml({
                              customerName: foundOrder.name || 'Customer',
                              orderId: foundOrder.orderId || 'AK-DEMO',
                              reportName: getReportTitleName(foundOrder.plan),
                              voucherCode: 'AK-WELCOME100',
                              customMessage: customEmailMessage || undefined,
                              isHindi: (foundOrder.lang || '').toLowerCase().includes('hi')
                            })}
                            className="w-full h-[550px] border border-slate-200 rounded-xl bg-white shadow-sm"
                            title="Email Preview"
                          />
                        </div>
                        <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
                          <button
                            type="button"
                            onClick={() => setShowEmailPreviewModal(false)}
                            className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-colors"
                          >
                            Close Preview
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 3: PROBLEMATIC / ISSUES */}
        {activeTab === 'problematic' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-rose-600" />
                  Orders Requiring Admin Attention
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  Failed generations, pending orders, or refunded transactions.
                </p>
              </div>
              <span className="px-3 py-1 bg-slate-900 text-rose-400 font-extrabold text-xs rounded-full border border-slate-700 shadow-sm">
                {stats?.problematicOrders?.length || 0} Total
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">Order ID & User</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Failure Reason / Notes</th>
                    <th className="p-3.5">Refund Info</th>
                    <th className="p-3.5">Date</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats?.problematicOrders && stats.problematicOrders.length > 0 ? (
                    stats.problematicOrders.map((order) => (
                      <tr key={order.orderId} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3.5">
                          <p className="font-mono font-bold text-amber-600 text-sm">{order.orderId}</p>
                          <p className="font-bold text-slate-900">{order.name}</p>
                          <p className="text-slate-500 font-mono text-[11px]">{order.email}</p>
                        </td>
                        <td className="p-3.5">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${
                            order.status === 'payment_pending' ? 'bg-slate-900 text-amber-400 border-amber-500/40' :
                            order.status === 'failed' ? 'bg-slate-900 text-rose-400 border-rose-500/40' :
                            order.status === 'refunded' ? 'bg-slate-900 text-purple-400 border-purple-500/40' : 'bg-slate-900 text-amber-400 border-amber-500/40'
                          }`}>
                            {order.status === 'payment_pending' ? 'Payment pending' : order.status}
                          </span>
                        </td>
                        <td className="p-3.5 max-w-[220px]">
                          <p className="text-slate-700 font-medium text-xs break-words">
                            {order.failureReason || (order.status === 'payment_pending' ? 'Order initialized before payment' : 'None')}
                          </p>
                        </td>
                        <td className="p-3.5 text-slate-800 font-medium">
                          {order.refundStatus || order.refundAmount ? (
                            <span className="text-[11px] font-bold text-slate-900">
                              {order.refundStatus || 'Refunded'} {order.refundAmount ? `(₹${order.refundAmount})` : ''}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">None</span>
                          )}
                        </td>
                        <td className="p-3.5 font-mono text-slate-600 whitespace-nowrap">
                          {new Date(order.createdAt).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short'
                          })}
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => selectOrderById(order.orderId)}
                              className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 border border-slate-700 rounded-lg font-extrabold text-xs transition-all shadow-sm"
                            >
                              Manage Order
                            </button>
                            <button
                              onClick={() => handleMarkResolved(order.orderId)}
                              className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white border border-emerald-600 rounded-lg font-extrabold text-xs transition-all shadow-sm flex items-center gap-1"
                              title="Mark issue as resolved and hide from pending list"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                              Mark Resolved
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-slate-500 italic">
                        No pending issues found in system. All systems operating normally.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: FREE USAGE LOGS */}
        {activeTab === 'free_usage' && stats?.freeUsageStats && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  Free Feature Usage Tracking (Zodiac & Partner)
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  Live logs of free Zodiac Compatibility checks and Find My Partner queries including user detected locations.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-700 shadow-sm">
                <span className="text-xs font-bold text-slate-300">Total Free Usage:</span>
                <span className="font-mono text-sm font-black text-amber-400">{stats.freeUsageStats.totalUsage}</span>
              </div>
            </div>

            {/* Usage Metric Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800 block mb-1">Zodiac Compatibility</span>
                <p className="text-2xl font-black font-mono text-amber-950">{stats.freeUsageStats.totalZodiacComp}</p>
                <p className="text-[11px] text-amber-700 mt-1 font-medium">Free 2-Sign checks</p>
              </div>

              <div className="p-4 bg-rose-50 rounded-xl border border-rose-200">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-800 block mb-1">Find My Partner</span>
                <p className="text-2xl font-black font-mono text-rose-950">{stats.freeUsageStats.totalFindPartner}</p>
                <p className="text-[11px] text-rose-700 mt-1 font-medium">Matchmaking searches</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-300">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">Total Logs Count</span>
                <p className="text-2xl font-black font-mono text-slate-900">{stats.freeUsageStats.recentLogs.length}</p>
                <p className="text-[11px] text-slate-600 mt-1 font-medium">Recorded with location & timestamp</p>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={() => setFreeUsageTypeFilter('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all border ${
                    freeUsageTypeFilter === 'all' 
                      ? 'bg-slate-900 text-amber-400 border-amber-400 ring-2 ring-amber-400/30 shadow-md' 
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border-slate-800'
                  }`}
                >
                  All Types
                </button>
                <button
                  onClick={() => setFreeUsageTypeFilter('zodiac_compatibility')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all border ${
                    freeUsageTypeFilter === 'zodiac_compatibility' 
                      ? 'bg-slate-900 text-amber-400 border-amber-400 ring-2 ring-amber-400/30 shadow-md' 
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border-slate-800'
                  }`}
                >
                  Zodiac Compatibility
                </button>
                <button
                  onClick={() => setFreeUsageTypeFilter('find_partner')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all border ${
                    freeUsageTypeFilter === 'find_partner' 
                      ? 'bg-slate-900 text-rose-400 border-amber-400 ring-2 ring-amber-400/30 shadow-md' 
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border-slate-800'
                  }`}
                >
                  Find My Partner
                </button>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter by sign, location..."
                  value={freeUsageSearchQuery}
                  onChange={(e) => setFreeUsageSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-amber-500 bg-white font-medium"
                />
              </div>
            </div>

            {/* Free Usage Logs Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">Date & Time</th>
                    <th className="p-3.5">Feature Type</th>
                    <th className="p-3.5">Zodiac Sign(s)</th>
                    <th className="p-3.5">User Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.freeUsageStats.recentLogs
                    .filter(log => {
                      if (freeUsageTypeFilter !== 'all' && log.type !== freeUsageTypeFilter) return false;
                      if (!freeUsageSearchQuery) return true;
                      const q = freeUsageSearchQuery.toLowerCase();
                      return (
                        log.userSign.toLowerCase().includes(q) ||
                        (log.partnerSign && log.partnerSign.toLowerCase().includes(q)) ||
                        log.location.toLowerCase().includes(q) ||
                        log.date.includes(q)
                      );
                    })
                    .slice(0, 50)
                    .map((log) => (
                      <tr key={log.id} className="hover:bg-slate-800/80 transition-colors">
                        <td className="p-3.5 font-mono text-slate-300">
                          {new Date(log.createdAt).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short'
                          })}
                        </td>
                        <td className="p-3.5">
                          {log.type === 'zodiac_compatibility' ? (
                            <span className="px-2.5 py-1 bg-slate-900 text-amber-400 border border-slate-700 rounded-full font-extrabold text-[10px] shadow-sm">
                              Zodiac Compatibility
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 bg-slate-900 text-rose-400 border border-slate-700 rounded-full font-extrabold text-[10px] shadow-sm">
                              Find My Partner
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 font-bold text-slate-900">
                          {log.partnerSign ? (
                            <span>{log.userSign} + {log.partnerSign}</span>
                          ) : (
                            <span>{log.userSign}</span>
                          )}
                        </td>
                        <td className="p-3.5 text-slate-800 font-medium">
                          {log.location}
                        </td>
                      </tr>
                    ))}
                  {stats.freeUsageStats.recentLogs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-500 italic">
                        No free feature usage logged yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* Modal Pop-up for Free/Paid/All Kundlis Records */}
      <AnimatePresence>
        {kundliModalCategory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setKundliModalCategory(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-5 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                      kundliModalCategory === 'free' ? 'bg-slate-900 text-emerald-400 border-emerald-500/40' : 
                      kundliModalCategory === 'paid' ? 'bg-slate-900 text-amber-400 border-amber-500/40' : 'bg-slate-900 text-slate-200 border-slate-700'
                    }`}>
                      {kundliModalCategory === 'free' ? 'Free Kundlis' : kundliModalCategory === 'paid' ? 'Paid Kundlis' : 'All Kundlis'}
                    </span>
                    <h3 className="text-xl font-bold">
                      {kundliModalCategory === 'free' ? 'Free Kundlis Generation Records' : kundliModalCategory === 'paid' ? 'Paid Kundlis Generation Records' : 'All Kundlis Generation Records'}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Complete user log containing Date, Name, Email, Location, Order ID and Plan status.
                  </p>
                </div>

                <button
                  onClick={() => setKundliModalCategory(null)}
                  className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center text-xl transition-all"
                >
                  &times;
                </button>
              </div>

              {/* Modal Search Bar */}
              <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-96">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search name, email, location, order ID..."
                    value={kundliSearchQuery}
                    onChange={(e) => setKundliSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs text-white rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500 bg-slate-900 font-medium"
                  />
                </div>

                <div className="text-xs text-slate-300 font-bold">
                  Showing {
                    (kundliModalCategory === 'free' 
                      ? (stats?.freeKundlis || []) 
                      : kundliModalCategory === 'paid' 
                        ? (stats?.paidKundlis || []) 
                        : [...(stats?.freeKundlis || []), ...(stats?.paidKundlis || [])]
                    ).filter(item => {
                      if (!kundliSearchQuery) return true;
                      const q = kundliSearchQuery.toLowerCase();
                      return (
                        item.name.toLowerCase().includes(q) ||
                        item.email.toLowerCase().includes(q) ||
                        item.location.toLowerCase().includes(q) ||
                        item.orderId.toLowerCase().includes(q)
                      );
                    }).length
                  } records
                </div>
              </div>

              {/* Table Body */}
              <div className="p-4 overflow-y-auto flex-1 bg-slate-900">
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-300 uppercase tracking-wider text-[10px] font-bold border-b border-slate-800">
                      <tr>
                        <th className="p-3">Date & Time</th>
                        <th className="p-3">Username & Email</th>
                        <th className="p-3">Location</th>
                        <th className="p-3">Order ID & Plan</th>
                        <th className="p-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {(
                        kundliModalCategory === 'free' 
                          ? (stats?.freeKundlis || []) 
                          : kundliModalCategory === 'paid' 
                            ? (stats?.paidKundlis || []) 
                            : [...(stats?.freeKundlis || []), ...(stats?.paidKundlis || [])]
                      )
                        .filter(item => {
                          if (!kundliSearchQuery) return true;
                          const q = kundliSearchQuery.toLowerCase();
                          return (
                            item.name.toLowerCase().includes(q) ||
                            item.email.toLowerCase().includes(q) ||
                            item.location.toLowerCase().includes(q) ||
                            item.orderId.toLowerCase().includes(q)
                          );
                        })
                        .map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-800/80 transition-colors">
                            <td className="p-3 font-mono text-slate-300 whitespace-nowrap">
                              {new Date(item.createdAt).toLocaleString('en-IN', {
                                dateStyle: 'medium',
                                timeStyle: 'short'
                              })}
                            </td>
                            <td className="p-3">
                              <p className="font-bold text-white text-sm">{item.name}</p>
                              <p className="text-slate-400 font-mono text-[11px]">{item.email}</p>
                            </td>
                            <td className="p-3 text-slate-200 font-medium">
                              {item.location}
                            </td>
                            <td className="p-3">
                              <p className="font-mono font-extrabold text-amber-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-700 inline-block shadow-sm text-[11px]">{item.orderId}</p>
                              <p className="text-[10px] text-slate-400 capitalize font-medium mt-1">{item.plan}</p>
                            </td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => {
                                  setKundliModalCategory(null);
                                  selectOrderById(item.orderId);
                                }}
                                className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-amber-400 hover:text-amber-300 border border-slate-700 rounded-lg font-extrabold text-[11px] shadow-sm transition-all"
                              >
                                Select & Manage
                              </button>
                            </td>
                          </tr>
                        ))}

                      {(
                        kundliModalCategory === 'free' 
                          ? (stats?.freeKundlis || []) 
                          : kundliModalCategory === 'paid' 
                            ? (stats?.paidKundlis || []) 
                            : [...(stats?.freeKundlis || []), ...(stats?.paidKundlis || [])]
                      ).length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-slate-400 italic">
                            No records found for this category.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
                <button
                  onClick={() => setKundliModalCategory(null)}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-extrabold transition-all border border-slate-700 shadow-sm"
                >
                  Close Window
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Admin;
