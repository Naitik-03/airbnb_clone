import React from 'react';
import { useNavigate } from 'react-router-dom';
import { IoHeartOutline, IoTrashOutline } from 'react-icons/io5';

export default function WishlistCard({ wishlist, onDelete }) {
  const navigate = useNavigate();

  if (!wishlist) return null;

  const count = wishlist.items_count || 0;
  const countLabel = `${count} ${count === 1 ? 'stay' : 'stays'}`;

  const handleClick = () => {
    navigate(`/wishlists/${wishlist.id}`);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (onDelete) onDelete(wishlist);
  };

  return (
    <div
      onClick={handleClick}
      className="group cursor-pointer flex flex-col space-y-3"
    >
      {/* Cover Card */}
      <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-gray-100 border border-gray-200/80 shadow-xs group-hover:shadow-md transition-all">
        {wishlist.cover_image ? (
          <img
            src={wishlist.cover_image}
            alt={wishlist.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 gap-2 p-6 text-center">
            <IoHeartOutline className="w-12 h-12 text-gray-300 stroke-[1.5]" />
            <span className="text-xs text-gray-400 font-medium">Empty wishlist</span>
          </div>
        )}

        {/* Delete Button */}
        {onDelete && (
          <button
            type="button"
            onClick={handleDelete}
            title="Delete wishlist"
            className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white text-gray-600 hover:text-red-600 shadow-md transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
          >
            <IoTrashOutline className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Title & Count */}
      <div>
        <h3 className="font-semibold text-base text-gray-900 group-hover:text-black line-clamp-1">
          {wishlist.name}
        </h3>
        <p className="text-xs text-gray-500 font-normal mt-0.5">{countLabel}</p>
      </div>
    </div>
  );
}
