// Mock CMS Content
import { MockBanner, MockPage } from './types';

export const mockBanners: MockBanner[] = [
  {
    id: 'banner-1',
    title: 'New Spring Collection',
    subtitle: 'Up to 40% Off',
    imageUrl: '/images/banners/banner-1.jpg',
    mobileImageUrl: '/images/banners/banner-1-mobile.jpg',
    link: '/categories/women',
    cta: 'Shop Now',
    position: 1,
    isActive: true,
  },
  {
    id: 'banner-2',
    title: 'Flash Sale Weekend',
    subtitle: 'Limited Time Deals',
    imageUrl: '/images/banners/banner-2.jpg',
    mobileImageUrl: '/images/banners/banner-2-mobile.jpg',
    link: '/products?flashSale=true',
    cta: 'View Deals',
    position: 2,
    isActive: true,
  },
  {
    id: 'banner-3',
    title: 'Electronics Festival',
    subtitle: 'Best Prices Guaranteed',
    imageUrl: '/images/banners/banner-3.jpg',
    mobileImageUrl: '/images/banners/banner-3-mobile.jpg',
    link: '/categories/electronics',
    cta: 'Explore',
    position: 3,
    isActive: true,
  },
];

export const mockPages: MockPage[] = [
  {
    id: 'page-about',
    title: 'About Us',
    slug: 'about',
    content: `
      <h2>Welcome to Fitzy</h2>
      <p>Fitzy is Bangladesh's premier online shopping destination, offering a wide range of quality products at competitive prices. Founded in 2024, we have grown to become one of the most trusted e-commerce platforms in the country.</p>
      
      <h3>Our Mission</h3>
      <p>To provide our customers with an exceptional shopping experience through quality products, competitive prices, and outstanding customer service.</p>
      
      <h3>What We Offer</h3>
      <ul>
        <li><strong>Wide Selection:</strong> From fashion to electronics, home goods to beauty products</li>
        <li><strong>Quality Assurance:</strong> Every product is verified for authenticity</li>
        <li><strong>Fast Delivery:</strong> Same-day delivery in Dhaka, 3-5 days nationwide</li>
        <li><strong>Easy Returns:</strong> 7-day hassle-free return policy</li>
        <li><strong>Secure Payments:</strong> Multiple payment options including COD</li>
      </ul>
      
      <h3>Our Values</h3>
      <p>At Fitzy, we believe in:</p>
      <ul>
        <li>Customer satisfaction above all</li>
        <li>Transparency and honesty</li>
        <li>Continuous improvement</li>
        <li>Supporting local brands and businesses</li>
      </ul>
      
      <h3>Contact Us</h3>
      <p>Have questions? We're here to help!</p>
      <ul>
        <li>📞 Phone: +880 1700-000000</li>
        <li>✉️ Email: support@fitzy.com</li>
        <li>📍 Address: 123 Main Street, Dhaka 1205, Bangladesh</li>
      </ul>
    `,
    metaTitle: 'About Us | Fitzy - Online Shopping Bangladesh',
    metaDescription: 'Learn about Fitzy, Bangladesh\'s trusted online shopping destination. Quality products, fast delivery, and excellent customer service.',
  },
  {
    id: 'page-privacy',
    title: 'Privacy Policy',
    slug: 'privacy',
    content: `
      <h2>Privacy Policy</h2>
      <p><em>Last updated: February 25, 2026</em></p>
      
      <p>At Fitzy, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website or make a purchase from us.</p>
      
      <h3>Information We Collect</h3>
      <h4>Personal Information</h4>
      <p>When you make a purchase or register on our site, we may collect:</p>
      <ul>
        <li>Name and contact information (email, phone number)</li>
        <li>Billing and shipping addresses</li>
        <li>Payment information (processed securely)</li>
        <li>Order history and preferences</li>
      </ul>
      
      <h4>Automatically Collected Information</h4>
      <ul>
        <li>IP address and browser type</li>
        <li>Device information</li>
        <li>Browsing behavior on our site</li>
        <li>Cookies and similar technologies</li>
      </ul>
      
      <h3>How We Use Your Information</h3>
      <ul>
        <li>Process and fulfill your orders</li>
        <li>Send order confirmations and updates</li>
        <li>Provide customer support</li>
        <li>Send marketing communications (with your consent)</li>
        <li>Improve our website and services</li>
        <li>Prevent fraud and ensure security</li>
      </ul>
      
      <h3>Information Sharing</h3>
      <p>We do not sell your personal information. We may share data with:</p>
      <ul>
        <li>Delivery partners to fulfill orders</li>
        <li>Payment processors for transactions</li>
        <li>Service providers who assist our operations</li>
        <li>Legal authorities when required by law</li>
      </ul>
      
      <h3>Data Security</h3>
      <p>We implement appropriate security measures to protect your data. However, no method of transmission over the Internet is 100% secure.</p>
      
      <h3>Your Rights</h3>
      <p>You have the right to:</p>
      <ul>
        <li>Access your personal data</li>
        <li>Correct inaccurate information</li>
        <li>Request deletion of your data</li>
        <li>Opt-out of marketing communications</li>
      </ul>
      
      <h3>Contact Us</h3>
      <p>For privacy-related inquiries, contact us at privacy@fitzy.com</p>
    `,
    metaTitle: 'Privacy Policy | Fitzy',
    metaDescription: 'Read Fitzy\'s privacy policy to understand how we collect, use, and protect your personal information.',
  },
  {
    id: 'page-terms',
    title: 'Terms & Conditions',
    slug: 'terms',
    content: `
      <h2>Terms & Conditions</h2>
      <p><em>Last updated: February 25, 2026</em></p>
      
      <p>Welcome to Fitzy. By accessing and using our website, you agree to comply with these Terms & Conditions.</p>
      
      <h3>1. Use of Website</h3>
      <ul>
        <li>You must be at least 18 years old to make purchases</li>
        <li>You agree to provide accurate and complete information</li>
        <li>You are responsible for maintaining account security</li>
        <li>Unauthorized use may result in account termination</li>
      </ul>
      
      <h3>2. Products and Pricing</h3>
      <ul>
        <li>All prices are in Bangladeshi Taka (BDT)</li>
        <li>Prices are subject to change without notice</li>
        <li>We strive for accuracy but errors may occur</li>
        <li>We reserve the right to cancel orders with pricing errors</li>
      </ul>
      
      <h3>3. Orders and Payment</h3>
      <ul>
        <li>Order confirmation does not guarantee availability</li>
        <li>We accept COD, bKash, Nagad, and Rocket</li>
        <li>Payment must be verified before shipping</li>
        <li>We may cancel suspicious orders</li>
      </ul>
      
      <h3>4. Shipping and Delivery</h3>
      <ul>
        <li>Delivery times are estimates, not guarantees</li>
        <li>Risk of loss transfers upon delivery</li>
        <li>Inspect packages before accepting</li>
        <li>Report damage within 24 hours</li>
      </ul>
      
      <h3>5. Returns and Refunds</h3>
      <ul>
        <li>7-day return policy for eligible items</li>
        <li>Items must be unused and in original packaging</li>
        <li>Some items are non-returnable (see Returns Policy)</li>
        <li>Refunds processed within 7-10 business days</li>
      </ul>
      
      <h3>6. Intellectual Property</h3>
      <p>All content on this website is owned by Fitzy and protected by copyright laws. Unauthorized use is prohibited.</p>
      
      <h3>7. Limitation of Liability</h3>
      <p>Fitzy shall not be liable for any indirect, incidental, or consequential damages arising from the use of our services.</p>
      
      <h3>8. Changes to Terms</h3>
      <p>We may update these terms at any time. Continued use of the website constitutes acceptance of changes.</p>
      
      <h3>9. Contact</h3>
      <p>Questions about these terms? Contact us at legal@fitzy.com</p>
    `,
    metaTitle: 'Terms & Conditions | Fitzy',
    metaDescription: 'Read Fitzy\'s terms and conditions for using our website and services.',
  },
  {
    id: 'page-returns',
    title: 'Returns Policy',
    slug: 'returns',
    content: `
      <h2>Returns & Refund Policy</h2>
      <p><em>Last updated: February 25, 2026</em></p>
      
      <p>We want you to be completely satisfied with your purchase. If you're not happy, we're here to help.</p>
      
      <h3>Return Window</h3>
      <p>You have <strong>7 days</strong> from the date of delivery to initiate a return.</p>
      
      <h3>Eligibility for Returns</h3>
      <p>To be eligible for a return, items must be:</p>
      <ul>
        <li>Unused and in original condition</li>
        <li>In original packaging with all tags attached</li>
        <li>Accompanied by the original receipt or order confirmation</li>
      </ul>
      
      <h3>Non-Returnable Items</h3>
      <p>The following items cannot be returned:</p>
      <ul>
        <li>Intimate apparel and swimwear</li>
        <li>Beauty products (if opened or used)</li>
        <li>Personalized or customized items</li>
        <li>Items marked as "Final Sale"</li>
        <li>Gift cards</li>
      </ul>
      
      <h3>How to Return</h3>
      <ol>
        <li>Log in to your account and go to Order History</li>
        <li>Select the order and item you wish to return</li>
        <li>Choose your reason for return</li>
        <li>Submit return request</li>
        <li>We will arrange pickup or provide shipping instructions</li>
      </ol>
      
      <h3>Return Shipping</h3>
      <ul>
        <li><strong>Defective/Wrong Items:</strong> Free return shipping</li>
        <li><strong>Change of Mind:</strong> Customer pays return shipping</li>
        <li>We can arrange pickup for an additional fee</li>
      </ul>
      
      <h3>Refund Process</h3>
      <ul>
        <li>Refunds are processed within 7-10 business days after we receive the item</li>
        <li>COD orders: Refund via bKash/Nagad</li>
        <li>Online payments: Refund to original payment method</li>
      </ul>
      
      <h3>Exchanges</h3>
      <p>We currently don't offer direct exchanges. Please return the item and place a new order.</p>
      
      <h3>Damaged or Defective Items</h3>
      <p>If you receive a damaged or defective item:</p>
      <ul>
        <li>Contact us within 24 hours of delivery</li>
        <li>Provide photos of the damage</li>
        <li>We will arrange a free return and replacement/refund</li>
      </ul>
      
      <h3>Contact Returns Team</h3>
      <p>📞 +880 1700-000000 | ✉️ returns@fitzy.com</p>
    `,
    metaTitle: 'Returns Policy | Fitzy',
    metaDescription: 'Learn about Fitzy\'s easy 7-day return policy. Hassle-free returns and quick refunds.',
  },
  {
    id: 'page-shipping',
    title: 'Shipping Policy',
    slug: 'shipping',
    content: `
      <h2>Shipping & Delivery Information</h2>
      <p><em>Last updated: February 25, 2026</em></p>
      
      <h3>Delivery Areas</h3>
      <p>We deliver to all districts across Bangladesh.</p>
      
      <h3>Shipping Rates</h3>
      <table>
        <tr>
          <th>Location</th>
          <th>Standard Delivery</th>
          <th>Estimated Time</th>
        </tr>
        <tr>
          <td>Inside Dhaka</td>
          <td>৳60</td>
          <td>1-2 business days</td>
        </tr>
        <tr>
          <td>Outside Dhaka</td>
          <td>৳120</td>
          <td>3-5 business days</td>
        </tr>
        <tr>
          <td>Express (Dhaka Only)</td>
          <td>৳150</td>
          <td>Same day / Next day</td>
        </tr>
      </table>
      
      <h3>Free Shipping</h3>
      <p>Enjoy <strong>FREE shipping</strong> on orders over ৳2000!</p>
      
      <h3>Order Processing</h3>
      <ul>
        <li>Orders placed before 2 PM are processed same day</li>
        <li>Orders after 2 PM are processed next business day</li>
        <li>Weekend orders are processed on Sunday</li>
      </ul>
      
      <h3>Order Tracking</h3>
      <p>Once your order ships, you will receive:</p>
      <ul>
        <li>SMS notification with tracking number</li>
        <li>Email with tracking link</li>
        <li>Track anytime at fitzy.com/tracking</li>
      </ul>
      
      <h3>Delivery Instructions</h3>
      <ul>
        <li>Provide accurate address and phone number</li>
        <li>Someone must be available to receive the package</li>
        <li>Courier will call before delivery</li>
        <li>Inspect package before accepting</li>
      </ul>
      
      <h3>Failed Delivery</h3>
      <p>If delivery is unsuccessful:</p>
      <ul>
        <li>Courier will attempt delivery twice</li>
        <li>We will contact you to reschedule</li>
        <li>Unclaimed packages returned after 7 days</li>
      </ul>
      
      <h3>Holiday Shipping</h3>
      <p>During peak seasons (Eid, Puja), delivery times may be extended. We recommend ordering early.</p>
      
      <h3>Contact</h3>
      <p>For shipping inquiries: 📞 +880 1700-000000 | ✉️ shipping@fitzy.com</p>
    `,
    metaTitle: 'Shipping Policy | Fitzy',
    metaDescription: 'Learn about Fitzy\'s shipping rates, delivery times, and free shipping policy. Fast delivery across Bangladesh.',
  },
  {
    id: 'page-contact',
    title: 'Contact Us',
    slug: 'contact',
    content: `
      <h2>Contact Us</h2>
      <p>We're here to help! Reach out to us through any of the following channels.</p>
      
      <h3>Customer Support</h3>
      <ul>
        <li>📞 <strong>Phone:</strong> +880 1700-000000</li>
        <li>✉️ <strong>Email:</strong> support@fitzy.com</li>
        <li>💬 <strong>Live Chat:</strong> Available 10 AM - 8 PM</li>
      </ul>
      
      <h3>Business Hours</h3>
      <p>Saturday - Thursday: 10:00 AM - 8:00 PM<br>Friday: Closed</p>
      
      <h3>Office Address</h3>
      <p>Fitzy E-commerce Ltd.<br>
      123 Main Street, Level 5<br>
      Dhaka 1205, Bangladesh</p>
      
      <h3>Department Contacts</h3>
      <ul>
        <li><strong>Sales:</strong> sales@fitzy.com</li>
        <li><strong>Returns:</strong> returns@fitzy.com</li>
        <li><strong>Partnerships:</strong> partners@fitzy.com</li>
        <li><strong>Press:</strong> press@fitzy.com</li>
      </ul>
      
      <h3>Follow Us</h3>
      <p>Stay connected for updates, deals, and more!</p>
      <ul>
        <li>Facebook: @FitzyBD</li>
        <li>Instagram: @fitzy.bd</li>
        <li>YouTube: Fitzy Bangladesh</li>
      </ul>
    `,
    metaTitle: 'Contact Us | Fitzy',
    metaDescription: 'Get in touch with Fitzy customer support. We\'re here to help with orders, returns, and more.',
  },
];

// Helper functions
export function getPageBySlug(slug: string): MockPage | undefined {
  return mockPages.find(p => p.slug === slug);
}

export function getActiveBanners(): MockBanner[] {
  return mockBanners.filter(b => b.isActive).sort((a, b) => a.position - b.position);
}
