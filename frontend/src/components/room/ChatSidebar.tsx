import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Paperclip, File, Download, ExternalLink, ShieldAlert, Loader2, Image as ImageIcon } from 'lucide-react';
import { ChatMessage } from '../../types';
import { uploadStorageFile } from '../../config/supabase';

interface ChatSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onSendMessage: (content: string, fileData?: { url: string; name: string; type: string }) => void;
  currentUserId: string;
  isChatDisabled?: boolean;
  isHost?: boolean;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  isOpen,
  onClose,
  messages,
  onSendMessage,
  currentUserId,
  isChatDisabled = false,
  isHost = false
}) => {
  const [inputContent, setInputContent] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputContent.trim()) return;
    onSendMessage(inputContent.trim());
    setInputContent('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const result = await uploadStorageFile(file);
    setIsUploading(false);

    if (result.url) {
      onSendMessage(`Shared an attachment: ${file.name}`, {
        url: result.url,
        name: file.name,
        type: file.type || 'application/octet-stream'
      });
    } else {
      alert(`File upload error: ${result.error}`);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatTime = (ts: string) => {
    try {
      const date = new Date(ts);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Now';
    }
  };

  const isLockedForUser = isChatDisabled && !isHost;

  return (
    <aside className="w-80 sm:w-96 h-full bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-2xl border-l border-white/10 flex flex-col z-30 shadow-2xl animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-['Outfit'] font-bold text-lg text-white">Meeting Chat</h3>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary-600/20 text-primary-400 font-semibold">
            Real-Time
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-[12px] text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Notice if host disabled chat */}
      {isChatDisabled && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 p-2.5 px-4 flex items-center gap-2 text-xs text-amber-400">
          <ShieldAlert className="w-4 h-4 flex-shrink-0" />
          <span>{isHost ? 'You disabled chat for attendees. Only you can message.' : 'The host has temporarily muted meeting chat.'}</span>
        </div>
      )}

      {/* Message List */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500 gap-2">
            <div className="w-12 h-12 rounded-[16px] bg-white/5 flex items-center justify-center text-slate-400 mb-2">
              <Send className="w-6 h-6 rotate-[-45deg]" />
            </div>
            <p className="text-sm font-semibold text-slate-400">No messages yet</p>
            <p className="text-xs text-slate-500">Say hello or share a document with the team!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUserId || msg.senderName.includes('(You)');

            return (
              <div
                key={msg.id}
                className={`flex flex-col gap-1 ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 px-1">
                  <span className="text-xs font-semibold text-slate-300">
                    {isMe ? 'You' : msg.senderName} {msg.isHost && '👑'}
                  </span>
                  <span className="text-[10px] text-slate-500">{formatTime(msg.timestamp)}</span>
                </div>

                <div
                  className={`max-w-[85%] rounded-[16px] p-3 text-sm leading-relaxed ${
                    isMe
                      ? 'bg-primary-600 text-white rounded-br-sm shadow-lg shadow-primary-500/20'
                      : 'bg-white/10 text-slate-100 rounded-bl-sm border border-white/10'
                  }`}
                >
                  {/* File Attachment Support */}
                  {msg.fileUrl && (
                    <div className="mb-2 p-2.5 rounded-[12px] bg-black/30 border border-white/10 flex items-center gap-2.5">
                      {msg.fileType?.startsWith('image/') ? (
                        <ImageIcon className="w-5 h-5 text-indigo-400 flex-shrink-0" />
                      ) : (
                        <File className="w-5 h-5 text-amber-400 flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate">{msg.fileName || 'Attachment'}</p>
                        <p className="text-[10px] text-slate-400">Click to view/download</p>
                      </div>
                      <a
                        href={msg.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={msg.fileName || true}
                        className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                        title="Download file"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  )}
                  {msg.content}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Composer */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-white/10 bg-black/20">
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={isLockedForUser || isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 rounded-[14px] bg-white/10 hover:bg-white/20 text-slate-300 disabled:opacity-40 transition-colors"
            title="Attach image or document"
          >
            {isUploading ? <Loader2 className="w-5 h-5 animate-spin text-primary-400" /> : <Paperclip className="w-5 h-5" />}
          </button>

          <input
            type="text"
            value={inputContent}
            disabled={isLockedForUser}
            onChange={(e) => setInputContent(e.target.value)}
            placeholder={isLockedForUser ? "Chat muted by host..." : "Send message to room..."}
            className="flex-1 bg-white/10 border border-white/15 rounded-[14px] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={isLockedForUser || (!inputContent.trim() && !isUploading)}
            className="p-2.5 rounded-[14px] bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 text-white disabled:opacity-40 transition-all shadow-lg shadow-primary-500/25"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </aside>
  );
};

export default ChatSidebar;
