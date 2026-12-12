import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoShieldCheckmarkOutline, IoRibbonOutline, IoTimeOutline, IoChatbubblesOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { messageService } from '../../services/message.service';

export default function HostCard({ property }) {
  const navigate = useNavigate();
  const { user, openLogin } = useAuth();
  const [loadingMessage, setLoadingMessage] = useState(false);

  if (!property) return null;

  const hostName = `${property.host_first_name || 'Host'} ${property.host_last_name || ''}`.trim();
  const hostInitials = (property.host_first_name?.[0] || 'H').toUpperCase();
  const isSuperhost = !!property.host_is_superhost;
  const responseRate = property.host_response_rate ? `${Math.round(property.host_response_rate)}%` : '100%';
  const responseTime = property.host_response_time || 'within an hour';

  const handleContactHost = async () => {
    if (!user) {
      openLogin();
      return;
    }

    if (Number(user.id) === Number(property.host_id)) {
      toast.error('You cannot message yourself as the host.');
      return;
    }

    setLoadingMessage(true);
    try {
      const conv = await messageService.getOrCreateConversation({
        propertyId: property.id,
        hostId: property.host_id
      });
      navigate(`/inbox?conversationId=${conv.id}`);
    } catch (err) {
      console.error('Failed to initiate conversation:', err);
      toast.error(err.response?.data?.message || err.message || 'Failed to contact host');
    } finally {
      setLoadingMessage(false);
    }
  };

  return (
    <div className="py-8 border-b border-gray-200">
      <div className="flex items-center gap-4 mb-6">
        {property.host_avatar_url ? (
          <img
            src={property.host_avatar_url}
            alt={hostName}
            className="w-16 h-16 rounded-full object-cover border border-gray-200"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-primary/10 text-primary font-bold text-xl flex items-center justify-center border border-primary/20">
            {hostInitials}
          </div>
        )}

        <div>
          <h2 className="text-xl font-bold text-gray-900">Hosted by {hostName}</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {isSuperhost ? 'Superhost · ' : ''}Joined in 2023
          </p>
        </div>
      </div>

      {/* Host Badges / Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mb-6">
        {isSuperhost && (
          <div className="flex items-start gap-3">
            <IoRibbonOutline className="w-5 h-5 text-gray-800 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-gray-900">{hostName} is a Superhost</p>
              <p className="text-xs text-gray-500">Superhosts are experienced, highly rated hosts who are committed to providing great stays for guests.</p>
            </div>
          </div>
        )}

        <div className="flex items-start gap-3">
          <IoChatbubblesOutline className="w-5 h-5 text-gray-800 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-gray-900">Response rate: {responseRate}</p>
            <p className="text-xs text-gray-500">Responds {responseTime}</p>
          </div>
        </div>
      </div>

      {/* Contact Host Button */}
      <button
        type="button"
        onClick={handleContactHost}
        disabled={loadingMessage}
        className="px-6 py-3 border border-black rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors mb-6 disabled:opacity-50"
      >
        {loadingMessage ? 'Connecting...' : 'Contact Host'}
      </button>

      {/* Payment Security Warning */}
      <div className="flex items-center gap-3 text-xs text-gray-500 bg-gray-50 p-4 rounded-xl max-w-xl">
        <IoShieldCheckmarkOutline className="w-6 h-6 text-primary flex-shrink-0" />
        <p>
          To protect your payment, never transfer money or communicate outside of the Airbnb website or app.
        </p>
      </div>
    </div>
  );
}
