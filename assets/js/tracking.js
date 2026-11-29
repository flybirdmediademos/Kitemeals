/**
 * Fly Bird Media - Analytics & Google Tag Manager Loader
 * Project: Kite Meals (Warangal, Telangana)
 * Platform: Cloudflare Static (Pages)
 * 
 * Rules:
 * 1. Tracking fires ONLY in Production.
 * 2. Staging (*.pages.dev) and Localhost are NEVER tracked.
 * 3. In staging/local, dynamic noindex meta tag is enforced.
 */

(function () {
    'use strict';

    // 1. Environment & Configuration Detection
    const hostname = window.location.hostname;
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('192.168.');
    const isPagesDevStaging = hostname.endsWith('pages.dev');
    const isProduction = !isLocalhost && !isPagesDevStaging;

    // GTM Container ID (Populate via <meta name="gtm-id" content="GTM-XXXXXXX">)
    const metaGtm = document.querySelector('meta[name="gtm-id"]');
    const GTM_ID = metaGtm ? metaGtm.getAttribute('content').trim() : '';

    // 2. Ensure Staging is NEVER Indexed by Search Engines
    if (!isProduction) {
        let robotsMeta = document.querySelector('meta[name="robots"]');
        if (!robotsMeta) {
            robotsMeta = document.createElement('meta');
            robotsMeta.setAttribute('name', 'robots');
            document.head.appendChild(robotsMeta);
        }
        robotsMeta.setAttribute('content', 'noindex, nofollow');
        console.log('[SEO] Non-production environment detected (' + hostname + '). Enforced <meta name="robots" content="noindex, nofollow">');
    }

    // 3. Initialize dataLayer safely
    window.dataLayer = window.dataLayer || [];

    // Structured event tracking helper
    window.trackEvent = function (eventName, eventParams) {
        const payload = Object.assign({
            event: eventName,
            timestamp: new Date().toISOString()
        }, eventParams || {});

        window.dataLayer.push(payload);
        if (!isProduction) {
            console.log('[Analytics Debug] Event fired:', eventName, payload);
        }
    };

    // 4. Predefined Lead, Contact & E-Commerce Event Helpers
    window.Analytics = {
        generateLead: function (formName, leadData) {
            window.trackEvent('generate_lead', {
                form_name: formName || 'Order / Contact Form',
                lead_data: leadData || {}
            });
        },
        clickWhatsApp: function (label, targetUrl) {
            window.trackEvent('click_whatsapp', {
                button_label: label || 'WhatsApp Support',
                target_url: targetUrl || ''
            });
        },
        clickCall: function (phoneNumber) {
            window.trackEvent('click_call', {
                phone_number: phoneNumber || '+91 98765 43210'
            });
        },
        // E-commerce & Food Ordering events
        viewItem: function (item) {
            window.trackEvent('view_item', {
                currency: 'INR',
                value: item.price || 0,
                items: [item]
            });
        },
        addToCart: function (item) {
            window.trackEvent('add_to_cart', {
                currency: 'INR',
                value: item.price || 0,
                items: [item]
            });
        },
        beginCheckout: function (items, totalValue) {
            window.trackEvent('begin_checkout', {
                currency: 'INR',
                value: totalValue || 0,
                items: items || []
            });
        },
        purchase: function (transactionId, items, totalValue) {
            window.trackEvent('purchase', {
                transaction_id: transactionId,
                currency: 'INR',
                value: totalValue || 0,
                items: items || []
            });
        }
    };

    // 5. Load Google Tag Manager (PRODUCTION ONLY)
    if (isProduction && GTM_ID && GTM_ID !== 'GTM-XXXXXXX' && GTM_ID.startsWith('GTM-')) {
        // Head script injection
        (function (w, d, s, l, i) {
            w[l] = w[l] || [];
            w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
            const f = d.getElementsByTagName(s)[0];
            const j = d.createElement(s);
            const dl = l !== 'dataLayer' ? '&l=' + l : '';
            j.async = true;
            j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
            f.parentNode.insertBefore(j, f);
        })(window, document, 'script', 'dataLayer', GTM_ID);

        // Body noscript injection
        window.addEventListener('DOMContentLoaded', function () {
            const noscript = document.createElement('noscript');
            const iframe = document.createElement('iframe');
            iframe.src = 'https://www.googletagmanager.com/ns.html?id=' + GTM_ID;
            iframe.height = '0';
            iframe.width = '0';
            iframe.style.display = 'none';
            iframe.style.visibility = 'hidden';
            noscript.appendChild(iframe);
            document.body.insertBefore(noscript, document.body.firstChild);
        });

        console.log('[Tracking] GTM initialized for container: ' + GTM_ID);
    } else {
        if (!isProduction) {
            console.log('[Tracking] GTM disabled: Running in non-production mode (' + hostname + ').');
        } else {
            console.log('[Tracking] GTM disabled: GTM_ID is empty or not configured.');
        }
    }

    // 6. Automatically attach listeners to WhatsApp and Phone clicks
    document.addEventListener('DOMContentLoaded', function () {
        // Attach to tel: links
        document.querySelectorAll('a[href^="tel:"]').forEach(function (link) {
            link.addEventListener('click', function () {
                window.Analytics.clickCall(this.getAttribute('href').replace('tel:', ''));
            });
        });

        // Attach to WhatsApp links
        document.querySelectorAll('a[href*="wa.me"], a[href*="whatsapp.com"]').forEach(function (link) {
            link.addEventListener('click', function () {
                const text = this.innerText.trim() || 'WhatsApp CTA';
                window.Analytics.clickWhatsApp(text, this.getAttribute('href'));
            });
        });
    });
})();
