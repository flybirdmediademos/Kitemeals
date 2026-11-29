import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  ShieldCheck, 
  Store, 
  Bike, 
  User, 
  Lock, 
  Mail, 
  ArrowRight, 
  Sparkles,
  AlertCircle
} from 'lucide-react';
import KiteLogo from '../components/KiteLogo';
import { useAuth } from '../context/AuthContext';

export default function AuthLoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, user } = useAuth();

  // Determine portal role from path
  let role = 'customer';
  let title = 'Customer Sign In';
  let roleIcon = User;
  let redirectDefault = '/';

  if (location.pathname.includes('/restaurant')) {
    role = 'restaurant';
    title = 'Restaurant Partner Portal';
    roleIcon = Store;
    redirectDefault = '/restaurant/dashboard';
  } else if (location.pathname.includes('/delivery-partner')) {
    role = 'delivery_partner';
    title = 'Delivery Partner Portal';
    roleIcon = Bike;
    redirectDefault = '/delivery-partner/dashboard';
  } else if (location.pathname.includes('/admin')) {
    role = 'admin';
    title = 'Super Admin Control Center';
    roleIcon = ShieldCheck;
    redirectDefault = '/admin/dashboard';
  }

  // Pre-fill demo accounts for effortless testing
  const demoAccounts = {
    customer: { email: 'customer@kitemeals.in', password: 'customer123', label: 'Sneha Sharma (Customer)' },
    restaurant: { email: 'kakatiya@kitemeals.in', password: 'rest123', label: 'Kakatiya Military Hotel (Kitchen)' },
    delivery_partner: { email: 'ravi.rider@kitemeals.in', password: 'partner123', label: 'Ravi Teja (Delivery Rider)' },
    admin: { email: 'admin@kitemeals.in', password: 'admin123', label: 'Ranjith Kumar (Platform Admin)' }
  };

  const defaultCreds = demoAccounts[role];

  const [email, setEmail] = useState(defaultCreds.email);
  const [password, setPassword] = useState(defaultCreds.password);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setEmail(defaultCreds.email);
    setPassword(defaultCreds.password);
    setError('');
  }, [role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await login(email, password, role);
      navigate(redirectDefault);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const IconComponent = roleIcon;

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col justify-center py-12 sm:px-6 lg:px-8 selection:bg-[#FF5A1F] selection:text-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <KiteLogo size="large" showTagline={true} className="justify-center mb-6" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF2EC] text-[#FF5A1F] text-xs font-black uppercase tracking-wider mb-2">
          <IconComponent className="w-3.5 h-3.5" />
          <span>{role.replace('_', ' ')} login</span>
        </div>
        <h2 className="text-2xl font-black text-[#181A1F] tracking-tight">
          {title}
        </h2>
        <p className="text-xs text-[#5E6470] mt-1">
          Serving Warangal, Hanamkonda & Kazipet
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl border border-[#EAE3D5] shadow-xl space-y-6">
          
          {/* Quick Demo Autofill Notice */}
          <div className="p-3.5 rounded-2xl bg-[#FFFDF9] border border-[#EAE3D5] text-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#FF5A1F] mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pre-Filled Demo Account</span>
            </div>
            <p className="text-[11px] text-[#5E6470]">
              Logging in as: <strong className="text-[#181A1F]">{defaultCreds.label}</strong>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-[#181A1F] block mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8E95A2]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D5] font-semibold text-[#181A1F] focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-[#181A1F] block mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8E95A2]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D5] font-semibold text-[#181A1F] focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-2xl bg-red-50 text-red-600 text-xs font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-2xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-black text-xs shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick links to other portals */}
          <div className="pt-4 border-t border-[#F2ECE1] text-center text-xs text-[#5E6470] space-y-2">
            <p>Need a different portal?</p>
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/login" className="font-bold text-[#FF5A1F] hover:underline">Customer</Link>
              <span>•</span>
              <Link to="/restaurant/login" className="font-bold text-[#FF5A1F] hover:underline">Restaurant</Link>
              <span>•</span>
              <Link to="/delivery-partner/login" className="font-bold text-[#FF5A1F] hover:underline">Delivery Partner</Link>
              <span>•</span>
              <Link to="/admin/login" className="font-bold text-[#FF5A1F] hover:underline">Admin</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
