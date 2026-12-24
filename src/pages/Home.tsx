import { useEffect } from "react";
import { salayverseApps } from "../data/salayverseApps";
import Expertise from "../components/Expertise";
import Contact from "../components/Contact";
import Resume from "../components/Resume";
import About from "../components/About";
import Hero from "../components/Hero";
import Apps from "../components/Apps";
import RecentBlogPosts from "../components/RecentBlogs";

export default function Home() {
  useEffect(() => {
    document.title = "Salay Abdul Muhaimin Kanton | Web & Desktop App Developer";
  }, []);

  return (
    <>
      <Hero />
      <About />
      <Resume />
      <Expertise />
      <Apps apps={salayverseApps} maxItems={6} />
      <RecentBlogPosts maxPosts={3} />
      <Contact />
    </>
  );
}
