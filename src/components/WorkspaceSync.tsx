/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Mail, Calendar as CalendarIcon, FileText, Upload, Plus, Cpu, Mic, CheckCircle, Shield, Sparkles, Image, Trash2, LogIn, LogOut, RefreshCw, Key, HelpCircle, Check, Loader2 } from 'lucide-react';
import { WorkspaceSource } from '../types';
import { 
  initAuth, 
  googleSignIn, 
  googleSignOut, 
  fetchGmailEmails, 
  fetchGoogleDocContent, 
  listRecentGoogleDocs 
} from '../workspaceAuth';
import { User } from 'firebase/auth';

interface WorkspaceSyncProps {
  onImportTasks: (tasks: any[]) => void;
  onProcessCustomText: (text: string, image?: { name: string, data: string, mimeType: string } | null) => Promise<void>;
  isProcessing: boolean;
}

const SIMULATED_SOURCES: WorkspaceSource[] = [
  {
    id: 'gmail-sim-1',
    type: 'Gmail',
    title: 'PGE Power Bill Invoice',
    subtitle: 'From: PGE Utilities <billing@pge.com>',
    receivedAtOrDate: 'Yesterday',
    snippet: 'URGENT: Your monthly power invoice is due on Tuesday, June 30. Total due: $118.40. Unpaid balances subject to late penalties.',
    processed: false,
    rawContent: 'URGENT: Your PGE electricity bill invoice is ready. Please make payment of $118.40 by tomorrow evening to avoid service interruption or penalties.'
  },
  {
    id: 'gmail-sim-2',
    type: 'Gmail',
    title: 'Google Software Engineering Interview Invite',
    subtitle: 'From: Google Recruitment <talent@google.com>',
    receivedAtOrDate: 'Today',
    snippet: 'Hi Sandipan, we are pleased to invite you for your first technical interview on Wednesday, July 1 at 10:00 AM. Please prepare...',
    processed: false,
    rawContent: 'Hi Sandipan Mondal, congratulations on moving forward. We would like to schedule your Google Software Engineering technical interview. The system design and algorithms session is scheduled for July 1st at 10:00 AM PST. We recommend setting aside 3 hours of focused preparation for complex problem-solving prior.'
  },
  {
    id: 'docs-sim-1',
    type: 'Docs',
    title: 'Systems & Algorithms Assignment Outline',
    subtitle: 'Owner: Prof. Harrison',
    receivedAtOrDate: '3 days ago',
    snippet: 'Course CS-501. The midterm project requires implementing a high-performance multithreading locker. Submit by June 30.',
    processed: false,
    rawContent: 'CS-501 Systems Programming Midterm. Implement a high-performance concurrent multithreading locker. The assignment is highly complex and requires an estimated 5 hours of work. The final deadline is June 30th at 11:59 PM. Submissions are strictly verified through automated grading scripts.'
  }
];

export default function WorkspaceSync({ onImportTasks, onProcessCustomText, isProcessing }: WorkspaceSyncProps) {
  // Authentication states
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Sources and fetching states
  const [sources, setSources] = useState<WorkspaceSource[]>(SIMULATED_SOURCES);
  const [fetchingSources, setFetchingSources] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Manual & general inputs
  const [customText, setCustomText] = useState('');
  const [activeTab, setActiveTab] = useState<'workspace' | 'manual'>('workspace');
  const [syncingAll, setSyncingAll] = useState(false);

  // Google Doc Direct URL Import
  const [docInputUrl, setDocInputUrl] = useState('');
  const [docImporting, setDocImporting] = useState(false);
  const [docImportError, setDocImportError] = useState<string | null>(null);

  // OCR and Speech input states
  const [ocrPhoto, setOcrPhoto] = useState<{ name: string; data: string; mimeType: string } | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check auth state on mount
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
        setNeedsAuth(false);
        setLoginError(null);
        loadRealWorkspaceData(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
        setSources(SIMULATED_SOURCES); // Fallback to simulated on signout
      }
    );
    return () => unsubscribe();
  }, []);

  // Login handler
  const handleLogin = async () => {
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        setNeedsAuth(false);
        loadRealWorkspaceData(result.accessToken);
      }
    } catch (err: any) {
      console.error('Login failed:', err);
      setLoginError(err.message || 'OAuth popup window was closed or declined.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await googleSignOut();
      setUser(null);
      setAccessToken(null);
      setNeedsAuth(true);
      setSources(SIMULATED_SOURCES);
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  // Load real emails and docs
  const loadRealWorkspaceData = async (token: string) => {
    setFetchingSources(true);
    setFetchError(null);
    try {
      const emailsPromise = fetchGmailEmails(token).catch(e => {
        console.warn('Gmail fetch error:', e);
        return [];
      });
      const docsPromise = listRecentGoogleDocs(token).catch(e => {
        console.warn('Docs list error:', e);
        return [];
      });

      const [emails, docs] = await Promise.all([emailsPromise, docsPromise]);
      
      const combined = [...emails, ...docs];
      if (combined.length > 0) {
        setSources(combined);
      } else {
        // Fallback to simulated but flag they are connected
        setSources(SIMULATED_SOURCES);
      }
    } catch (err: any) {
      console.error('Failed to retrieve Workspace details:', err);
      setFetchError('Partial credentials issue. Ready to manual import Docs or search emails.');
    } finally {
      setFetchingSources(false);
    }
  };

  // Individual Document import by URL/ID
  const handleImportDocByUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docInputUrl.trim() || !accessToken) return;

    setDocImporting(true);
    setDocImportError(null);

    try {
      // Extract Google Doc ID from URL or raw input
      // Typical URL format: https://docs.google.com/document/d/1A2B3C_document_id/edit
      let docId = docInputUrl.trim();
      const match = docId.match(/\/document\/d\/([a-zA-Z0-9-_]+)/);
      if (match && match[1]) {
        docId = match[1];
      }

      const parsedDoc = await fetchGoogleDocContent(accessToken, docId);
      
      const newDocSource: WorkspaceSource = {
        id: `docs-${docId}`,
        type: 'Docs',
        title: parsedDoc.title || 'Imported Google Document',
        subtitle: `Doc ID: ${docId.substring(0, 8)}...`,
        receivedAtOrDate: 'Just Now',
        snippet: parsedDoc.bodyText.substring(0, 100) || 'No text content extracted.',
        processed: false,
        rawContent: parsedDoc.bodyText
      };

      setSources(prev => [newDocSource, ...prev]);
      setDocInputUrl('');
    } catch (err: any) {
      console.error('Google Doc import failed:', err);
      setDocImportError('Could not fetch Doc. Check your permission and Doc ID/URL.');
    } finally {
      setDocImporting(false);
    }
  };

  // Import selected task source using the server agent
  const handleScanItemWithGemini = async (source: WorkspaceSource) => {
    if (source.processed) return;
    
    // Set item processing state temporarily
    setSyncingAll(true);
    try {
      await onProcessCustomText(source.rawContent || source.snippet);
      
      // Mark as processed
      setSources(prev => prev.map(s => s.id === source.id ? { ...s, processed: true } : s));
    } catch (err) {
      console.error('Scanning item failed:', err);
    } finally {
      setSyncingAll(false);
    }
  };

  // Batch sync all pending sources
  const handleSyncSources = async () => {
    setSyncingAll(true);
    try {
      const pending = sources.filter(s => !s.processed);
      for (const item of pending) {
        await onProcessCustomText(item.rawContent || item.snippet);
      }
      setSources(sources.map(s => ({ ...s, processed: true })));
    } catch (e) {
      console.error(e);
    } finally {
      setSyncingAll(false);
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        const base64Data = dataUrl.split(',')[1];
        setOcrPhoto({
          name: file.name,
          data: base64Data,
          mimeType: file.type || 'image/png'
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setOcrPhoto(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const startListening = () => {
    setSpeechError(null);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setSpeechError("Voice transcription is not supported in this browser.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === 'not-allowed') {
          setSpeechError("Microphone permission denied.");
        } else {
          setSpeechError(`Microphone error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setCustomText(prev => prev ? `${prev} ${transcript}` : transcript);
        }
      };

      recognition.start();
    } catch (e: any) {
      console.error(e);
      setSpeechError("Could not connect to microphone.");
      setIsListening(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim() && !ocrPhoto) return;
    await onProcessCustomText(customText, ocrPhoto);
    setCustomText('');
    setOcrPhoto(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div id="workspace-sync" className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 p-5 flex flex-col min-h-[460px] h-auto shadow-xl overflow-hidden transition-all">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          <h2 className="font-bold text-slate-100 tracking-wide text-sm uppercase">CPO Task Ingestion</h2>
        </div>
        
        {/* Connection status */}
        {needsAuth ? (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800/80 text-[9px] text-slate-400 font-mono">
            <Shield className="w-3 h-3 text-slate-600" />
            <span>Workspace: Disconnected</span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-800/60 text-[9px] text-emerald-400 font-mono font-bold">
              <Check className="w-3 h-3" />
              <span>Workspace: Connected</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition-all"
              title="Disconnect Google Account"
            >
              <LogOut className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('workspace')}
          className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold tracking-wide transition-all ${
            activeTab === 'workspace'
              ? 'bg-slate-800 text-indigo-300 border-indigo-500/30'
              : 'text-slate-500 border-transparent hover:bg-slate-800/30 hover:text-slate-400'
          }`}
        >
          Google Workspace
        </button>
        <button
          onClick={() => setActiveTab('manual')}
          className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold tracking-wide transition-all ${
            activeTab === 'manual'
              ? 'bg-slate-800 text-indigo-300 border-indigo-500/30'
              : 'text-slate-500 border-transparent hover:bg-slate-800/30 hover:text-slate-400'
          }`}
        >
          Type / Voice / OCR
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {activeTab === 'workspace' ? (
          <div className="flex-1 flex flex-col overflow-hidden gap-3">
            {needsAuth ? (
              /* Disconnected View with Sign In Button */
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center border border-dashed border-slate-800 rounded-xl bg-slate-950/40">
                <HelpCircle className="w-10 h-10 text-indigo-400/80 mb-3 animate-pulse" />
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-1">Grant Workspace Access</h3>
                <p className="text-[10px] text-slate-400 max-w-[240px] leading-relaxed mb-4">
                  Connect your Google account with permission to automatically extract action plans from your Gmail inbox and Google Docs.
                </p>
                
                <button
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-md border border-indigo-500/30 transition-all disabled:opacity-50"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Connect Gmail & Google Docs</span>
                    </>
                  )}
                </button>
                {loginError && (
                  <p className="text-[9px] text-amber-400 font-mono mt-3 max-w-[200px]">
                    ⚠️ {loginError}
                  </p>
                )}
              </div>
            ) : (
              /* Connected View showing Inbox & Docs list */
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Real Doc Import Bar */}
                <form onSubmit={handleImportDocByUrl} className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={docInputUrl}
                    onChange={(e) => setDocInputUrl(e.target.value)}
                    placeholder="Paste Google Doc URL/ID to analyze..."
                    className="flex-1 bg-slate-950 text-slate-200 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[10px] placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/40 font-mono"
                  />
                  <button
                    type="submit"
                    disabled={docImporting || !docInputUrl.trim()}
                    className="bg-slate-850 hover:bg-slate-800 disabled:opacity-40 text-indigo-400 border border-slate-800 rounded-lg px-2.5 text-[10px] font-bold font-mono shrink-0 flex items-center gap-1 transition-all"
                  >
                    {docImporting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                    <span>Import Doc</span>
                  </button>
                </form>

                {docImportError && (
                  <p className="text-[9px] text-red-400 font-mono mb-2">
                    {docImportError}
                  </p>
                )}

                <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono uppercase mb-2">
                  <span>Available Ingestion Streams</span>
                  {fetchingSources ? (
                    <span className="flex items-center gap-1 text-indigo-400">
                      <Loader2 className="w-2.5 h-2.5 animate-spin" /> Fetching...
                    </span>
                  ) : (
                    <button 
                      onClick={() => accessToken && loadRealWorkspaceData(accessToken)} 
                      className="text-slate-400 hover:text-indigo-400 flex items-center gap-0.5"
                    >
                      <RefreshCw className="w-2.5 h-2.5" /> Refresh
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[180px]">
                  {sources.map((source) => (
                    <div
                      key={source.id}
                      className={`p-2.5 rounded-xl border flex items-start gap-2.5 transition-all ${
                        source.processed 
                          ? 'bg-slate-950/20 border-slate-900/60 opacity-60' 
                          : 'bg-slate-950/40 border-slate-800/60 hover:border-indigo-500/20'
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg shrink-0 ${
                        source.processed 
                          ? 'bg-slate-900 text-slate-600' 
                          : source.type === 'Gmail' 
                          ? 'bg-red-500/10 text-red-400' 
                          : 'bg-blue-500/10 text-blue-400'
                      }`}>
                        {source.type === 'Gmail' ? <Mail className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-300 truncate pr-2">{source.title}</span>
                          <span className="text-[8px] font-mono text-slate-500 shrink-0">{source.receivedAtOrDate}</span>
                        </div>
                        <p className="text-[9px] text-slate-400 truncate mt-0.5">{source.snippet}</p>
                      </div>

                      {source.processed ? (
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 self-center" />
                      ) : (
                        <button
                          onClick={() => handleScanItemWithGemini(source)}
                          disabled={syncingAll}
                          className="px-2 py-1 rounded bg-indigo-900/40 hover:bg-indigo-600 border border-indigo-500/30 text-[9px] text-indigo-300 font-bold transition-all shrink-0 self-center disabled:opacity-40"
                        >
                          Scan AI
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleSyncSources}
                  disabled={syncingAll || !sources.some(s => !s.processed)}
                  className="mt-3 w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 border border-indigo-500/30 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2"
                >
                  <Cpu className={`w-4 h-4 ${syncingAll ? 'animate-spin' : ''}`} />
                  {syncingAll ? 'Reading Gmail & Docs...' : sources.some(s => !s.processed) ? 'Scan All Ingestion Streams' : 'All Streams Imported'}
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Manual / Speech / OCR Tab */
          <form onSubmit={handleManualSubmit} className="flex-1 flex flex-col gap-2.5">
            <div className="relative flex flex-col flex-1 min-h-[120px]">
              <textarea
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder={ocrPhoto ? "Optional: Add extra details, deadline goals or specs for this uploaded photo..." : "Paste emails, exam list, syllabus, or click 'Speak' to transcribe your notes..."}
                className="w-full flex-1 bg-slate-950 text-slate-200 border border-slate-800/80 rounded-xl p-3 pb-12 text-xs placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/40 resize-none font-mono"
              />

              {/* Floating Input Controls */}
              <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {/* Speech input button */}
                  <button
                    type="button"
                    onClick={startListening}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-all flex items-center gap-1 ${
                      isListening
                        ? 'bg-red-950/40 text-red-400 border-red-500/40 animate-pulse font-bold'
                        : 'bg-slate-900 text-slate-400 border-slate-800/80 hover:text-slate-200 hover:border-slate-700'
                    }`}
                    title="Speak to Type"
                  >
                    <Mic className={`w-3.5 h-3.5 ${isListening ? 'text-red-500' : ''}`} />
                    <span className="text-[9px] uppercase tracking-wider">{isListening ? 'Listening...' : 'Speak'}</span>
                  </button>

                  {/* Upload photo button */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-all flex items-center gap-1 ${
                      ocrPhoto
                        ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/40'
                        : 'bg-slate-900 text-slate-400 border-slate-800/80 hover:text-slate-200 hover:border-slate-700'
                    }`}
                    title="Upload Photo for OCR Task Mining"
                  >
                    <Image className="w-3.5 h-3.5" />
                    <span className="text-[9px] uppercase tracking-wider">{ocrPhoto ? 'Photo Ready' : 'Upload Photo'}</span>
                  </button>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoChange}
                  accept="image/*"
                  className="hidden"
                />

                {ocrPhoto && (
                  <span className="text-[8px] text-emerald-400 font-mono tracking-wide uppercase bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/20 max-w-[120px] truncate">
                    {ocrPhoto.name}
                  </span>
                )}
              </div>
            </div>

            {/* Error notifications */}
            {speechError && (
              <p className="text-[10px] text-amber-400 font-mono bg-amber-950/20 border border-amber-900/40 px-3 py-1 rounded-lg">
                ⚠️ {speechError}
              </p>
            )}

            {/* Visual preview for uploaded OCR photo */}
            {ocrPhoto && (
              <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-2 flex items-center justify-between gap-3 shadow-md animate-fade-in">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded bg-slate-900 border border-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                    <img 
                      src={`data:${ocrPhoto.mimeType};base64,${ocrPhoto.data}`} 
                      alt="OCR Preview" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-slate-200 truncate">{ocrPhoto.name}</p>
                    <p className="text-[8px] text-slate-500 font-mono uppercase">Ready for Gemini OCR mining</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-950/60 text-red-400 border border-red-500/20 transition-all hover:scale-105"
                  title="Remove photo"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isProcessing || (!customText.trim() && !ocrPhoto)}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 border border-indigo-500/30 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
              {isProcessing ? 'Gemini CPO is mining task details...' : 'Analyze & Add Task'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
