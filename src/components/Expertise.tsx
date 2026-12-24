import { useEffect } from "react";
import { Link } from "react-router-dom";
import AOS from "aos";

function Expertise() {
  useEffect(() => {
    AOS.init({ duration: 800, once: true, easing: "ease-out" });
  }, []);

  const services = [
    {
      icon: "bi bi-globe2",
      title: "Business Websites",
      description: "A clear website that tells customers who you are, what you sell, and how to reach you. I build it to work on phones, load fast on weak connections, and make it easy for people to contact you or buy.",
      delay: 100
    },
    {
      icon: "bi bi-paint-bucket",
      title: "Website Redesigns",
      description: "Already have a site that feels dated or is hard to update? I can rebuild the front end with a clearer layout, better navigation, and a look that matches your business today.",
      delay: 100
    },
    {
      icon: "bi bi-collection",
      title: "Landing Pages & Product Showcases",
      description: "A focused page for a launch, a service, or a product. I lay out the photos, details, and next step so visitors understand what you offer and how to get it.",
      delay: 100
    },
    {
      icon: "bi bi-window",
      title: "Custom Web Apps",
      description: "Tools built around how your business actually works: booking forms, order tracking, reports, or internal dashboards. You don't have to bend your process to fit a generic app.",
      delay: 200
    },
    {
      icon: "bi bi-people",
      title: "CRM Tools",
      description: "Keep customer details, follow-ups, and sales in one place instead of across notebooks and spreadsheets. I can build a simple web or desktop system for your team, including offline use if you need it.",
      delay: 200
    },
    {
      icon: "bi bi-pc-display",
      title: "Desktop Apps",
      description: "Windows, Linux, or Mac tools for work that doesn't fit well in a browser. I build them with Electron, Tkinter, or Flet and can package an installer for your team.",
      delay: 200
    },
    {
      icon: "bi bi-phone",
      title: "Mobile Apps",
      description: "Android and iOS apps built with React Native and Expo. Useful for field staff, customers, or a simple companion to your web system.",
      delay: 300
    },
    {
      icon: "bi bi-server",
      title: "Backend & APIs",
      description: "The part that stores your data and connects everything else. I build backends and APIs with Django, Flask, and Firebase, including logins, data storage, and connections to other services.",
      delay: 300
    },
    {
      icon: "bi bi-controller",
      title: "Games & Interactive Demos",
      description: "Browser games and interactive demos for promotions, events, or just for fun. I can build a small game that runs in the browser and works on phones.",
      delay: 300
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-black/40" id="services">
      <div className="container mx-auto max-w-7xl" data-aos="fade-up">
        {/* Section Header */}
        <header className="text-center mb-16">
          <div className="mb-6">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Services
            </h2>
            <div className="flex items-center justify-center gap-2">
              <span className="w-12 h-1 bg-orange-500 rounded-full"></span>
              <span className="w-3 h-3 bg-orange-500 rounded-full"></span>
              <span className="w-12 h-1 bg-orange-500 rounded-full"></span>
            </div>
          </div>
          <p className="text-gray-400 text-lg max-w-3xl mx-auto leading-relaxed">
            I build websites, web apps, and desktop tools for businesses. Here
            are some of the ways I can help. If you don&apos;t see what you
            need, tell me what you&apos;re trying to do and I&apos;ll let you
            know if I can help.
          </p>
        </header>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <div
              key={index}
              className="group"
              data-aos="fade-up"
              data-aos-delay={service.delay}
            >
              <Link to="/portfolio#contact" className="block h-full">
                <div className="bg-gray-950/95 rounded-lg p-8 h-full transition-all duration-300 border border-gray-900 hover:border-orange-500 hover:shadow-xl hover:shadow-orange-500/10 hover:-translate-y-2">
                  {/* Icon */}
                  <div className="mb-6">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-500/10 rounded-lg group-hover:bg-orange-500 transition-all duration-300">
                      <i className={`${service.icon} text-3xl text-orange-500 group-hover:text-white transition-colors duration-300`}></i>
                    </div>
                  </div>

                  {/* Title */}
                  <h4 className="text-xl font-semibold text-white mb-4 group-hover:text-orange-500 transition-colors duration-300">
                    {service.title}
                  </h4>

                  {/* Description */}
                  <p className="text-gray-400 leading-relaxed">
                    {service.description}
                  </p>

                  {/* Hover Arrow */}
                  <div className="mt-6 flex items-center text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="text-sm font-medium mr-2">Talk about your project</span>
                    <i className="bi bi-arrow-right text-sm group-hover:translate-x-2 transition-transform duration-300"></i>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Expertise;