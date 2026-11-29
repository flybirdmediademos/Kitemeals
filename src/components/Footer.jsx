import React from 'react';
import { Link } from 'react-router-dom';
import KiteLogo from './KiteLogo';
import { ShieldCheck, MapPin, Phone, Mail, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0B1E13] text-white pt-16 pb-28 md:pb-16 mt-20 border-t border-[#1C452C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Four Mandatory Direct Login Portals Box */}
        <div className="bg-[#102B1B] rounded-3xl p-6 sm:p-8 mb-12 border border-[#1E4D30] shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#1E4D30]">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E8590C]/20 text-[#FB923C] border border-[#E8590C]/30">
                <ShieldCheck className="w-3.5 h-3.5" /> Direct Access Portals
              </span>
              <h3 className="text-xl font-extrabold text-white mt-2">
                Kite Meals Role Dashboards
              </h3>
              <p className="text-xs text-[#A7F3D0]/80 mt-1">
                Dedicated secure sign-in portals for Warangal customers, restaurant partners, delivery fleet, and system administration.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
            <Link
              to="/admin/login"
              className="flex flex-col p-4 rounded-2xl bg-[#0D2417] hover:bg-[#133522] border border-[#183E28] hover:border-[#A78BFA] transition-all group"
            >
              <span className="text-xs font-bold text-[#A78BFA] group-hover:text-white">Role: Super Admin</span>
              <span className="text-sm font-extrabold text-white mt-1 group-hover:text-[#A78BFA] flex items-center justify-between">
                Admin Login
                <span className="text-xs font-mono text-[#6E8878]">/admin/login</span>
              </span>
              <span className="text-[11px] text-[#A7F3D0]/60 mt-1">Platform control & audits</span>
            </Link>

            <Link
              to="/login"
              className="flex flex-col p-4 rounded-2xl bg-[#0D2417] hover:bg-[#133522] border border-[#183E28] hover:border-[#4ADE80] transition-all group"
            >
              <span className="text-xs font-bold text-[#4ADE80] group-hover:text-white">Role: Food Lover</span>
              <span className="text-sm font-extrabold text-white mt-1 group-hover:text-[#4ADE80] flex items-center justify-between">
                Customer Login
                <span className="text-xs font-mono text-[#6E8878]">/login</span>
              </span>
              <span className="text-[11px] text-[#A7F3D0]/60 mt-1">Orders & live OTP tracking</span>
            </Link>

            <Link
              to="/restaurant/login"
              className="flex flex-col p-4 rounded-2xl bg-[#0D2417] hover:bg-[#133522] border border-[#183E28] hover:border-[#FB923C] transition-all group"
            >
              <span className="text-xs font-bold text-[#FB923C] group-hover:text-white">Role: Kitchen Partner</span>
              <span className="text-sm font-extrabold text-white mt-1 group-hover:text-[#FB923C] flex items-center justify-between">
                Restaurant Login
                <span className="text-xs font-mono text-[#6E8878]">/restaurant/login</span>
              </span>
              <span className="text-[11px] text-[#A7F3D0]/60 mt-1">Live orders & kitchen prep</span>
            </Link>

            <Link
              to="/delivery-partner/login"
              className="flex flex-col p-4 rounded-2xl bg-[#0D2417] hover:bg-[#133522] border border-[#183E28] hover:border-[#60A5FA] transition-all group"
            >
              <span className="text-xs font-bold text-[#60A5FA] group-hover:text-white">Role: Delivery Fleet</span>
              <span className="text-sm font-extrabold text-white mt-1 group-hover:text-[#60A5FA] flex items-center justify-between">
                Delivery Partner Login
                <span className="text-xs font-mono text-[#6E8878]">/delivery-partner/login</span>
              </span>
              <span className="text-[11px] text-[#A7F3D0]/60 mt-1">Accept orders & verify OTP</span>
            </Link>
          </div>
        </div>

        {/* Footer Navigation Columns */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 pb-12 border-b border-[#1C452C]">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="inline-block bg-white p-2.5 rounded-2xl shadow-md border border-[#C5DEC8]">
              <KiteLogo showTagline={false} size="small" />
            </div>
            <p className="text-sm text-[#A7F3D0]/80 max-w-sm leading-relaxed">
              Warangal’s favourite flavours delivered to your doorstep. Built exclusively for food lovers across Hanamkonda, Kazipet, Subedari, and greater Warangal, Telangana.
            </p>
            <div className="space-y-2 text-xs text-[#A7F3D0]/70 pt-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#E8590C]" />
                <span>Headquarters: Near Public Gardens, Hanamkonda, Warangal, Telangana - 506001</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#4ADE80]" />
                <span>Support: +91 870 245 8900</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#60A5FA]" />
                <span>Email: support@kitemeals.in</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Company</h4>
            <ul className="space-y-2.5 text-xs text-[#A7F3D0]/70">
              <li><Link to="/about" className="hover:text-white transition-colors">About Kite Meals</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link to="/partner-with-us" className="hover:text-white transition-colors">Partner With Us</Link></li>
              <li><Link to="/become-delivery-partner" className="hover:text-white transition-colors">Become a Delivery Partner</Link></li>
              <li><Link to="/help" className="hover:text-white transition-colors">Help & Support</Link></li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Legal & Safety</h4>
            <ul className="space-y-2.5 text-xs text-[#A7F3D0]/70">
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/refund-policy" className="hover:text-white transition-colors">Cancellation & Refund Policy</Link></li>
              <li><span className="text-[#6E8878]">FSSAI Lic: 13624012000456</span></li>
            </ul>
          </div>

          {/* Service Zones */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Warangal Zones</h4>
            <ul className="space-y-2 text-xs text-[#A7F3D0]/70">
              <li>• Hanamkonda (506001)</li>
              <li>• Kazipet & NIT (506003)</li>
              <li>• Subedari & Arts College</li>
              <li>• Nakkalagutta</li>
              <li>• Hunter Road & KMC</li>
              <li>• Waddepally & KU Area</li>
            </ul>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E8878]">
          <p>© {new Date().getFullYear()} Kite Meals. All rights reserved. Platform Client: <strong className="text-white font-semibold">Ranjith Kumar</strong>.</p>
          <div className="flex items-center gap-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-[#E8590C] fill-[#E8590C]" />
            <span>for Warangal, Telangana</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
