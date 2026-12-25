import { useState, useEffect } from "react";
import { Link, useLoaderData } from "react-router-dom";
import { Head } from "vite-react-ssg";
import { fetchAllBlogs, type BlogRecord } from "../lib/content";
import { getExcerpt } from "../lib/html";
import { formatBlogDate } from "../lib/date";
import Preloader from "../components/Preloader";
import AOS from "aos";
import TagChips from "../components/TagChips";

export default function Blog() {
  const loaderData = useLoaderData() as { blogs?: BlogRecord[] } | undefined;
  const [blogs, setBlogs] = useState<BlogRecord[]>(() => loaderData?.blogs ?? []);
  const [loading, setLoading] = useState(loaderData?.blogs === undefined);

  useEffect(() => {
    AOS.init({
      duration: 800,
      once: true,
      easing: "ease-out",
    });

    let cancelled = false;

    const fetchBlogs = async () => {
      try {
        const blogsData = await fetchAllBlogs();
        if (!cancelled) setBlogs(blogsData);
      } catch (error) {
        console.error("Error fetching blogs:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchBlogs();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <Preloader />;
  }

  return (
    <div className="bg-black/40 min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <Head>
        <title>Muhaimin Abdul Salay Kanton | Blog</title>
        <meta
          name="description"
          content="Notes on web development, software tools, and projects I am working on."
        />
      </Head>
      <div className="container mx-auto">
        <div data-aos="fade-up" className="text-center mb-16">
          <div className="flex justify-center mb-4">
            <a
              href="https://games.muhaiminsalay.tech/"
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2 rounded-full border border-orange-500/50 bg-orange-500/10 hover:bg-orange-500/20 px-3.5 py-1 text-xs font-semibold text-orange-400 hover:text-orange-300 transition-all duration-300 group shadow-sm shadow-orange-500/10"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#f6700d]"></span>
              </span>
              <span>🎮 Just Launched: Playroom Games</span>
              <i className="bi bi-arrow-up-right text-[10px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">Blog</h1>
          <p className="text-xl text-gray-400 mb-4">
            I write about web development, software tools, and things I learn
            while building projects.
          </p>
          <a
            href="https://stackedbymuhaimin.blogspot.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-orange-500 hover:text-orange-600 font-semibold transition-colors duration-300 bg-gray-900/50 px-4 py-2 rounded-full border border-orange-500/30 hover:border-orange-500"
          >
            Visit my Blogger page <i className="bi bi-box-arrow-up-right"></i>
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogs.map((blog, index) => (
            <div
              key={blog.slug}
              data-aos="fade-up"
              data-aos-delay={index * 100}
              className="bg-gray-950/95 border-gray-900 border rounded-lg overflow-hidden hover:bg-gray-800 transition-all duration-300 hover:scale-105 hover:border-orange-500 group"
            >
              <img
                src={blog.imageURL}
                alt={blog.imageDesc || blog.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-6">
                <div className="flex items-center gap-4 text-xs text-gray-400 mb-3">
                  <span className="flex items-center gap-1">
                    <i className="bi bi-calendar"></i>
                    {formatBlogDate(blog.createdAt)}
                  </span>
                  <span className="flex items-center gap-1">
                    <i className="bi bi-clock"></i>
                    {blog.readTime} min read
                  </span>
                </div>

                <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-orange-500 transition-colors duration-300">
                  {blog.title}
                </h3>

                <p className="text-gray-400 text-sm mb-4">
                  {getExcerpt(blog.content, 150)}
                </p>

                <TagChips tags={blog.tags} className="mb-4" />

                <Link
                  to={`/blog/${blog.slug}`}
                  className="text-orange-500 hover:text-orange-600 text-sm font-semibold transition-colors duration-300 flex items-center gap-1"
                >
                  Read More <i className="bi bi-arrow-right"></i>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
