import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { Head } from "vite-react-ssg";
import { db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import { fetchAllBlogs, type BlogRecord } from "../lib/content";
import { formatBlogDateShort } from "../lib/date";
import Preloader from "../components/Preloader";

type Tab = "blogs" | "messages";

type MessageRecord = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAtSeconds: number;
};

const toSeconds = (value: unknown): number => {
  if (value && typeof value === "object") {
    const maybe = value as { seconds?: unknown; toDate?: () => Date };
    if (typeof maybe.seconds === "number") return maybe.seconds;
    if (typeof maybe.toDate === "function") {
      const date = maybe.toDate();
      if (!Number.isNaN(date.getTime())) return Math.floor(date.getTime() / 1000);
    }
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return Math.floor(value.getTime() / 1000);
  }
  return 0;
};

const mapMessageDoc = (id: string, raw: Record<string, unknown>): MessageRecord => ({
  id,
  name: typeof raw.name === "string" ? raw.name : "",
  email: typeof raw.email === "string" ? raw.email : "",
  subject: typeof raw.subject === "string" ? raw.subject : "",
  message: typeof raw.message === "string" ? raw.message : "",
  read: raw.read === true,
  createdAtSeconds: toSeconds(raw.createdAt),
});

export default function AdminDashboard() {
  const navigate = useNavigate();
  const auth = useAuth();
  const logout = auth?.logout;
  const currentUser = auth?.currentUser;

  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("blogs");
  const [blogs, setBlogs] = useState<BlogRecord[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [blogQuery, setBlogQuery] = useState("");
  const [messageQuery, setMessageQuery] = useState("");
  const [messageFilter, setMessageFilter] = useState<"all" | "unread">("all");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);

    const [blogsResult, messagesResult] = await Promise.allSettled([
      fetchAllBlogs(),
      getDocs(collection(db, "messages")),
    ]);

    if (blogsResult.status === "fulfilled") {
      setBlogs(blogsResult.value);
    } else {
      console.error("Error fetching blogs:", blogsResult.reason);
      setErrorMsg("Failed to load blogs. Please refresh and try again.");
    }

    if (messagesResult.status === "fulfilled") {
      const mapped = messagesResult.value.docs
        .map((d) => mapMessageDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtSeconds - a.createdAtSeconds);
      setMessages(mapped);
    } else {
      console.error("Error fetching messages:", messagesResult.reason);
      setErrorMsg(
        "Failed to load messages. Check that the Firestore rules allow the admin account to read the 'messages' collection."
      );
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.read).length,
    [messages]
  );

  const filteredBlogs = useMemo(() => {
    const q = blogQuery.trim().toLowerCase();
    if (!q) return blogs;
    return blogs.filter((blog) =>
      `${blog.title} ${blog.slug} ${blog.tags.join(" ")}`.toLowerCase().includes(q)
    );
  }, [blogs, blogQuery]);

  const filteredMessages = useMemo(() => {
    const q = messageQuery.trim().toLowerCase();
    return messages.filter((m) => {
      if (messageFilter === "unread" && m.read) return false;
      if (!q) return true;
      return `${m.name} ${m.email} ${m.subject} ${m.message}`.toLowerCase().includes(q);
    });
  }, [messages, messageQuery, messageFilter]);

  const handleLogout = async () => {
    if (!logout) return;
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Failed to log out", error);
      alert("Failed to log out. Please try again.");
    }
  };

  const handleDeleteBlog = async (blog: BlogRecord) => {
    if (!confirm(`Delete "${blog.title}"? This cannot be undone.`)) return;
    setBusyId(blog.id);
    try {
      await deleteDoc(doc(db, "blogs", blog.id));
      setBlogs((prev) => prev.filter((b) => b.id !== blog.id));
    } catch (error) {
      console.error("Failed to delete blog:", error);
      alert("Failed to delete blog.");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleRead = async (message: MessageRecord) => {
    setBusyId(message.id);
    try {
      await updateDoc(doc(db, "messages", message.id), { read: !message.read });
      setMessages((prev) =>
        prev.map((m) => (m.id === message.id ? { ...m, read: !m.read } : m))
      );
    } catch (error) {
      console.error("Failed to update message:", error);
      alert("Failed to update message.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteMessage = async (message: MessageRecord) => {
    if (!confirm("Delete this message? This cannot be undone.")) return;
    setBusyId(message.id);
    try {
      await deleteDoc(doc(db, "messages", message.id));
      setMessages((prev) => prev.filter((m) => m.id !== message.id));
    } catch (error) {
      console.error("Failed to delete message:", error);
      alert("Failed to delete message.");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Preloader />;

  return (
    <section className="bg-gray-900/40 min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <Head>
        <title>Admin Dashboard | Muhaimin Salay</title>
        <meta name="robots" content="noindex" />
      </Head>

      <div className="container mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-gray-400 mt-1 text-sm">
              {currentUser?.email ? `Signed in as ${currentUser.email}` : "Manage your content"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white font-medium px-4 py-2 rounded-md transition-colors"
            >
              <i className="bi bi-globe" /> View Site
            </Link>
            <Link
              to="/prompts/admin"
              className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white font-medium px-4 py-2 rounded-md transition-colors"
            >
              <i className="bi bi-chat-square-quote" /> Prompts Admin
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-md transition-colors hover:cursor-pointer"
            >
              <i className="bi bi-door-open-fill" /> Sign Out
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-md bg-red-950/60 border border-red-800 text-red-200 text-sm flex items-start gap-2">
            <i className="bi bi-exclamation-triangle-fill mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-gray-950/95 border border-gray-900 rounded-lg p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Blogs</p>
                <p className="text-3xl font-bold text-white mt-1">{blogs.length}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-orange-500/10 flex items-center justify-center">
                <i className="bi bi-journal-text text-2xl text-orange-500" />
              </div>
            </div>
          </div>

          <div className="bg-gray-950/95 border border-gray-900 rounded-lg p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Messages</p>
                <p className="text-3xl font-bold text-white mt-1">{messages.length}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-orange-500/10 flex items-center justify-center">
                <i className="bi bi-envelope text-2xl text-orange-500" />
              </div>
            </div>
          </div>

          <div className="bg-gray-950/95 border border-gray-900 rounded-lg p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Unread Messages</p>
                <p className="text-3xl font-bold text-white mt-1">{unreadCount}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-orange-500/10 flex items-center justify-center">
                <i className="bi bi-bell text-2xl text-orange-500" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 mb-6">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab("blogs")}
              className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors hover:cursor-pointer ${
                tab === "blogs"
                  ? "border-[#f6700d] text-white"
                  : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              <i className="bi bi-journal-text" /> Blogs
              <span className="text-xs bg-gray-800 text-gray-300 rounded-full px-2 py-0.5">
                {blogs.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setTab("messages")}
              className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors hover:cursor-pointer ${
                tab === "messages"
                  ? "border-[#f6700d] text-white"
                  : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              <i className="bi bi-envelope" /> Messages
              {unreadCount > 0 && (
                <span className="text-xs bg-[#f6700d] text-white rounded-full px-2 py-0.5">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          {tab === "blogs" && (
            <Link
              to="/add"
              className="inline-flex items-center gap-2 bg-[#f6700d] hover:bg-orange-600 text-black font-semibold px-4 py-2 rounded-md transition-colors mb-2"
            >
              <i className="bi bi-plus-circle-fill" /> Add New Blog
            </Link>
          )}
        </div>

        {tab === "blogs" ? (
          <div>
            <div className="mb-4">
              <input
                type="search"
                value={blogQuery}
                onChange={(e) => setBlogQuery(e.target.value)}
                placeholder="Search blogs by title, slug or tag..."
                className="w-full sm:max-w-md rounded-md bg-gray-950/60 border border-gray-800 text-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#f6700d]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4">
              {filteredBlogs.map((blog) => (
                <article
                  key={blog.id}
                  className="bg-gray-950/95 border border-gray-900 rounded-lg p-4 flex flex-col sm:flex-row gap-4 hover:border-orange-500/70 transition-colors"
                >
                  <img
                    src={blog.imageURL}
                    alt={blog.imageDesc || blog.title}
                    className="w-full sm:w-40 h-36 sm:h-24 object-cover rounded-md border border-gray-800 shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 mb-2">
                      <span className="flex items-center gap-1">
                        <i className="bi bi-calendar text-orange-500" />
                        {formatBlogDateShort(blog.createdAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <i className="bi bi-clock text-orange-500" />
                        {blog.readTime} min read
                      </span>
                    </div>

                    <h2 className="text-lg font-semibold text-white truncate">{blog.title}</h2>
                    <p className="text-xs text-gray-500 font-mono mt-1 truncate">/blog/{blog.slug}</p>

                    {blog.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {blog.tags.map((tag) => (
                          <span
                            key={tag}
                            className="bg-gray-800 text-gray-300 text-xs px-2.5 py-0.5 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col gap-2 shrink-0">
                    <Link
                      to={`/blog/${blog.slug}`}
                      className="inline-flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium px-3 py-2 rounded-md transition-colors"
                    >
                      <i className="bi bi-eye" /> View
                    </Link>
                    <Link
                      to={`/edit/${blog.slug}`}
                      className="inline-flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-3 py-2 rounded-md transition-colors"
                    >
                      <i className="bi bi-pencil" /> Edit
                    </Link>
                    <button
                      type="button"
                      disabled={busyId === blog.id}
                      onClick={() => handleDeleteBlog(blog)}
                      className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-3 py-2 rounded-md transition-colors hover:cursor-pointer disabled:opacity-50"
                    >
                      <i className="bi bi-trash" /> Delete
                    </button>
                  </div>
                </article>
              ))}

              {filteredBlogs.length === 0 && (
                <div className="text-center text-gray-300 py-14 bg-gray-950/60 border border-gray-900 rounded-lg">
                  {blogs.length === 0 ? "No blogs yet." : "No blogs match your search."}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
              <input
                type="search"
                value={messageQuery}
                onChange={(e) => setMessageQuery(e.target.value)}
                placeholder="Search messages..."
                className="w-full sm:max-w-md rounded-md bg-gray-950/60 border border-gray-800 text-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#f6700d]"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMessageFilter("all")}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors hover:cursor-pointer ${
                    messageFilter === "all"
                      ? "bg-[#f6700d] text-white"
                      : "bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white"
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setMessageFilter("unread")}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors hover:cursor-pointer ${
                    messageFilter === "unread"
                      ? "bg-[#f6700d] text-white"
                      : "bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white"
                  }`}
                >
                  Unread ({unreadCount})
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {filteredMessages.map((message) => (
                <article
                  key={message.id}
                  className={`bg-gray-950/95 border rounded-lg p-5 transition-colors ${
                    message.read
                      ? "border-gray-900"
                      : "border-orange-500/60 shadow-sm shadow-orange-500/10"
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {!message.read && (
                          <span className="inline-block w-2 h-2 rounded-full bg-[#f6700d] shrink-0" />
                        )}
                        <h2 className="text-lg font-semibold text-white break-words">
                          {message.subject || "(No subject)"}
                        </h2>
                      </div>
                      <p className="text-sm text-gray-300">
                        <span className="font-medium">{message.name || "Anonymous"}</span>
                        {message.email && (
                          <>
                            {" · "}
                            <a
                              href={`mailto:${message.email}`}
                              className="text-orange-400 hover:text-orange-300 break-all"
                            >
                              {message.email}
                            </a>
                          </>
                        )}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {message.createdAtSeconds > 0
                          ? formatBlogDateShort({ seconds: message.createdAtSeconds })
                          : "Unknown date"}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      {message.email && (
                        <a
                          href={`mailto:${message.email}?subject=${encodeURIComponent(
                            `Re: ${message.subject || "Your message"}`
                          )}`}
                          className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-3 py-2 rounded-md transition-colors"
                        >
                          <i className="bi bi-reply" /> Reply
                        </a>
                      )}
                      <button
                        type="button"
                        disabled={busyId === message.id}
                        onClick={() => handleToggleRead(message)}
                        className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium px-3 py-2 rounded-md transition-colors hover:cursor-pointer disabled:opacity-50"
                      >
                        <i className={`bi ${message.read ? "bi-envelope" : "bi-envelope-open"}`} />
                        {message.read ? "Mark Unread" : "Mark Read"}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === message.id}
                        onClick={() => handleDeleteMessage(message)}
                        className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-3 py-2 rounded-md transition-colors hover:cursor-pointer disabled:opacity-50"
                      >
                        <i className="bi bi-trash" /> Delete
                      </button>
                    </div>
                  </div>

                  <p className="whitespace-pre-wrap text-gray-200 text-sm leading-relaxed bg-black/25 border border-gray-800 rounded-md p-4 mt-4">
                    {message.message}
                  </p>
                </article>
              ))}

              {filteredMessages.length === 0 && (
                <div className="text-center text-gray-300 py-14 bg-gray-950/60 border border-gray-900 rounded-lg">
                  {messages.length === 0
                    ? "No messages yet. New contact form submissions will show up here."
                    : "No messages match your filters."}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
