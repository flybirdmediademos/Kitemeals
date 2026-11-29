import React, { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import { 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Clock, 
  HelpCircle, 
  Store, 
  Bike, 
  CheckCircle2, 
  FileText 
} from 'lucide-react';

export function AboutPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
        <h1 className="text-3xl sm:text-4xl font-black text-[#181A1F] mb-4">
          About Kite Meals
        </h1>
        <p className="text-base text-[#5E6470] leading-relaxed mb-8">
          Kite Meals is an indigenous multi-restaurant food delivery platform serving the historic city of Warangal, Telangana, encompassing Hanamkonda, Kazipet, Subedari, and surrounding areas.
        </p>

        <div className="space-y-6 text-sm text-[#5E6470] leading-relaxed">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE3D5] shadow-sm">
            <h2 className="text-lg font-black text-[#181A1F] mb-3">Our Mission</h2>
            <p>
              To celebrate and deliver the rich culinary heritage of Warangal—from Telangana country chicken, spicy military hotel fries, and Bagara rice to melting ghee podi dosas and aromatic dum biryanis. We connect genuine local kitchens with food lovers through state-of-the-art dispatch, fair restaurant commissions, and secure OTP delivery verification.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE3D5] shadow-sm">
            <h2 className="text-lg font-black text-[#181A1F] mb-3">Leadership & Business Details</h2>
            <ul className="space-y-2">
              <li>• <strong>Client / Founder:</strong> Ranjith Kumar</li>
              <li>• <strong>Service Region:</strong> Warangal, Hanamkonda, Kazipet, Telangana</li>
              <li>• <strong>Headquarters:</strong> Near Public Gardens, Hanamkonda, Warangal - 506001</li>
              <li>• <strong>FSSAI Registration:</strong> 13624012000456</li>
            </ul>
          </div>
        </div>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
        <h1 className="text-3xl sm:text-4xl font-black text-[#181A1F] mb-2">
          Contact Kite Meals Warangal
        </h1>
        <p className="text-xs text-[#5E6470] mb-8">
          We are here to assist customers, restaurant partners, and delivery riders.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4 text-xs">
            <div className="bg-white rounded-3xl p-6 border border-[#EAE3D5] shadow-sm space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#FFF2EC] text-[#FF5A1F] flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-[#181A1F]">Warangal Office</div>
                  <div className="text-[#5E6470]">Near Public Gardens, Hanamkonda, Warangal, TS - 506001</div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <div className="w-9 h-9 rounded-2xl bg-[#E6F7F5] text-[#0D9488] flex items-center justify-center">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-[#181A1F]">Phone Support</div>
                  <div className="text-[#5E6470]">+91 870 245 8900</div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <div className="w-9 h-9 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-[#181A1F]">Customer & Partner Email</div>
                  <div className="text-[#5E6470]">support@kitemeals.in</div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-[#EAE3D5] shadow-sm">
            <h3 className="font-black text-sm text-[#181A1F] mb-4">Send us a Message</h3>
            {submitted ? (
              <div className="p-4 rounded-2xl bg-[#E6F7F5] text-[#0D9488] font-bold text-xs">
                ✓ Thank you! Your message was sent to our Warangal customer support desk.
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold block mb-1">Your Name</label>
                  <input required type="text" className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D5]" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Email or Phone</label>
                  <input required type="text" className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D5]" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Message</label>
                  <textarea rows="3" required className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D5]" />
                </div>
                <button type="submit" className="w-full py-2.5 rounded-xl bg-[#FF5A1F] text-white font-bold">
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}

export function HelpPage() {
  const faqs = [
    { q: 'How does Kite Meals ensure my food is delivered safely?', a: 'Every order generates a unique, tamper-proof 6-digit OTP visible only on your authenticated order screen. The delivery partner must enter this OTP at your doorstep, and only after successful verification is the order marked Delivered.' },
    { q: 'Which areas in Warangal does Kite Meals deliver to?', a: 'We deliver across Hanamkonda, Kazipet, Subedari, Nakkalagutta, Hunter Road, Waddepally, Kishanpura, and central Warangal City.' },
    { q: 'Can I order from multiple restaurants in one cart?', a: 'To ensure freshly cooked, piping hot food arrives in under 35 minutes, we maintain one restaurant per cart. If you pick items from another restaurant, you can easily discard or finalize your current cart.' },
    { q: 'What payment methods are supported?', a: 'We support Instant Online Payments (UPI, Cards, NetBanking) and Cash on Delivery (COD).' }
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
        <h1 className="text-3xl sm:text-4xl font-black text-[#181A1F] mb-2">Help & FAQs</h1>
        <p className="text-xs text-[#5E6470] mb-8">Frequently asked questions about Kite Meals in Warangal</p>

        <div className="space-y-4">
          {faqs.map((f, idx) => (
            <div key={idx} className="bg-white rounded-3xl p-6 border border-[#EAE3D5] shadow-sm">
              <h3 className="font-black text-sm text-[#181A1F] mb-2">{f.q}</h3>
              <p className="text-xs text-[#5E6470] leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}

export function LegalTermsPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full text-xs text-[#5E6470] leading-relaxed space-y-6">
        <h1 className="text-3xl font-black text-[#181A1F]">Terms & Conditions</h1>
        <p>Last updated: September 2026. Governing operations in Warangal, Telangana.</p>
        <div className="bg-white rounded-3xl p-6 border border-[#EAE3D5] space-y-4">
          <h2 className="font-bold text-sm text-[#181A1F]">1. Platform Services</h2>
          <p>Kite Meals operates an online technology platform enabling customers to discover, order, and arrange delivery of food items prepared by independent restaurant partners in Warangal, Telangana.</p>
          <h2 className="font-bold text-sm text-[#181A1F]">2. Secure OTP Confirmation</h2>
          <p>To prevent delivery fraud and incorrect package handoffs, customers must provide their order-specific OTP to the assigned delivery partner upon physical delivery.</p>
          <h2 className="font-bold text-sm text-[#181A1F]">3. Pricing and Taxes</h2>
          <p>Prices displayed on the platform reflect restaurant menu tariffs plus applicable GST and packaging charges as configured by each partner.</p>
        </div>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full text-xs text-[#5E6470] leading-relaxed space-y-6">
        <h1 className="text-3xl font-black text-[#181A1F]">Privacy Policy</h1>
        <p>Kite Meals is committed to protecting the privacy of customers, restaurants, and riders in Warangal.</p>
        <div className="bg-white rounded-3xl p-6 border border-[#EAE3D5] space-y-4">
          <h2 className="font-bold text-sm text-[#181A1F]">Data Collection & Usage</h2>
          <p>We collect customer contact numbers, delivery addresses, and order histories strictly to fulfill food deliveries and process customer support inquiries. Location data is collected with explicit permission during delivery.</p>
          <h2 className="font-bold text-sm text-[#181A1F]">No OTP Sharing</h2>
          <p>We never share customer delivery OTPs with delivery partners or external parties prior to delivery confirmation.</p>
        </div>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}

export function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full text-xs text-[#5E6470] leading-relaxed space-y-6">
        <h1 className="text-3xl font-black text-[#181A1F]">Cancellation & Refund Policy</h1>
        <div className="bg-white rounded-3xl p-6 border border-[#EAE3D5] space-y-4">
          <h2 className="font-bold text-sm text-[#181A1F]">Restaurant Rejection Refunds</h2>
          <p>If a restaurant declines an order due to ingredient unavailability or high capacity, any online payment is automatically refunded back to the source payment method.</p>
          <h2 className="font-bold text-sm text-[#181A1F]">Order Cancellation</h2>
          <p>Orders can be cancelled before kitchen confirmation. Once a restaurant accepts an order and begins cooking, cancellations are subject to restaurant verification.</p>
        </div>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}

export function PartnerWithUsPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full text-xs text-[#5E6470] leading-relaxed space-y-6">
        <h1 className="text-3xl font-black text-[#181A1F]">Partner With Kite Meals</h1>
        <p className="text-sm">Grow your restaurant business in Warangal, Hanamkonda & Kazipet with Kite Meals.</p>
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE3D5] space-y-4">
          <h2 className="font-bold text-sm text-[#181A1F]">Why Partner With Kite Meals?</h2>
          <p>• Transparent commission rates designed for local kitchens.</p>
          <p>• Dedicated restaurant tablet dashboard with sound alerts and item stock controls.</p>
          <p>• Reliable local delivery fleet covering all Warangal pin codes.</p>
          <div className="pt-4">
            <a href="mailto:partner@kitemeals.in" className="inline-block px-5 py-2.5 rounded-full bg-[#FF5A1F] text-white font-bold">
              Submit Restaurant Application
            </a>
          </div>
        </div>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}

export function BecomeDeliveryPartnerPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#181A1F] flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full text-xs text-[#5E6470] leading-relaxed space-y-6">
        <h1 className="text-3xl font-black text-[#181A1F]">Become a Kite Meals Delivery Partner</h1>
        <p className="text-sm">Earn on your own schedule delivering food across Warangal.</p>
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE3D5] space-y-4">
          <h2 className="font-bold text-sm text-[#181A1F]">Benefits of Joining the Warangal Fleet</h2>
          <p>• Earn ₹45+ per delivery with transparent daily settlements.</p>
          <p>• Flexible shifts: Work morning tiffins, lunch hours, or evening biryani runs.</p>
          <p>• Safe OTP-verified delivery handoffs for dispute-free completions.</p>
          <div className="pt-4">
            <a href="/delivery-partner/login" className="inline-block px-5 py-2.5 rounded-full bg-[#2563EB] text-white font-bold">
              Register as Delivery Rider
            </a>
          </div>
        </div>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
