import { FiGlobe } from 'react-icons/fi';
import { FaFacebookF, FaTwitter, FaInstagram } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-airbnb-surface border-t border-airbnb-border mt-auto text-sm text-airbnb-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* 3-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-airbnb-border">
          {/* Column 1: Support */}
          <div>
            <h4 className="font-semibold text-airbnb-dark mb-4">Support</h4>
            <ul className="space-y-3 text-airbnb-light">
              <li><a href="#help" className="hover:underline hover:text-airbnb-dark">Help Centre</a></li>
              <li><a href="#aircover" className="hover:underline hover:text-airbnb-dark">AirCover</a></li>
              <li><a href="#safety" className="hover:underline hover:text-airbnb-dark">Anti-discrimination</a></li>
              <li><a href="#disability" className="hover:underline hover:text-airbnb-dark">Disability support</a></li>
              <li><a href="#cancellation" className="hover:underline hover:text-airbnb-dark">Cancellation options</a></li>
              <li><a href="#neighbourhood" className="hover:underline hover:text-airbnb-dark">Report neighbourhood concern</a></li>
            </ul>
          </div>

          {/* Column 2: Hosting */}
          <div>
            <h4 className="font-semibold text-airbnb-dark mb-4">Hosting</h4>
            <ul className="space-y-3 text-airbnb-light">
              <li><a href="#host" className="hover:underline hover:text-airbnb-dark">Airbnb your home</a></li>
              <li><a href="#aircover-host" className="hover:underline hover:text-airbnb-dark">AirCover for Hosts</a></li>
              <li><a href="#resources" className="hover:underline hover:text-airbnb-dark">Hosting resources</a></li>
              <li><a href="#community" className="hover:underline hover:text-airbnb-dark">Community forum</a></li>
              <li><a href="#responsibly" className="hover:underline hover:text-airbnb-dark">Hosting responsibly</a></li>
            </ul>
          </div>

          {/* Column 3: Airbnb */}
          <div>
            <h4 className="font-semibold text-airbnb-dark mb-4">Airbnb</h4>
            <ul className="space-y-3 text-airbnb-light">
              <li><a href="#newsroom" className="hover:underline hover:text-airbnb-dark">Newsroom</a></li>
              <li><a href="#features" className="hover:underline hover:text-airbnb-dark">New features</a></li>
              <li><a href="#careers" className="hover:underline hover:text-airbnb-dark">Careers</a></li>
              <li><a href="#investors" className="hover:underline hover:text-airbnb-dark">Investors</a></li>
              <li><a href="#emergency" className="hover:underline hover:text-airbnb-dark">Airbnb.org emergency stays</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-airbnb-light">
          <div className="flex flex-wrap items-center gap-2">
            <span>© 2026 Airbnb, Inc.</span>
            <span>·</span>
            <a href="#privacy" className="hover:underline text-airbnb-dark">Privacy</a>
            <span>·</span>
            <a href="#terms" className="hover:underline text-airbnb-dark">Terms</a>
            <span>·</span>
            <a href="#sitemap" className="hover:underline text-airbnb-dark">Sitemap</a>
            <span>·</span>
            <a href="#details" className="hover:underline text-airbnb-dark">Company details</a>
          </div>

          <div className="flex items-center gap-6 font-semibold text-airbnb-dark">
            <button className="flex items-center gap-1.5 hover:underline">
              <FiGlobe size={16} /> English (IN)
            </button>
            <button className="hover:underline">
              ₹ INR
            </button>
            <div className="flex items-center gap-4 text-airbnb-dark ml-2">
              <a href="#fb" aria-label="Facebook" className="hover:text-primary transition-colors">
                <FaFacebookF size={15} />
              </a>
              <a href="#tw" aria-label="Twitter" className="hover:text-primary transition-colors">
                <FaTwitter size={15} />
              </a>
              <a href="#ig" aria-label="Instagram" className="hover:text-primary transition-colors">
                <FaInstagram size={15} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
