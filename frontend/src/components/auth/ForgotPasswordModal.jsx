import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { IoClose } from 'react-icons/io5';
import toast from 'react-hot-toast';

const ForgotPasswordModal = () => {
  const { isForgotPasswordOpen, closeForgotPassword, openLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [isSent, setIsSent] = useState(false);

  if (!isForgotPasswordOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSent(true);
    toast.success('Password reset link sent to your email address!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-airbnb-card overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-airbnb-border">
          <button
            onClick={closeForgotPassword}
            className="p-1 rounded-full text-airbnb-dark hover:bg-airbnb-hover transition-colors"
          >
            <IoClose size={20} />
          </button>
          <h2 className="text-base font-semibold text-airbnb-dark">Reset password</h2>
          <div className="w-6" />
        </div>

        {/* Body */}
        <div className="p-6">
          <h3 className="text-2xl font-semibold mb-2 text-airbnb-dark">
            Forgot your password?
          </h3>
          <p className="text-sm text-airbnb-light mb-6">
            Enter the email address associated with your Airbnb account, and we'll email you a link to reset your password.
          </p>

          {isSent ? (
            <div className="text-center py-6">
              <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3 text-xl font-bold">
                ✓
              </div>
              <p className="text-sm font-medium text-airbnb-dark mb-4">
                We've sent an email to <span className="font-semibold">{email}</span> with instructions to reset your password.
              </p>
              <button
                onClick={openLogin}
                className="py-3 px-6 bg-airbnb-dark text-white text-sm font-semibold rounded-lg hover:bg-black transition-colors"
              >
                Back to log in
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-4 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white font-semibold rounded-lg shadow-sm transition-all transform active:scale-[0.99]"
              >
                Send reset link
              </button>

              <div className="text-center mt-4">
                <button
                  type="button"
                  onClick={openLogin}
                  className="text-sm font-semibold text-airbnb-dark underline hover:text-primary transition-colors"
                >
                  Return to log in
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordModal;
