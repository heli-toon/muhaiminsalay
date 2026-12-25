import { Link } from 'react-router-dom';

export default function Footer() {
  // Hardcode year for consistency
  const currentYear = 2027;

  const socialLinks = [
    { icon: 'bi-twitter-x', href: 'https://x.com/SalayAbdul', label: 'Twitter' },
    { icon: 'bi-facebook', href: 'https://www.facebook.com/muhaiminsalay', label: 'Facebook' },
    { icon: 'bi-linkedin', href: 'https://www.linkedin.com/in/muhaimin-salay-a653b6299/', label: 'LinkedIn' },
    { icon: 'bi-instagram', href: 'https://www.instagram.com/muhaiminsalay/', label: 'Instagram' },
    { icon: 'bi-github', href: 'https://www.github.com/heli-toon/', label: 'GitHub' },
    { icon: 'bi-whatsapp', href: 'https://wa.me/233535760503/', label: 'WhatsApp' },
    { icon: 'bi-envelope', href: 'mailto:muhaiminsalay@gmail.com', label: 'Email' },
    { icon: 'bi-globe', href: 'https://stackedbymuhaimin.blogspot.com/', label: 'Blogger' },
  ];

  return (
    <footer className="bg-gray-950/95 border-t border-gray-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & About */}
          <div>
            <Link to="/" className="flex items-center space-x-2">
              <img
                src="/images/logo.webp"
                alt="Muhaimin Salay Logo"
                width="52"
                height="52"
                className="rounded"
              />
            </Link>
            <p className="text-gray-400 text-sm mt-4">
              Websites, web apps, and desktop tools for businesses. Based in
              Accra, Ghana.
            </p>
            <div className="flex space-x-4 mt-4">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  title={link.label}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-gray-400 hover:text-orange-500 transition-colors duration-300"
                >
                  <i className={`${link.icon} text-xl`} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-white font-bold text-lg mb-4">Useful Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/portfolio#about" className="text-gray-400 hover:text-orange-500 transition-colors">
                  About Me
                </Link>
              </li>
              <li>
                <Link to="/card" className="text-gray-400 hover:text-orange-500 transition-colors">
                  Business Card
                </Link>
              </li>
              <li>
                <Link to="/portfolio#contact" className="text-gray-400 hover:text-orange-500 transition-colors">
                  Contacts
                </Link>
              </li>
              <li>
                <Link to="/salayverse" className="text-gray-400 hover:text-orange-500 transition-colors">
                  Apps
                </Link>
              </li>
              <li>
                <a
                  href="https://games.muhaiminsalay.tech/"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-gray-400 hover:text-orange-500 transition-colors inline-flex items-center gap-1"
                >
                  Playroom Games
                  <i className="bi bi-arrow-up-right text-xs" />
                </a>
              </li>
              <li>
                <Link to="/blog" className="text-gray-400 hover:text-orange-500 transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-gray-400 hover:text-orange-500 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-gray-400 hover:text-orange-500 transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>


          {/* Services */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">Services</h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Business Websites', hash: '#services' },
                { label: 'Web Apps', hash: '#services' },
                { label: 'Desktop Apps', hash: '#services' },
                { label: 'Mobile Apps', hash: '#services' },
                { label: 'CRM Tools', hash: '#services' },
                { label: 'Backend & APIs', hash: '#services' },
              ].map((service) => (
                <li key={service.label}>
                  <Link
                    to={`/portfolio${service.hash}`}
                    className="text-gray-400 hover:text-orange-500 transition-colors"
                  >
                    {service.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className='w-full'>
            <h3 className="text-white font-bold text-lg mb-4">Contact Me</h3>
            <div className="text-gray-400 text-sm">
              Accra, Ghana <br />
              <br />
              <div className='flex items-center space-x-1'>
                <strong>Phone: </strong>
                <a href="tel:+233535760503" className="text-orange-500 hover:text-orange-600 block">
                  +233 53 576 0503
                </a>
              </div>
              <div className='flex items-center space-x-1'>
                <strong>Email: </strong>
                <a href="mailto:muhaiminsalay@gmail.com" className="text-orange-500 hover:text-orange-600 block">
                  muhaiminsalay@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>
            &copy; {currentYear} <span className="text-orange-500 font-semibold">Salay Kanton</span>. All Rights Reserved.
          </p>
          <p className="mt-2">
            Designed by{' '}
            <Link to="/portfolio" className="text-orange-500 hover:text-orange-600 font-semibold">
              SALAY
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}