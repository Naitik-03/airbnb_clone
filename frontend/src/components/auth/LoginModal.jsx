import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { IoClose } from 'react-icons/io5';
import { FcGoogle } from 'react-icons/fc';
import { MdOutlineMail } from 'react-icons/md';
import { FiPhone } from 'react-icons/fi';

const LoginModal = () => {
  const { isLoginOpen, closeLogin, openSignup, openForgotPassword, login } = useAuth();
  const [loginMethod, setLoginMethod] = useState('email'); // 'email' | 'phone'
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoginOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = loginMethod === 'email' ? { email, password } : { phone, password };
    await login(payload);
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-airbnb-card overflow-hidden transition-all transform scale-100">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-airbnb-border">
          <button
            onClick={closeLogin}
            className="p-1 rounded-full text-airbnb-dark hover:bg-airbnb-hover transition-colors"
          >
            <IoClose size={20} />
          </button>
          <h2 className="text-base font-semibold text-airbnb-dark">Log in</h2>
          <div className="w-6" /> {/* spacer */}
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[80vh] overflow-y-auto">
          <h3 className="text-2xl font-semibold mb-6 text-airbnb-dark">
            Welcome back to Airbnb
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Method switch tabs */}
            <div className="flex border border-airbnb-border rounded-lg overflow-hidden p-1 bg-airbnb-surface">
              <button
                type="button"
                onClick={() => setLoginMethod('email')}
                className={`flex-1 py-2 text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 transition-colors ${
                  loginMethod === 'email'
                    ? 'bg-white text-airbnb-dark shadow-sm'
                    : 'text-airbnb-light hover:text-airbnb-dark'
                }`}
              >
                <MdOutlineMail size={16} /> Email
              </button>
              <button
                type="button"
                onClick={() => setLoginMethod('phone')}
                className={`flex-1 py-2 text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 transition-colors ${
                  loginMethod === 'phone'
                    ? 'bg-white text-airbnb-dark shadow-sm'
                    : 'text-airbnb-light hover:text-airbnb-dark'
                }`}
              >
                <FiPhone size={15} /> Phone
              </button>
            </div>

            {loginMethod === 'email' ? (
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
            ) : (
              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark transition-colors"
                />
              </div>
            )}

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={openForgotPassword}
                  className="text-xs font-semibold text-airbnb-dark underline hover:text-primary transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <input
                type="password"
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white font-semibold rounded-lg shadow-sm transition-all transform active:scale-[0.99] disabled:opacity-50"
            >
              {isSubmitting ? 'Logging in...' : 'Continue'}
            </button>
          </form>

          {/* Social / Alternative divider */}
          <div className="flex items-center my-6">
            <div className="flex-1 border-t border-airbnb-border" />
            <span className="px-4 text-xs font-medium text-airbnb-light">or</span>
            <div className="flex-1 border-t border-airbnb-border" />
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => alert('Google authentication is in demo mode. Please use email/password.')}
              className="w-full py-3 px-4 border border-airbnb-border rounded-lg text-sm font-semibold flex items-center justify-center gap-3 hover:bg-airbnb-hover transition-colors text-airbnb-dark"
            >
              <FcGoogle size={20} /> Continue with Google
            </button>
          </div>

          {/* Signup prompt */}
          <div className="mt-6 pt-4 border-t border-airbnb-border text-center text-sm text-airbnb-light">
            Don't have an account?{' '}
            <button
              onClick={openSignup}
              className="font-semibold text-airbnb-dark underline hover:text-primary transition-colors"
            >
              Sign up
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
