import React from 'react';
import { Link } from 'react-router-dom';
import {
  FiSearch,
  FiHeart,
  FiCompass,
  FiInbox,
  FiHome
} from 'react-icons/fi';

export default function EmptyState({
  type = 'default',
  title,
  subtitle,
  actionText,
  actionLink,
  onAction,
  icon: CustomIcon
}) {
  let defaultIcon = FiCompass;
  let defaultTitle = 'No items found';
  let defaultSubtitle = 'There are no records to display at this time.';
  let defaultActionText = 'Explore Stays';
  let defaultActionLink = '/';

  if (type === 'no-results') {
    defaultIcon = FiSearch;
    defaultTitle = 'No exact matches found';
    defaultSubtitle = 'Try changing or expanding your search dates, location, or price filters.';
    defaultActionText = 'Clear all filters';
  } else if (type === 'no-trips') {
    defaultIcon = FiCompass;
    defaultTitle = 'No trips booked... yet!';
    defaultSubtitle = 'Time to dust off your bags and start planning your next Indian adventure.';
    defaultActionText = 'Start searching';
    defaultActionLink = '/';
  } else if (type === 'no-wishlists') {
    defaultIcon = FiHeart;
    defaultTitle = 'Create your first wishlist';
    defaultSubtitle = 'As you search, tap the heart icon on any stay to save your favorite havelis, villas, and cottages.';
    defaultActionText = 'Start exploring';
    defaultActionLink = '/';
  } else if (type === 'no-messages') {
    defaultIcon = FiInbox;
    defaultTitle = 'No messages yet';
    defaultSubtitle = 'When you book a stay or contact a host, your conversation threads will appear right here.';
    defaultActionText = 'Find a place to stay';
    defaultActionLink = '/';
  } else if (type === 'no-listings') {
    defaultIcon = FiHome;
    defaultTitle = 'No listings created yet';
    defaultSubtitle = 'Earn extra income and share your unique home with travelers from around the world.';
    defaultActionText = 'Airbnb your home';
    defaultActionLink = '/become-a-host';
  }

  const IconComponent = CustomIcon || defaultIcon;
  const finalTitle = title || defaultTitle;
  const finalSubtitle = subtitle || defaultSubtitle;
  const finalActionText = actionText !== undefined ? actionText : defaultActionText;
  const finalActionLink = actionLink || defaultActionLink;

  return (
    <div className="flex flex-col items-center justify-center p-8 sm:p-14 text-center max-w-md mx-auto animate-fadeIn">
      <div className="w-16 h-16 rounded-3xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 mb-5 shadow-2xs">
        <IconComponent className="w-8 h-8 text-airbnb-light" />
      </div>

      <h3 className="text-xl font-bold text-gray-900 tracking-tight mb-2">
        {finalTitle}
      </h3>

      <p className="text-sm text-gray-500 leading-relaxed mb-6">
        {finalSubtitle}
      </p>

      {finalActionText && (
        onAction ? (
          <button
            onClick={onAction}
            className="px-6 py-3 rounded-2xl bg-black hover:bg-gray-800 text-white text-xs sm:text-sm font-semibold transition-all active:scale-95 shadow-md"
          >
            {finalActionText}
          </button>
        ) : (
          <Link
            to={finalActionLink}
            className="px-6 py-3 rounded-2xl bg-black hover:bg-gray-800 text-white text-xs sm:text-sm font-semibold transition-all active:scale-95 shadow-md"
          >
            {finalActionText}
          </Link>
        )
      )}
    </div>
  );
}
