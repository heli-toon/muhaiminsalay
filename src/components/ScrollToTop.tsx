import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash && location.hash.length > 1) {
      const targetId = decodeURIComponent(location.hash.slice(1));
      let attempts = 0;
      let rafId = 0;

      const scrollToTarget = () => {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        // Retry across animation frames in case the target mounts after route transition.
        if (attempts < 20) {
          attempts += 1;
          rafId = requestAnimationFrame(scrollToTarget);
        }
      };

      rafId = requestAnimationFrame(scrollToTarget);
      return () => cancelAnimationFrame(rafId);
    }

    // Reset scroll position on route changes without a hash target.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.key, location.pathname, location.search, location.hash]);

  return null;
}

