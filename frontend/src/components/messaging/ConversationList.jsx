import React from 'react';

export default function ConversationList({
  conversations = [],
  selectedId,
  onSelect,
  loading = false
}) {
  if (loading) {
    return (
      <div className="divide-y divide-gray-100">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-4 flex items-center gap-3 animate-pulse">
            <div className="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-1/3" />
              <div className="h-3 bg-gray-200 rounded w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500 text-sm space-y-1">
        <p className="font-semibold text-gray-800">No conversations</p>
        <p className="text-xs">Your messages with hosts and guests will show up here.</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-100 overflow-y-auto">
      {conversations.map((c) => {
        const isSelected = Number(selectedId) === Number(c.id);
        const otherName = `${c.other_user_first_name || 'User'} ${c.other_user_last_name || ''}`.trim();
        const initials = (c.other_user_first_name?.[0] || 'U').toUpperCase();
        const hasUnread = Number(c.unread_count || 0) > 0;
        const lastTime = c.last_message_at
          ? new Date(c.last_message_at).toLocaleDateString([], {
              month: 'short',
              day: 'numeric'
            })
          : '';

        return (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelect(c)}
            className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
              isSelected
                ? 'bg-gray-100 border-l-4 border-black'
                : 'hover:bg-gray-50/80 bg-white'
            }`}
          >
            {/* Participant Avatar */}
            <div className="relative flex-shrink-0">
              {c.other_user_avatar_url ? (
                <img
                  src={c.other_user_avatar_url}
                  alt={otherName}
                  className="w-12 h-12 rounded-full object-cover border border-gray-200"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-sm border border-primary/20">
                  {initials}
                </div>
              )}
              {hasUnread && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-primary rounded-full ring-2 ring-white" />
              )}
            </div>

            {/* Conversation Summary */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-0.5">
                <h4 className={`text-sm truncate ${hasUnread ? 'font-bold text-gray-900' : 'font-semibold text-gray-800'}`}>
                  {otherName}
                </h4>
                <span className="text-[11px] text-gray-400 flex-shrink-0 ml-2">
                  {lastTime}
                </span>
              </div>

              {/* Property hint */}
              {c.property_title && (
                <p className="text-xs text-gray-500 truncate mb-1">
                  {c.property_title}
                </p>
              )}

              {/* Last Message */}
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`text-xs truncate ${
                    hasUnread ? 'font-semibold text-gray-900' : 'text-gray-500'
                  }`}
                >
                  {c.last_message || 'Start the conversation'}
                </p>

                {hasUnread && (
                  <span className="bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0">
                    {c.unread_count}
                  </span>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
