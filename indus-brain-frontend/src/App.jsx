import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import ForceGraph2D from 'react-force-graph-2d';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line 
} from 'recharts';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Loader2,
  Sparkles,
  Clock,
  HardDrive,
  Send,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Info,
  ShieldAlert,
  TrendingUp,
  BarChart3,
  Activity,
  Wrench,
  FileCheck,
  Network,
  Settings,
  Home,
  Zap,
  AlertTriangle,
  CheckCircle,
  User,
  Bell,
  Search,
  Plus,
  MoreVertical,
  Download,
  FileDown,
  Shield,
  AlertOctagon
} from 'lucide-react';

function App() {
  // File Upload State
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const fileInputRef = useRef(null);

  // Chat State
  const [selectedFile, setSelectedFile] = useState("all");
  const [messages, setMessages] = useState([]);
  const [queryInput, setQueryInput] = useState("");
  const [querying, setQuerying] = useState(false);
  const [queryError, setQueryError] = useState(null);
  const [expandedSources, setExpandedSources] = useState({});
  const chatEndRef = useRef(null);

  // Compliance State
  const [complianceResults, setComplianceResults] = useState(null);
  const [checkingCompliance, setCheckingCompliance] = useState(false);
  const [complianceError, setComplianceError] = useState(null);
  const [showCompliance, setShowCompliance] = useState(false);

  // Dashboard State
  const [dashboardMetrics, setDashboardMetrics] = useState({
    documentsUploaded: 0,
    equipmentCount: 0,
    complianceAlerts: 0,
    maintenanceRisks: 0,
    maintenanceTasks: 0,
    safetyAlerts: 0,
    criticalEquipment: 0
  });
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [metricsError, setMetricsError] = useState(null);

  // Knowledge Graph State
  const [showKnowledgeGraph, setShowKnowledgeGraph] = useState(false);
  const [graphData, setGraphData] = useState({
    nodes: [
      { id: 'Pump P101', group: 'equipment', val: 20 },
      { id: 'Pump P102', group: 'equipment', val: 15 },
      { id: 'Valve V201', group: 'equipment', val: 12 },
      { id: 'Motor M301', group: 'equipment', val: 18 },
      { id: 'Maintenance Report', group: 'maintenance', val: 10 },
      { id: 'Bearing Failure', group: 'incident', val: 8 },
      { id: 'Oil Leakage', group: 'incident', val: 6 },
      { id: 'Inspection Log', group: 'inspection', val: 12 },
      { id: 'Safety SOP', group: 'safety', val: 14 },
      { id: 'Emergency Procedure', group: 'safety', val: 16 },
    ],
    links: [
      { source: 'Pump P101', target: 'Maintenance Report' },
      { source: 'Pump P101', target: 'Bearing Failure' },
      { source: 'Pump P101', target: 'Inspection Log' },
      { source: 'Pump P101', target: 'Safety SOP' },
      { source: 'Pump P102', target: 'Maintenance Report' },
      { source: 'Pump P102', target: 'Oil Leakage' },
      { source: 'Pump P102', target: 'Inspection Log' },
      { source: 'Valve V201', target: 'Maintenance Report' },
      { source: 'Valve V201', target: 'Inspection Log' },
      { source: 'Motor M301', target: 'Maintenance Report' },
      { source: 'Motor M301', target: 'Bearing Failure' },
      { source: 'Bearing Failure', target: 'Inspection Log' },
      { source: 'Oil Leakage', target: 'Inspection Log' },
      { source: 'Safety SOP', target: 'Emergency Procedure' },
      { source: 'Inspection Log', target: 'Safety SOP' },
    ]
  });

  // Sidebar State
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Toast Notification State
  const [toast, setToast] = useState(null);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Analytics Data State
  const [analyticsData, setAnalyticsData] = useState({
    documentTypes: [],
    riskDistribution: [],
    equipmentStatus: [],
    hasDocuments: false
  });
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  // AI Insight State
  const [aiInsight, setAiInsight] = useState({
    riskEquipment: '',
    frequentFailure: '',
    recommendation: '',
    confidence: 0
  });
  const [loadingInsight, setLoadingInsight] = useState(true);

  // System Status State
  const [systemStatus, setSystemStatus] = useState({
    ai: { name: '', status: '', healthy: false },
    database: { name: '', status: '', healthy: false },
    backend: { name: '', status: '', healthy: false },
    ocr: { name: '', status: '', healthy: false },
    documents: { count: 0, status: '' }
  });
  const [loadingStatus, setLoadingStatus] = useState(true);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Recent Activity Data (dynamic)
  const [recentActivities, setRecentActivities] = useState([
    { id: 1, action: 'Document uploaded', item: 'Pump P101 Manual.pdf', time: '2 min ago', icon: 'upload', color: 'blue' },
    { id: 2, action: 'Compliance check completed', item: 'Safety SOP.pdf', time: '15 min ago', icon: 'shield', color: 'green' },
    { id: 3, action: 'Maintenance analysis', item: 'Pump P102', time: '1 hour ago', icon: 'wrench', color: 'orange' },
    { id: 4, action: 'Knowledge graph updated', item: 'Equipment relations', time: '2 hours ago', icon: 'network', color: 'purple' },
  ]);

  // Add activity to recent activities
  const addActivity = (action, item, icon, color) => {
    const newActivity = {
      id: Date.now(),
      action,
      item,
      time: 'Just now',
      icon,
      color
    };
    setRecentActivities(prev => [newActivity, ...prev].slice(0, 5));
  };

  // Notifications Data
  const notifications = [
    { id: 1, title: 'Critical Alert', message: 'Pump P101 bearing temperature elevated', time: '5 min ago', type: 'critical' },
    { id: 2, title: 'Compliance Issue', message: 'Missing safety documentation for Valve V201', time: '1 hour ago', type: 'warning' },
    { id: 3, title: 'Maintenance Due', message: 'Compressor C201 scheduled maintenance in 3 days', time: '2 hours ago', type: 'info' },
  ];

  // Auto-scroll chat to bottom when messages update
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Fetch dashboard metrics from backend
  const fetchDashboardMetrics = async () => {
    setLoadingMetrics(true);
    setMetricsError(null);
    try {
      const response = await axios.get('http://127.0.0.1:8000/dashboard-stats');
      setDashboardMetrics(response.data);
    } catch (error) {
      console.error('Error fetching dashboard metrics:', error);
      setMetricsError('Failed to load dashboard metrics');
      // Set fallback values
      setDashboardMetrics({
        documentsUploaded: 0,
        equipmentCount: 0,
        complianceAlerts: 0,
        maintenanceRisks: 0,
        maintenanceTasks: 0,
        safetyAlerts: 0,
        criticalEquipment: 0
      });
    } finally {
      setLoadingMetrics(false);
    }
  };

  // Fetch metrics on component mount and after file upload
  useEffect(() => {
    fetchDashboardMetrics();
  }, []);

  // Refresh metrics after document upload
  useEffect(() => {
    if (uploadSuccess) {
      fetchDashboardMetrics();
    }
  }, [uploadSuccess]);

  // Global search function
  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults(null);
      setShowSearchResults(false);
      return;
    }

    setSearchLoading(true);
    setShowSearchResults(true);
    try {
      const response = await axios.post('http://127.0.0.1:8000/search', {
        query: query
      });
      setSearchResults(response.data);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults({ documents: [], equipment: [], maintenance: [], compliance: [] });
    } finally {
      setSearchLoading(false);
    }
  };

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery) {
        handleSearch(searchQuery);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Highlight matching text
  const highlightText = (text, query) => {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark class="bg-yellow-500/30 text-yellow-300 px-1 rounded">$1</mark>');
  };

  // Fetch analytics data from backend
  const fetchAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const response = await axios.get('http://127.0.0.1:8000/analytics');
      setAnalyticsData(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      // Set fallback data
      setAnalyticsData({
        documentTypes: [
          { name: 'Manuals', value: 0, color: '#3b82f6' },
          { name: 'SOPs', value: 0, color: '#8b5cf6' },
          { name: 'Reports', value: 0, color: '#10b981' },
          { name: 'Checklists', value: 0, color: '#f59e0b' }
        ],
        riskDistribution: [
          { name: 'Critical', value: 0, color: '#ef4444' },
          { name: 'High', value: 0, color: '#f97316' },
          { name: 'Medium', value: 0, color: '#eab308' },
          { name: 'Low', value: 0, color: '#22c55e' }
        ],
        equipmentStatus: [],
        hasDocuments: false
      });
    } finally {
      setLoadingAnalytics(false);
    }
  };

  // Fetch analytics on component mount and after file upload
  useEffect(() => {
    fetchAnalytics();
  }, []);

  useEffect(() => {
    if (uploadSuccess) {
      fetchAnalytics();
    }
  }, [uploadSuccess]);

  // Fetch AI insight
  const fetchAiInsight = async () => {
    setLoadingInsight(true);
    try {
      const response = await axios.get('http://127.0.0.1:8000/ai-insight');
      setAiInsight(response.data);
    } catch (error) {
      console.error('Error fetching AI insight:', error);
    } finally {
      setLoadingInsight(false);
    }
  };

  // Fetch AI insight on component mount and after file upload
  useEffect(() => {
    fetchAiInsight();
  }, []);

  useEffect(() => {
    if (uploadSuccess) {
      fetchAiInsight();
    }
  }, [uploadSuccess]);

  // Fetch system status
  const fetchSystemStatus = async () => {
    setLoadingStatus(true);
    try {
      const response = await axios.get('http://127.0.0.1:8000/system-status');
      setSystemStatus(response.data);
    } catch (error) {
      console.error('Error fetching system status:', error);
    } finally {
      setLoadingStatus(false);
    }
  };

  // Fetch system status on component mount
  useEffect(() => {
    fetchSystemStatus();
    // Refresh every 30 seconds
    const interval = setInterval(fetchSystemStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  // Drag handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  const handleFile = async (file) => {
    setUploadError(null);
    setUploadSuccess(false);

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setUploadError("Invalid file type. Please upload a PDF file.");
      return;
    }

    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      setUploadError("File is too large. Maximum size is 50MB.");
      return;
    }

    setUploading(true);
    setUploadProgress(10);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 85) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 15;
        });
      }, 150);

      const response = await fetch("http://localhost:8000/upload", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Upload failed. Please try again.");
      }

      const result = await response.json();
      setUploadProgress(100);
      
      setTimeout(() => {
        setUploadSuccess(true);
        setUploading(false);
        
        // Add to file history
        const fileInfo = {
          id: Date.now().toString(),
          name: result.filename,
          size: formatBytes(file.size),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setUploadedFiles((prev) => [fileInfo, ...prev]);
        
        // Update dashboard metrics
        setDashboardMetrics(prev => ({
          ...prev,
          documentsUploaded: prev.documentsUploaded + 1
        }));
        
        // Auto-select the newly uploaded file in the dropdown
        setSelectedFile(result.filename);
      }, 400);

    } catch (err) {
      console.error(err);
      setUploadError(err.message || "An unexpected error occurred during upload.");
      setUploading(false);
    }
  };

  const removeFile = (id, name) => {
    setUploadedFiles((prev) => prev.filter((file) => file.id !== id));
    if (selectedFile === name) {
      setSelectedFile("all");
    }
  };

  const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  // Chat/Query handlers
  const handleQuerySubmit = async (e) => {
    e?.preventDefault();
    if (!queryInput.trim() || querying) return;

    setQueryError(null);
    const userMessageText = queryInput.trim();
    setQueryInput("");

    // Append user message
    const userMsgId = Date.now().toString();
    const userMsg = {
      id: userMsgId,
      role: 'user',
      content: userMessageText,
    };
    setMessages((prev) => [...prev, userMsg]);
    setQuerying(true);

    try {
      const response = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: userMessageText,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Query failed. Please try again.");
      }

      const result = await response.json();
      
      // Append AI response
      const aiMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.answer,
        sources: result.sources || []
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      setQueryError(err.message || "Unable to retrieve response from server.");
      // Append error message directly in chat logs
      const errorMsg = {
        id: (Date.now() + 1).toString(),
        role: 'error',
        content: err.message || "An error occurred while fetching the answer.",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setQuerying(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setQueryInput(suggestion);
  };

  const toggleSources = (msgId) => {
    setExpandedSources((prev) => ({
      ...prev,
      [msgId]: !prev[msgId]
    }));
  };

  const handleComplianceCheck = async (filename) => {
    setComplianceError(null);
    setCheckingCompliance(true);
    setShowCompliance(true);

    try {
      const response = await fetch("http://localhost:8000/compliance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ filename }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Compliance check failed.");
      }

      const result = await response.json();
      setComplianceResults(result);
      
      // Update dashboard metrics based on compliance results
      if (result.issues && result.issues.length > 0) {
        setDashboardMetrics(prev => ({
          ...prev,
          complianceAlerts: result.issues.length
        }));
      }
    } catch (err) {
      console.error(err);
      setComplianceError(err.message || "An error occurred during compliance check.");
    } finally {
      setCheckingCompliance(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-slate-900/80 backdrop-blur-sm border-r border-slate-700 transition-all duration-300 flex flex-col`}>
        {/* Logo */}
        <div className="p-4 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 rounded-full blur-lg opacity-50 animate-pulse"></div>
              <div className="relative w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="text-lg font-bold text-white tracking-tight">Indus Brain</h1>
                <p className="text-xs text-blue-400">Enterprise AI Platform</p>
              </div>
            )}
          </div>
        </div>

        {/* Profile Section */}
        {sidebarOpen && (
          <div className="p-4 border-b border-slate-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">Industrial Team</p>
                <p className="text-xs text-slate-400">Admin Account</p>
              </div>
              <button className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'dashboard' 
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Home className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="font-medium">Dashboard</span>}
          </button>

          <button
            onClick={() => setActiveTab('documents')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'documents' 
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <FileText className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="font-medium">Documents</span>}
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'chat' 
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <MessageSquare className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="font-medium">AI Chat</span>}
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'analytics' 
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <BarChart3 className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="font-medium">Analytics</span>}
          </button>

          <button
            onClick={() => setActiveTab('knowledge-graph')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'knowledge-graph' 
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Network className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="font-medium">Knowledge Graph</span>}
          </button>
        </nav>

        {/* Toggle Button */}
        <div className="p-4 border-t border-slate-700">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-all"
          >
            <Settings className="w-5 h-5" />
            {sidebarOpen && <span className="text-sm">Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-white tracking-tight capitalize">
                  {activeTab.replace('-', ' ')}
                </h1>
                <p className="text-sm text-slate-400">AI-Powered Industrial Document Intelligence</p>
              </div>
              <div className="flex items-center gap-3">
                {/* Search Bar */}
                <div className="relative hidden md:block">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search documents, equipment..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
                  />

                  {/* Search Results Dropdown */}
                  {showSearchResults && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-50 max-h-96 overflow-y-auto">
                      {searchLoading ? (
                        <div className="p-4 flex items-center justify-center">
                          <Loader2 className="w-5 h-5 text-blue-400 animate-spin mr-2" />
                          <span className="text-sm text-slate-400">Searching...</span>
                        </div>
                      ) : searchResults ? (
                        <>
                          {/* Documents Section */}
                          {searchResults.documents.length > 0 && (
                            <div className="p-3 border-b border-slate-700">
                              <h4 className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Documents</h4>
                              {searchResults.documents.map((doc, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center gap-2 p-2 hover:bg-slate-700 rounded-lg cursor-pointer transition-colors"
                                  dangerouslySetInnerHTML={{ __html: highlightText(doc.name, searchQuery) }}
                                />
                              ))}
                            </div>
                          )}

                          {/* Equipment Section */}
                          {searchResults.equipment.length > 0 && (
                            <div className="p-3 border-b border-slate-700">
                              <h4 className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Equipment</h4>
                              {searchResults.equipment.map((eq, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center gap-2 p-2 hover:bg-slate-700 rounded-lg cursor-pointer transition-colors"
                                  dangerouslySetInnerHTML={{ __html: highlightText(eq.name, searchQuery) }}
                                />
                              ))}
                            </div>
                          )}

                          {/* Maintenance Section */}
                          {searchResults.maintenance.length > 0 && (
                            <div className="p-3 border-b border-slate-700">
                              <h4 className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Maintenance Reports</h4>
                              {searchResults.maintenance.map((maint, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center gap-2 p-2 hover:bg-slate-700 rounded-lg cursor-pointer transition-colors"
                                  dangerouslySetInnerHTML={{ __html: highlightText(maint.name, searchQuery) }}
                                />
                              ))}
                            </div>
                          )}

                          {/* Compliance Section */}
                          {searchResults.compliance.length > 0 && (
                            <div className="p-3">
                              <h4 className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Compliance Reports</h4>
                              {searchResults.compliance.map((comp, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center gap-2 p-2 hover:bg-slate-700 rounded-lg cursor-pointer transition-colors"
                                  dangerouslySetInnerHTML={{ __html: highlightText(comp.name, searchQuery) }}
                                />
                              ))}
                            </div>
                          )}

                          {/* No Results */}
                          {!searchResults.documents.length &&
                           !searchResults.equipment.length &&
                           !searchResults.maintenance.length &&
                           !searchResults.compliance.length && (
                            <div className="p-4 text-center">
                              <p className="text-sm text-slate-400">No results found</p>
                            </div>
                          )}
                        </>
                      ) : null}
                    </div>
                  )}
                </div>
                
                {/* Notifications */}
                <button className="relative p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
                
                {/* System Status */}
                <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/30 rounded-full">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-xs text-green-400 font-medium">Online</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Dashboard View */}
          {activeTab === 'dashboard' && (
            <>
              {/* Dashboard Metrics */}
              {metricsError && (
                <div className="mb-8 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                  <p className="text-sm text-red-400">{metricsError}</p>
                  <button
                    onClick={fetchDashboardMetrics}
                    className="mt-2 text-sm text-red-400 hover:text-red-300 underline"
                  >
                    Retry
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {loadingMetrics ? (
                  // Loading Skeletons
                  <>
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div key={i} className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm">
                        <div className="flex items-center justify-between mb-2">
                          <div className="w-5 h-5 bg-slate-700 rounded animate-pulse"></div>
                          <div className="w-12 h-3 bg-slate-700 rounded animate-pulse"></div>
                        </div>
                        <div className="w-20 h-8 bg-slate-700 rounded animate-pulse mb-2"></div>
                        <div className="w-32 h-4 bg-slate-700 rounded animate-pulse"></div>
                      </div>
                    ))}
                  </>
                ) : (
                  <>
                    <div
                      onClick={() => setActiveTab('documents')}
                      className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/30 rounded-xl p-6 backdrop-blur-sm hover-lift cursor-pointer transition-all hover:scale-105"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <FileText className="w-5 h-5 text-blue-400" />
                        <span className="text-xs text-slate-400">Total</span>
                      </div>
                      <p className="text-3xl font-bold text-white">{dashboardMetrics.documentsUploaded}</p>
                      <p className="text-sm text-slate-400">Documents Uploaded</p>
                    </div>

                    <div
                      onClick={() => setActiveTab('knowledge-graph')}
                      className="bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/30 rounded-xl p-6 backdrop-blur-sm hover-lift cursor-pointer transition-all hover:scale-105"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <Activity className="w-5 h-5 text-green-400" />
                        <span className="text-xs text-slate-400">Active</span>
                      </div>
                      <p className="text-3xl font-bold text-white">{dashboardMetrics.equipmentCount}</p>
                      <p className="text-sm text-slate-400">Equipment</p>
                    </div>

                    <div
                      onClick={() => setActiveTab('documents')}
                      className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 border border-orange-500/30 rounded-xl p-6 backdrop-blur-sm hover-lift cursor-pointer transition-all hover:scale-105"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <ShieldAlert className="w-5 h-5 text-orange-400" />
                        <span className="text-xs text-slate-400">Alerts</span>
                      </div>
                      <p className="text-3xl font-bold text-white">{dashboardMetrics.complianceAlerts}</p>
                      <p className="text-sm text-slate-400">Compliance Issues</p>
                    </div>

                    <div
                      onClick={() => setActiveTab('knowledge-graph')}
                      className="bg-gradient-to-br from-red-500/10 to-red-600/5 border border-red-500/30 rounded-xl p-6 backdrop-blur-sm hover-lift cursor-pointer transition-all hover:scale-105"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <AlertOctagon className="w-5 h-5 text-red-400" />
                        <span className="text-xs text-slate-400">Critical</span>
                      </div>
                      <p className="text-3xl font-bold text-white">{dashboardMetrics.criticalEquipment}</p>
                      <p className="text-sm text-slate-400">Critical Equipment</p>
                    </div>

                    <div
                      onClick={() => setActiveTab('chat')}
                      className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/30 rounded-xl p-6 backdrop-blur-sm hover-lift cursor-pointer transition-all hover:scale-105"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <Wrench className="w-5 h-5 text-purple-400" />
                        <span className="text-xs text-slate-400">Tasks</span>
                      </div>
                      <p className="text-3xl font-bold text-white">{dashboardMetrics.maintenanceTasks}</p>
                      <p className="text-sm text-slate-400">Maintenance Tasks</p>
                    </div>

                    <div
                      onClick={() => setActiveTab('documents')}
                      className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border border-yellow-500/30 rounded-xl p-6 backdrop-blur-sm hover-lift cursor-pointer transition-all hover:scale-105"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <AlertTriangle className="w-5 h-5 text-yellow-400" />
                        <span className="text-xs text-slate-400">Safety</span>
                      </div>
                      <p className="text-3xl font-bold text-white">{dashboardMetrics.safetyAlerts}</p>
                      <p className="text-sm text-slate-400">Safety Alerts</p>
                    </div>
                  </>
                )}
              </div>

              {/* AI Insight Card */}
              <div className="mb-8 bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-xl p-6 backdrop-blur-sm">
                <div className="flex items-center gap-3 mb-4">
                  <Sparkles className="w-6 h-6 text-purple-400" />
                  <h3 className="text-lg font-semibold text-white">Today's AI Insight</h3>
                </div>
                {loadingInsight ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />
                    <span className="text-sm text-slate-400">Analyzing data...</span>
                  </div>
                ) : aiInsight.confidence > 0 ? (
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <AlertOctagon className="w-5 h-5 text-red-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-slate-300">Highest Risk Equipment</p>
                        <p className="text-base font-semibold text-white">{aiInsight.riskEquipment}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-orange-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-slate-300">Most Frequent Failure</p>
                        <p className="text-base font-semibold text-white">{aiInsight.frequentFailure}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-slate-300">Recommendation</p>
                        <p className="text-base font-semibold text-white">{aiInsight.recommendation}</p>
                      </div>
                    </div>
                    <div className="pt-3 border-t border-purple-500/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-slate-400">Confidence Score</span>
                        <span className="text-sm font-semibold text-purple-400">{aiInsight.confidence}%</span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${aiInsight.confidence}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">Upload documents to enable AI insights</p>
                )}
              </div>

              {/* Quick Actions */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <button
                    onClick={() => setActiveTab('documents')}
                    className="flex flex-col items-center gap-3 p-4 bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/30 rounded-xl hover:bg-blue-500/20 transition-all hover-lift"
                  >
                    <UploadCloud className="w-8 h-8 text-blue-400" />
                    <span className="text-sm text-white font-medium">Upload Document</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('chat')}
                    className="flex flex-col items-center gap-3 p-4 bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/30 rounded-xl hover:bg-purple-500/20 transition-all hover-lift"
                  >
                    <MessageSquare className="w-8 h-8 text-purple-400" />
                    <span className="text-sm text-white font-medium">Ask AI</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('documents')}
                    className="flex flex-col items-center gap-3 p-4 bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/30 rounded-xl hover:bg-green-500/20 transition-all hover-lift"
                  >
                    <ShieldAlert className="w-8 h-8 text-green-400" />
                    <span className="text-sm text-white font-medium">Compliance Check</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('knowledge-graph')}
                    className="flex flex-col items-center gap-3 p-4 bg-gradient-to-br from-orange-500/10 to-orange-600/5 border border-orange-500/30 rounded-xl hover:bg-orange-500/20 transition-all hover-lift"
                  >
                    <Network className="w-8 h-8 text-orange-400" />
                    <span className="text-sm text-white font-medium">Knowledge Graph</span>
                  </button>
                </div>
              </div>

              {/* Analytics Charts */}
              {!analyticsData.hasDocuments && (
                <div className="mb-8 p-8 bg-slate-800/50 border border-slate-700 rounded-xl text-center">
                  <UploadCloud className="w-16 h-16 text-slate-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No documents uploaded yet</h3>
                  <p className="text-slate-400 mb-4">Upload your first document to start analysis and see real-time analytics</p>
                  <button
                    onClick={() => setActiveTab('documents')}
                    className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                  >
                    Upload Document
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Document Types Chart */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm">
                  <h3 className="text-lg font-semibold text-white mb-4">Document Types</h3>
                  {loadingAnalytics ? (
                    <div className="h-48 flex items-center justify-center">
                      <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
                    </div>
                  ) : analyticsData.documentTypes.length > 0 ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={analyticsData.documentTypes}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {analyticsData.documentTypes.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-slate-400 text-center py-8">No data available</p>
                  )}
                </div>

                {/* Risk Distribution Chart */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm">
                  <h3 className="text-lg font-semibold text-white mb-4">Risk Distribution</h3>
                  {loadingAnalytics ? (
                    <div className="h-48 flex items-center justify-center">
                      <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
                    </div>
                  ) : analyticsData.riskDistribution.length > 0 ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={analyticsData.riskDistribution}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="name" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                          {analyticsData.riskDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-slate-400 text-center py-8">No data available</p>
                  )}
                </div>
              </div>

              {/* Equipment Health Chart */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm mb-8">
                <h3 className="text-lg font-semibold text-white mb-4">Equipment Health</h3>
                {loadingAnalytics ? (
                  <div className="h-56 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
                  </div>
                ) : analyticsData.equipmentStatus.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={analyticsData.equipmentStatus}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="name" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" domain={[0, 100]} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="health"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        dot={{ fill: '#3b82f6', r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-slate-400 text-center py-8">No equipment data available</p>
                )}
              </div>

              {/* Recent Activity & Notifications */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Recent Activity */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
                    <button className="text-sm text-blue-400 hover:text-blue-300">View All</button>
                  </div>
                  <div className="space-y-3">
                    {recentActivities.map((activity) => (
                      <div key={activity.id} className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-lg">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          activity.color === 'blue' ? 'bg-blue-500/20' :
                          activity.color === 'green' ? 'bg-green-500/20' :
                          activity.color === 'orange' ? 'bg-orange-500/20' :
                          'bg-purple-500/20'
                        }`}>
                          {activity.icon === 'upload' && <UploadCloud className="w-4 h-4 text-blue-400" />}
                          {activity.icon === 'shield' && <Shield className="w-4 h-4 text-green-400" />}
                          {activity.icon === 'wrench' && <Wrench className="w-4 h-4 text-orange-400" />}
                          {activity.icon === 'network' && <Network className="w-4 h-4 text-purple-400" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white">{activity.action}</p>
                          <p className="text-xs text-slate-400 truncate">{activity.item}</p>
                        </div>
                        <span className="text-xs text-slate-500">{activity.time}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notifications */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">Notifications</h3>
                    <button className="text-sm text-blue-400 hover:text-blue-300">Mark All Read</button>
                  </div>
                  <div className="space-y-3">
                    {notifications.map((notification) => (
                      <div key={notification.id} className={`p-3 rounded-lg border-l-4 ${
                        notification.type === 'critical' ? 'bg-red-500/10 border-red-500' :
                        notification.type === 'warning' ? 'bg-orange-500/10 border-orange-500' :
                        'bg-blue-500/10 border-blue-500'
                      }`}>
                        <div className="flex items-start gap-3">
                          {notification.type === 'critical' && <AlertOctagon className="w-5 h-5 text-red-400 flex-shrink-0" />}
                          {notification.type === 'warning' && <AlertTriangle className="w-5 h-5 text-orange-400 flex-shrink-0" />}
                          {notification.type === 'info' && <Info className="w-5 h-5 text-blue-400 flex-shrink-0" />}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white">{notification.title}</p>
                            <p className="text-xs text-slate-400 mt-1">{notification.message}</p>
                            <span className="text-xs text-slate-500 mt-2 block">{notification.time}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* System Status */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm">
                <div className="flex items-center gap-3 mb-4">
                  <Activity className="w-6 h-6 text-green-400" />
                  <h3 className="text-lg font-semibold text-white">System Status</h3>
                </div>
                {loadingStatus ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 text-green-400 animate-spin" />
                    <span className="text-sm text-slate-400">Checking system health...</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${systemStatus.ai.healthy ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                      <div>
                        <p className="text-xs text-slate-400">{systemStatus.ai.name}</p>
                        <p className="text-sm font-medium text-white capitalize">{systemStatus.ai.status}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${systemStatus.database.healthy ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                      <div>
                        <p className="text-xs text-slate-400">{systemStatus.database.name}</p>
                        <p className="text-sm font-medium text-white capitalize">{systemStatus.database.status}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${systemStatus.backend.healthy ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                      <div>
                        <p className="text-xs text-slate-400">{systemStatus.backend.name}</p>
                        <p className="text-sm font-medium text-white capitalize">{systemStatus.backend.status}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${systemStatus.ocr.healthy ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                      <div>
                        <p className="text-xs text-slate-400">{systemStatus.ocr.name}</p>
                        <p className="text-sm font-medium text-white capitalize">{systemStatus.ocr.status}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Documents View */}
          {activeTab === 'documents' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Upload Card */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <HardDrive className="w-5 h-5 text-industrial-400" />
                    <div>
                      <h2 className="text-lg font-semibold text-white">Upload Document</h2>
                      <p className="text-xs text-slate-400">PDF files only</p>
                    </div>
                  </div>

                  <div 
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-all cursor-pointer
                      ${dragActive ? 'border-industrial-500 bg-industrial-500/10' : 'border-slate-600 hover:border-slate-500'}
                      ${uploading ? 'pointer-events-none opacity-60' : ''}`}
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={onButtonClick}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      accept=".pdf"
                      onChange={handleFileChange}
                      disabled={uploading}
                    />

                    {uploading ? (
                      <div className="space-y-3">
                        <Loader2 className="w-8 h-8 text-industrial-400 animate-spin mx-auto" />
                        <p className="text-sm text-slate-300">Uploading and processing...</p>
                        <div className="w-full bg-slate-700 rounded-full h-2">
                          <div className="bg-industrial-500 h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
                        </div>
                        <p className="text-xs text-slate-400">{uploadProgress}%</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <UploadCloud className="w-10 h-10 text-slate-500 mx-auto" />
                    <p className="text-sm text-slate-300">Drag & drop PDF here</p>
                    <p className="text-xs text-slate-500">or click to browse</p>
                    <p className="text-xs text-slate-600">Max 50MB</p>
                  </div>
                )}
              </div>

              {uploadError && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-red-400">Upload Failed</p>
                    <p className="text-xs text-red-300">{uploadError}</p>
                  </div>
                </div>
              )}

              {uploadSuccess && (
                <div className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-green-400">Success</p>
                    <p className="text-xs text-green-300">Document ingested and ready</p>
                  </div>
                </div>
              )}
            </div>

            {/* Document History */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-industrial-400" />
                  <div>
                    <h2 className="text-lg font-semibold text-white">Uploaded Documents</h2>
                    <p className="text-xs text-slate-400">Session history</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowKnowledgeGraph(!showKnowledgeGraph)}
                  className="p-2 text-slate-400 hover:text-industrial-400 hover:bg-industrial-500/10 rounded-lg transition-colors"
                  title="View Knowledge Graph"
                >
                  <Network className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                {uploadedFiles.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">No documents uploaded</p>
                  </div>
                ) : (
                  uploadedFiles.map((file) => (
                    <div key={file.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg group">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <FileText className="w-4 h-4 text-industrial-400 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-white truncate" title={file.name}>{file.name}</p>
                          <p className="text-xs text-slate-400">{file.size} • {file.time}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded">Ready</span>
                        <button 
                          className="p-1.5 text-slate-400 hover:text-industrial-400 hover:bg-industrial-500/10 rounded transition-colors"
                          onClick={() => handleComplianceCheck(file.name)}
                          title="Check compliance"
                        >
                          <ShieldAlert className="w-4 h-4" />
                        </button>
                        <button 
                          className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                          onClick={() => removeFile(file.id, file.name)}
                          title="Remove document"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Compliance Results */}
            {showCompliance && (
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <ShieldAlert className="w-5 h-5 text-industrial-400" />
                    <div>
                      <h2 className="text-lg font-semibold text-white">Compliance Analysis</h2>
                      <p className="text-xs text-slate-400">Safety & compliance check results</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowCompliance(false)}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    ✕
                  </button>
                </div>

                {checkingCompliance ? (
                  <div className="text-center py-8">
                    <Loader2 className="w-8 h-8 text-industrial-400 animate-spin mx-auto mb-2" />
                    <p className="text-sm text-slate-300">Analyzing document compliance...</p>
                  </div>
                ) : complianceError ? (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                    <p className="text-sm text-red-400">{complianceError}</p>
                  </div>
                ) : complianceResults ? (
                  <div className="space-y-4">
                    {/* Compliance Score */}
                    <div className="p-4 bg-slate-700/50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-white">Overall Compliance Score</span>
                        <span className={`text-2xl font-bold ${
                          complianceResults.compliance_score >= 80 ? 'text-green-400' :
                          complianceResults.compliance_score >= 60 ? 'text-yellow-400' :
                          'text-red-400'
                        }`}>
                          {complianceResults.compliance_score}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-600 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all ${
                            complianceResults.compliance_score >= 80 ? 'bg-green-500' :
                            complianceResults.compliance_score >= 60 ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}
                          style={{ width: `${complianceResults.compliance_score}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Severity Breakdown */}
                    <div className="p-4 bg-slate-700/50 rounded-lg">
                      <h3 className="text-sm font-medium text-white mb-3">Issue Severity</h3>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex items-center justify-between p-2 bg-red-500/10 rounded">
                          <span className="text-xs text-red-400">Critical</span>
                          <span className="text-sm font-bold text-red-400">{complianceResults.severity_breakdown?.critical || 0}</span>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-orange-500/10 rounded">
                          <span className="text-xs text-orange-400">High</span>
                          <span className="text-sm font-bold text-orange-400">{complianceResults.severity_breakdown?.high || 0}</span>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-yellow-500/10 rounded">
                          <span className="text-xs text-yellow-400">Medium</span>
                          <span className="text-sm font-bold text-yellow-400">{complianceResults.severity_breakdown?.medium || 0}</span>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-blue-500/10 rounded">
                          <span className="text-xs text-blue-400">Low</span>
                          <span className="text-sm font-bold text-blue-400">{complianceResults.severity_breakdown?.low || 0}</span>
                        </div>
                      </div>
                    </div>

                    {/* Issues List */}
                    {complianceResults.issues && complianceResults.issues.length > 0 && (
                      <div className="p-4 bg-slate-700/50 rounded-lg">
                        <h3 className="text-sm font-medium text-white mb-3">Identified Issues</h3>
                        <div className="space-y-2">
                          {complianceResults.issues.map((issue, idx) => (
                            <div key={idx} className="p-3 bg-slate-800 rounded border-l-2 ${
                              issue.severity === 'CRITICAL' ? 'border-red-500' :
                              issue.severity === 'HIGH' ? 'border-orange-500' :
                              issue.severity === 'MEDIUM' ? 'border-yellow-500' :
                              'border-blue-500'
                            }">
                              <div className="flex items-start justify-between mb-1">
                                <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                                  issue.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-400' :
                                  issue.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-400' :
                                  issue.severity === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400' :
                                  'bg-blue-500/20 text-blue-400'
                                }`}>
                                  {issue.severity}
                                </span>
                                <span className="text-xs text-slate-400">{issue.category}</span>
                              </div>
                              <p className="text-sm text-white mb-1">{issue.description}</p>
                              {issue.location && (
                                <p className="text-xs text-slate-400">Location: {issue.location}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Recommendations */}
                    {complianceResults.recommendations && complianceResults.recommendations.length > 0 && (
                      <div className="p-4 bg-slate-700/50 rounded-lg">
                        <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4" />
                          Recommendations
                        </h3>
                        <div className="space-y-2">
                          {complianceResults.recommendations.map((rec, idx) => (
                            <div key={idx} className="p-3 bg-slate-800 rounded">
                              <div className="flex items-center gap-2 mb-1">
                                <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                                  rec.priority === 'CRITICAL' ? 'bg-red-500/20 text-red-400' :
                                  rec.priority === 'HIGH' ? 'bg-orange-500/20 text-orange-400' :
                                  rec.priority === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400' :
                                  'bg-blue-500/20 text-blue-400'
                                }`}>
                                  {rec.priority}
                                </span>
                                <span className="text-xs text-slate-400">{rec.timeline}</span>
                              </div>
                              <p className="text-sm text-white">{rec.action}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Summary */}
                    {complianceResults.summary && (
                      <div className="p-4 bg-slate-700/50 rounded-lg">
                        <h3 className="text-sm font-medium text-white mb-2">Summary</h3>
                        <p className="text-sm text-slate-300">{complianceResults.summary}</p>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            )}

            {/* Knowledge Graph */}
            {showKnowledgeGraph && (
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Network className="w-5 h-5 text-industrial-400" />
                    <div>
                      <h2 className="text-lg font-semibold text-white">Knowledge Graph</h2>
                      <p className="text-xs text-slate-400">Equipment, maintenance, and safety relationships</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowKnowledgeGraph(false)}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    ✕
                  </button>
                </div>
                <div className="bg-slate-900 rounded-lg" style={{ height: '400px' }}>
                  <ForceGraph2D
                    graphData={graphData}
                    nodeAutoColorBy="group"
                    nodeCanvasObject={(node, ctx, globalScale) => {
                      const label = node.id;
                      const fontSize = 12/globalScale;
                      ctx.font = `${fontSize}px Sans-Serif`;
                      ctx.fillStyle = node.group === 'equipment' ? '#60a5fa' :
                                      node.group === 'maintenance' ? '#34d399' :
                                      node.group === 'incident' ? '#f87171' :
                                      node.group === 'inspection' ? '#fbbf24' :
                                      node.group === 'safety' ? '#a78bfa' : '#94a3b8';
                      ctx.beginPath();
                      ctx.arc(node.x, node.y, node.val, 0, 2 * Math.PI, false);
                      ctx.fill();
                      ctx.fillStyle = '#ffffff';
                      ctx.textAlign = 'center';
                      ctx.textBaseline = 'middle';
                      ctx.fillText(label, node.x, node.y + node.val + 5);
                    }}
                    linkDirectionalArrowLength={3}
                    linkDirectionalArrowRelPos={1}
                    width={600}
                    height={400}
                  />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-400"></div>
                    <span className="text-slate-400">Equipment</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                    <span className="text-slate-400">Maintenance</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <span className="text-slate-400">Incident</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                    <span className="text-slate-400">Inspection</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-purple-400"></div>
                    <span className="text-slate-400">Safety</span>
                  </div>
                </div>
              </div>
            )}
              </div>
            </div>
          )}

          {/* Chat View */}
          {activeTab === 'chat' && (
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl backdrop-blur-sm h-[calc(100vh-200px)] flex flex-col">
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-5 h-5 text-industrial-400" />
                  <div>
                    <h2 className="text-lg font-semibold text-white">Interactive Q&A</h2>
                    <p className="text-xs text-slate-400">Ask questions about your documents</p>
                  </div>
                </div>
                
                <select 
                  value={selectedFile}
                  onChange={(e) => setSelectedFile(e.target.value)}
                  className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg px-3 py-2 focus:ring-2 focus:ring-industrial-500 focus:border-transparent"
                >
                  <option value="all">All Documents</option>
                  {uploadedFiles.map((file) => (
                    <option key={file.id} value={file.name}>{file.name}</option>
                  ))}
                </select>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <Sparkles className="w-12 h-12 text-industrial-400 mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">Ask Indus Brain</h3>
                    <p className="text-slate-400 mb-6">Upload a document and start asking questions</p>
                    
                    <div className="flex flex-wrap gap-2 justify-center">
                      {[
                        "Summarize the document",
                        "What are the key findings?",
                        "Extract all metrics and data"
                      ].map((suggestion) => (
                        <button
                          key={suggestion}
                          onClick={() => handleSuggestionClick(suggestion)}
                          disabled={uploadedFiles.length === 0}
                          className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>

                    {uploadedFiles.length === 0 && (
                      <div className="mt-6 p-3 bg-industrial-500/10 border border-industrial-500/30 rounded-lg flex items-center gap-2">
                        <Info className="w-4 h-4 text-industrial-400" />
                        <p className="text-sm text-industrial-300">Upload a PDF to activate chat</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map((msg) => (
                      <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-4 rounded-lg ${
                          msg.role === 'user' 
                            ? 'bg-industrial-600 text-white' 
                            : msg.role === 'error'
                            ? 'bg-red-500/20 border border-red-500/30 text-red-300'
                            : 'bg-slate-700 text-white'
                        }`}>
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                          
                          {msg.role === 'assistant' && (
                            <>
                              {/* Confidence Score */}
                              {msg.confidence !== undefined && (
                                <div className="mt-3 pt-3 border-t border-slate-600">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs text-slate-400">Confidence</span>
                                    <span className={`text-xs font-bold ${
                                      msg.confidence >= 80 ? 'text-green-400' :
                                      msg.confidence >= 60 ? 'text-yellow-400' :
                                      'text-red-400'
                                    }`}>
                                      {msg.confidence}%
                                    </span>
                                  </div>
                                  <div className="w-full bg-slate-600 rounded-full h-1.5">
                                    <div
                                      className={`h-1.5 rounded-full transition-all ${
                                        msg.confidence >= 80 ? 'bg-green-500' :
                                        msg.confidence >= 60 ? 'bg-yellow-500' :
                                        'bg-red-500'
                                      }`}
                                      style={{ width: `${msg.confidence}%` }}
                                    ></div>
                                  </div>
                                </div>
                              )}

                              {/* Suggested Actions */}
                              <div className="mt-3 pt-3 border-t border-slate-600">
                                <div className="flex items-center gap-2 mb-2">
                                  <TrendingUp className="w-4 h-4 text-blue-400" />
                                  <span className="text-xs font-medium text-white">Recommended Next Actions</span>
                                </div>
                                <div className="space-y-2">
                                  <button className="w-full flex items-center gap-2 px-3 py-2 bg-blue-500/10 border border-blue-500/30 rounded-lg text-left hover:bg-blue-500/20 transition-colors">
                                    <FileCheck className="w-4 h-4 text-blue-400" />
                                    <span className="text-xs text-white">Open Maintenance Record</span>
                                  </button>
                                  <button className="w-full flex items-center gap-2 px-3 py-2 bg-green-500/10 border border-green-500/30 rounded-lg text-left hover:bg-green-500/20 transition-colors">
                                    <ShieldAlert className="w-4 h-4 text-green-400" />
                                    <span className="text-xs text-white">Generate Compliance Report</span>
                                  </button>
                                  <button className="w-full flex items-center gap-2 px-3 py-2 bg-purple-500/10 border border-purple-500/30 rounded-lg text-left hover:bg-purple-500/20 transition-colors">
                                    <Network className="w-4 h-4 text-purple-400" />
                                    <span className="text-xs text-white">View Related Equipment</span>
                                  </button>
                                  <button className="w-full flex items-center gap-2 px-3 py-2 bg-orange-500/10 border border-orange-500/30 rounded-lg text-left hover:bg-orange-500/20 transition-colors">
                                    <Download className="w-4 h-4 text-orange-400" />
                                    <span className="text-xs text-white">Download Report</span>
                                  </button>
                                </div>
                              </div>

                              {/* Related Equipment */}
                              {msg.relatedEquipment && msg.relatedEquipment.length > 0 && (
                                <div className="mt-3 pt-3 border-t border-slate-600">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Activity className="w-4 h-4 text-green-400" />
                                    <span className="text-xs font-medium text-white">Related Equipment</span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {msg.relatedEquipment.map((eq, idx) => (
                                      <span key={idx} className="px-2 py-1 bg-slate-700 text-xs text-slate-300 rounded">
                                        {eq}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Risk Level */}
                              {msg.riskLevel && (
                                <div className="mt-3 pt-3 border-t border-slate-600">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs text-slate-400">Risk Level</span>
                                    <span className={`text-xs font-bold px-2 py-1 rounded ${
                                      msg.riskLevel === 'High' ? 'bg-red-500/20 text-red-400' :
                                      msg.riskLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                      'bg-green-500/20 text-green-400'
                                    }`}>
                                      {msg.riskLevel}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    ))}

                    {querying && (
                      <div className="flex justify-start">
                        <div className="bg-slate-700 p-4 rounded-lg flex items-center gap-2">
                          <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
                          <span className="text-sm text-slate-300">Searching documents...</span>
                        </div>
                      </div>
                    )}

                    <div ref={chatEndRef} />
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleQuerySubmit} className="p-4 border-t border-slate-700">
                <div className="flex gap-3">
                  <input 
                    type="text" 
                    value={queryInput}
                    onChange={(e) => setQueryInput(e.target.value)}
                    placeholder={uploadedFiles.length === 0 ? "Upload a PDF to start..." : "Ask a question..."}
                    disabled={uploadedFiles.length === 0 || querying}
                    className="flex-1 bg-slate-700 border border-slate-600 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-industrial-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <button 
                    type="submit" 
                    disabled={!queryInput.trim() || querying}
                    className="px-4 py-3 bg-industrial-600 hover:bg-industrial-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Knowledge Graph View */}
          {activeTab === 'knowledge-graph' && (
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Network className="w-5 h-5 text-industrial-400" />
                  <div>
                    <h2 className="text-lg font-semibold text-white">Knowledge Graph</h2>
                    <p className="text-xs text-slate-400">Equipment, maintenance, and safety relationships</p>
                  </div>
                </div>
              </div>
              <div className="bg-slate-900 rounded-lg" style={{ height: '600px' }}>
                <ForceGraph2D
                  graphData={graphData}
                  nodeAutoColorBy="group"
                  nodeCanvasObject={(node, ctx, globalScale) => {
                    const label = node.id;
                    const fontSize = 12/globalScale;
                    ctx.font = `${fontSize}px Sans-Serif`;
                    ctx.fillStyle = node.group === 'equipment' ? '#60a5fa' :
                                    node.group === 'maintenance' ? '#34d399' :
                                    node.group === 'incident' ? '#f87171' :
                                    node.group === 'inspection' ? '#fbbf24' :
                                    node.group === 'safety' ? '#a78bfa' : '#94a3b8';
                    ctx.beginPath();
                    ctx.arc(node.x, node.y, node.val, 0, 2 * Math.PI, false);
                    ctx.fill();
                    ctx.fillStyle = '#ffffff';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(label, node.x, node.y + node.val + 5);
                  }}
                  linkDirectionalArrowLength={3}
                  linkDirectionalArrowRelPos={1}
                  width={800}
                  height={600}
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-400"></div>
                  <span className="text-slate-400">Equipment</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                  <span className="text-slate-400">Maintenance</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <span className="text-slate-400">Incident</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                  <span className="text-slate-400">Inspection</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-purple-400"></div>
                  <span className="text-slate-400">Safety</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-4 right-4 px-4 py-3 rounded-lg shadow-lg ${
          toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white flex items-center gap-2 animate-slide-in`}>
          {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span>{toast.message}</span>
        </div>
      )}

      <footer className="border-t border-slate-700 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <h4 className="text-lg font-bold text-white tracking-wider">INDUS BRAIN AI</h4>
              <p className="text-xs text-slate-400 mt-1">Enterprise Industrial Intelligence Platform</p>
            </div>
            <div className="flex items-center gap-6 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-blue-400" />
                <span>Version 1.0</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>Powered by AI</span>
              </div>
            </div>
            <div className="text-center md:text-right">
              <p className="text-xs text-slate-500">© 2026 Indus Brain. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
