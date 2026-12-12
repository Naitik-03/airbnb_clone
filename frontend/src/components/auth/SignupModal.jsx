import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { IoClose } from 'react-icons/io5';
import { FcGoogle } from 'react-icons/fc';

const SignupModal = () => {
  const { isSignupOpen, closeSignup, openLogin, register } = useAuth();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    gender: 'other',
    email: '',
    phone: '',
    password: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isSignupOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (!formData.first_name || !formData.last_name) {
      alert('Please enter your first and last name.');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    await register(formData);
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-airbnb-card overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-airbnb-border">
          <button
            onClick={closeSignup}
            className="p-1 rounded-full text-airbnb-dark hover:bg-airbnb-hover transition-colors"
          >
            <IoClose size={20} />
          </button>
          <h2 className="text-base font-semibold text-airbnb-dark">Sign up</h2>
          <div className="w-6" />
        </div>

        {/* Body */}
        <div className="p-6 max-h-[85vh] overflow-y-auto">
          <div className="mb-6">
            <h3 className="text-2xl font-semibold text-airbnb-dark">
              Welcome to Airbnb
            </h3>
            <p className="text-xs text-airbnb-light mt-1">
              Step {step} of 2 — {step === 1 ? 'Your details' : 'Account security'}
            </p>
          </div>

          {step === 1 ? (
            <form onSubmit={handleNext} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  Legal first name
                </label>
                <input
                  type="text"
                  name="first_name"
                  required
                  placeholder="First name"
                  value={formData.first_name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  Legal last name
                </label>
                <input
                  type="text"
                  name="last_name"
                  required
                  placeholder="Last name"
                  value={formData.last_name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark transition-colors"
                />
                <p className="text-[11px] text-airbnb-light mt-1">
                  Make sure this matches the name on your government ID.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  Date of birth
                </label>
                <input
                  type="date"
                  name="date_of_birth"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark transition-colors"
                />
                <p className="text-[11px] text-airbnb-light mt-1">
                  To sign up, you need to be at least 18. Your birthday won't be shared with other people who use Airbnb.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  Gender
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark transition-colors bg-white"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other / Prefer not to say</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-4 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white font-semibold rounded-lg shadow-sm transition-all transform active:scale-[0.99]"
              >
                Continue
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark transition-colors"
                />
                <p className="text-[11px] text-airbnb-light mt-1">
                  We'll email you trip confirmations and receipts.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  required
                  placeholder="At least 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark transition-colors"
                />
              </div>

              <div className="text-[11px] text-airbnb-light">
                By selecting <span className="font-semibold text-airbnb-dark">Agree and continue</span>, I agree to Airbnb's Terms of Service, Payments Terms of Service, and Nondiscrimination Policy.
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-1/3 py-3.5 px-4 border border-airbnb-border text-airbnb-dark font-semibold rounded-lg hover:bg-airbnb-hover transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-2/3 py-3.5 px-4 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white font-semibold rounded-lg shadow-sm transition-all transform active:scale-[0.99] disabled:opacity-50"
                >
                  {isSubmitting ? 'Creating account...' : 'Agree & Continue'}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-airbnb-border text-center text-sm text-airbnb-light">
            Already have an account?{' '}
            <button
              onClick={openLogin}
              className="font-semibold text-airbnb-dark underline hover:text-primary transition-colors"
            >
              Log in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupModal;
