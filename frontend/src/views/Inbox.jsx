import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { messageService } from '../services/message.service';
import { useAuth } from '../contexts/AuthContext';
import ConversationList from '../components/messaging/ConversationList';
import ChatWindow from '../components/messaging/ChatWindow';

export default function Inbox() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(true);

  const queryConvId = searchParams.get('conversationId');

  const fetchConversations = useCallback(async (selectId = null) => {
    try {
      setLoading(true);
      const data = await messageService.getMyConversations();
      setConversations(data || []);

      const targetId = selectId || queryConvId;
      if (targetId && data && data.length > 0) {
        const found = data.find((c) => Number(c.id) === Number(targetId));
        if (found) {
          setSelectedConversation(found);
        } else if (data.length > 0 && !selectedConversation) {
          setSelectedConversation(data[0]);
        }
      } else if (data && data.length > 0 && !selectedConversation && window.innerWidth >= 768) {
        setSelectedConversation(data[0]);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [queryConvId, selectedConversation]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
      return;
    }
    if (user) {
      fetchConversations();
    }
  }, [user, authLoading, navigate]);

  const handleSelectConversation = (conv) => {
    setSelectedConversation(conv);
    setSearchParams({ conversationId: conv.id });
  };

  const handleBackToList = () => {
    setSelectedConversation(null);
    setSearchParams({});
  };

  const handleMessageSent = (newMsg) => {
    // Update last message in conversation list
    setConversations((prev) =>
      prev.map((c) =>
        Number(c.id) === Number(selectedConversation.id)
          ? {
              ...c,
              last_message: newMsg.message_text,
              last_message_at: newMsg.created_at
            }
          : c
      )
    );
  };

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 min-h-[70vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 tracking-tight">
        Messages
      </h1>

      <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden h-[75vh] flex">
        {/* Left Pane: Conversation List */}
        <div
          className={`w-full md:w-96 border-r border-gray-200 flex flex-col bg-white ${
            selectedConversation ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 text-base">All conversations</h2>
            <span className="text-xs text-gray-400 font-medium">
              {conversations.length} {conversations.length === 1 ? 'chat' : 'chats'}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto">
            <ConversationList
              conversations={conversations}
              selectedId={selectedConversation?.id}
              onSelect={handleSelectConversation}
              loading={loading}
            />
          </div>
        </div>

        {/* Right Pane: Chat Window */}
        <div
          className={`flex-1 flex flex-col bg-white ${
            !selectedConversation ? 'hidden md:flex' : 'flex'
          }`}
        >
          <ChatWindow
            conversation={selectedConversation}
            currentUserId={user?.id}
            onBack={handleBackToList}
            onMessageSent={handleMessageSent}
          />
        </div>
      </div>
    </div>
  );
}
