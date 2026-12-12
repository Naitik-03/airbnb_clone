import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { IoSend, IoArrowBack, IoHomeOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';
import { messageService } from '../../services/message.service';
import MessageBubble from './MessageBubble';

export default function ChatWindow({
  conversation,
  currentUserId,
  onBack,
  onMessageSent
}) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const conversationId = conversation?.id;

  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  // Fetch messages function
  const fetchMessages = useCallback(async (isPolling = false) => {
    if (!conversationId) return;
    try {
      if (!isPolling) setLoading(true);
      const data = await messageService.getMessages(conversationId);
      setMessages(data || []);
      if (!isPolling) {
        setTimeout(() => scrollToBottom(false), 50);
      }
      // Mark read
      await messageService.markAsRead(conversationId);
    } catch (err) {
      if (!isPolling) {
        console.error('Failed to load messages:', err);
        toast.error('Failed to load messages');
      }
    } finally {
      if (!isPolling) setLoading(false);
    }
  }, [conversationId, scrollToBottom]);

  // Load messages on conversation change
  useEffect(() => {
    fetchMessages(false);
  }, [fetchMessages]);

  // Polling every 10 seconds (Task 7.28)
  useEffect(() => {
    if (!conversationId) return;

    const intervalId = setInterval(() => {
      fetchMessages(true);
    }, 10000);

    return () => clearInterval(intervalId);
  }, [conversationId, fetchMessages]);

  const handleSend = async (e) => {
    e?.preventDefault();
    const text = inputText.trim();
    if (!text || sending) return;

    setSending(true);
    try {
      const newMsg = await messageService.sendMessage(conversationId, text);
      setMessages((prev) => [...prev, newMsg]);
      setInputText('');
      setTimeout(() => scrollToBottom(true), 50);
      if (onMessageSent) onMessageSent(newMsg);
    } catch (err) {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!conversation) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center text-gray-400">
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <IoSend className="w-8 h-8 text-gray-300 transform -rotate-45" />
        </div>
        <h3 className="text-base font-semibold text-gray-800">Your messages</h3>
        <p className="text-xs text-gray-500 max-w-xs mt-1">
          Select a conversation from the list to view and reply to messages.
        </p>
      </div>
    );
  }

  const otherName = `${conversation.other_user_first_name || 'Host'} ${conversation.other_user_last_name || ''}`.trim();
  const initials = (conversation.other_user_first_name?.[0] || 'U').toUpperCase();

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white/80 backdrop-blur-xs z-10">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="md:hidden p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-600"
            >
              <IoArrowBack className="w-5 h-5" />
            </button>
          )}

          {conversation.other_user_avatar_url ? (
            <img
              src={conversation.other_user_avatar_url}
              alt={otherName}
              className="w-10 h-10 rounded-full object-cover border border-gray-200"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-sm border border-primary/20">
              {initials}
            </div>
          )}

          <div>
            <h3 className="font-semibold text-sm text-gray-900 leading-tight">
              {otherName}
            </h3>
            <p className="text-xs text-gray-400">
              {conversation.other_user_role === 'host' ? 'Host' : 'Guest'}
            </p>
          </div>
        </div>

        {/* Listing link if available */}
        {conversation.property_id && (
          <Link
            to={`/properties/${conversation.property_id}`}
            className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 hover:text-black bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-full border border-gray-200 transition-colors"
          >
            <IoHomeOutline className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">View listing</span>
          </Link>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2 bg-gray-50/40">
        {loading ? (
          <div className="space-y-4 py-8">
            <div className="h-10 bg-gray-200 rounded-2xl w-1/2 animate-pulse" />
            <div className="h-14 bg-gray-200 rounded-2xl w-2/3 ml-auto animate-pulse" />
            <div className="h-10 bg-gray-200 rounded-2xl w-1/3 animate-pulse" />
          </div>
        ) : messages.length > 0 ? (
          messages.map((m) => {
            const isOwn = Number(m.sender_id) === Number(currentUserId);
            return (
              <MessageBubble
                key={m.id}
                message={m}
                isOwnMessage={isOwn}
              />
            );
          })
        ) : (
          <div className="text-center py-16 text-gray-400 text-xs space-y-1">
            <p className="font-medium text-gray-600">No messages in this chat yet</p>
            <p>Say hello to {otherName}!</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Box */}
      <div className="p-4 bg-white border-t border-gray-100">
        <form onSubmit={handleSend} className="flex items-end gap-2 max-w-4xl mx-auto">
          <div className="flex-1 bg-gray-100 rounded-2xl px-4 py-2.5 focus-within:ring-2 focus-within:ring-black focus-within:bg-white transition-all">
            <textarea
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${otherName}...`}
              className="w-full bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none resize-none max-h-32"
            />
          </div>

          <button
            type="submit"
            disabled={!inputText.trim() || sending}
            className="p-3 bg-black hover:bg-gray-800 disabled:opacity-40 text-white rounded-full flex-shrink-0 transition-all active:scale-95"
            aria-label="Send message"
          >
            <IoSend className="w-4 h-4 transform -rotate-45" />
          </button>
        </form>
      </div>
    </div>
  );
}
