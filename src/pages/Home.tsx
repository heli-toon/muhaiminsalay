import { Head } from "vite-react-ssg";
import { salayverseApps } from "../data/salayverseApps";
import Expertise from "../components/Expertise";
import Contact from "../components/Contact";
import Resume from "../components/Resume";
import About from "../components/About";
import Hero from "../components/Hero";
import Apps from "../components/Apps";
import RecentBlogPosts from "../components/RecentBlogs";

export default function Home() {
  return (
    <>
      <Head>
        <title>Salay Abdul Muhaimin Kanton | Web &amp; Desktop App Developer</title>
        <meta
          name="description"
          content="Salay Abdul Muhaimin Kanton builds websites, web apps, and desktop tools for businesses."
        />
      </Head>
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
