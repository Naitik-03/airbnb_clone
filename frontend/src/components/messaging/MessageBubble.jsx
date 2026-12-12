import React from 'react';
import { IoCheckmarkDoneOutline, IoCheckmarkOutline } from 'react-icons/io5';

export default function MessageBubble({ message, isOwnMessage }) {
  if (!message) return null;

  const timeString = message.created_at
    ? new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  const isRead = !!message.read_at;

  return (
    <div className={`flex flex-col mb-4 ${isOwnMessage ? 'items-end' : 'items-start'}`}>
      <div
        className={`max-w-[80%] sm:max-w-md px-4 py-3 rounded-2xl text-sm leading-relaxed break-words shadow-xs ${
          isOwnMessage
            ? 'bg-black text-white rounded-br-xs'
            : 'bg-gray-100 text-gray-900 rounded-bl-xs'
        }`}
      >
        <p className="whitespace-pre-wrap">{message.message_text}</p>
      </div>

      {/* Meta: Timestamp + Read Status */}
      <div className="flex items-center gap-1 text-[11px] text-gray-400 mt-1 px-1">
        <span>{timeString}</span>
        {isOwnMessage && (
          <span className="inline-flex items-center">
            {isRead ? (
              <IoCheckmarkDoneOutline className="w-3.5 h-3.5 text-blue-500" title="Read" />
            ) : (
              <IoCheckmarkOutline className="w-3.5 h-3.5 text-gray-400" title="Sent" />
            )}
          </span>
        )}
      </div>
    </div>
  );
}
