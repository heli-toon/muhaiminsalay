import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const { pathname } = useLocation();
  const hasMobileBottomNav = pathname.replace(/\/+$/, '') === '/salayverse';

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <>
      {isVisible && (
        <button
          onClick={scrollToTop}
          className={`fixed right-8 bg-[#f6700d] hover:bg-[#EA3500] text-white p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 hover:cursor-pointer z-50 ${
            hasMobileBottomNav ? 'bottom-24 md:bottom-8' : 'bottom-8'
          }`}
          aria-label="Back to top"
        >
          <i className="bi bi-arrow-up text-xl"></i>
        </button>
      )}
    </>
  );
}
