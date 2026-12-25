import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { db, firebaseConfig } from "./firebase";
import { sanitizeHtml } from "./html";
import contentSnapshot from "../data/content-snapshot.json";

export type BlogRecord = {
  id: string;
  slug: string;
  imageURL: string;
  imageDesc: string;
  title: string;
  content: string;
  createdAt: { seconds: number };
  readTime: number;
  tags: string[];
};

export type PromptModel =
  | "All"
  | "ChatGPT"
  | "Claude"
  | "Deepseek"
  | "Gemini"
  | "Meta"
  | "Kimi"
  | "GLM"
  | "Zai"
  | "minimax";

export type PromptRecord = {
  id: string;
  title: string;
  promptText: string;
  description: string;
  models: PromptModel[];
};

type ContentSnapshot = {
  blogs: BlogRecord[];
  prompts: PromptRecord[];
};

const snapshot = contentSnapshot as ContentSnapshot;
const isServer = typeof window === "undefined";

const toSeconds = (value: unknown): { seconds: number } => {
  if (value && typeof value === "object") {
    const maybeTimestamp = value as {
      seconds?: unknown;
      toDate?: () => Date;
    };

    if (typeof maybeTimestamp.seconds === "number") {
      return { seconds: maybeTimestamp.seconds };
    }

    if (typeof maybeTimestamp.toDate === "function") {
      const date = maybeTimestamp.toDate();
      if (date instanceof Date && !Number.isNaN(date.getTime())) {
        return { seconds: Math.floor(date.getTime() / 1000) };
      }
    }
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return { seconds: Math.floor(value.getTime() / 1000) };
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return { seconds: Math.floor(value / 1000) };
  }

  if (typeof value === "string") {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return { seconds: Math.floor(date.getTime() / 1000) };
    }
  }

  return { seconds: 0 };
};

const mapBlogDoc = (id: string, raw: Record<string, unknown>): BlogRecord => ({
  id,
  slug: typeof raw.slug === "string" ? raw.slug : id,
  imageURL: typeof raw.imageURL === "string" ? raw.imageURL : "",
  imageDesc: typeof raw.imageDesc === "string" ? raw.imageDesc : "",
  title: typeof raw.title === "string" ? raw.title : "Untitled",
  content: typeof raw.content === "string" ? raw.content : "",
  createdAt: toSeconds(raw.createdAt),
  readTime: typeof raw.readTime === "number" ? raw.readTime : Number(raw.readTime) || 1,
  tags: Array.isArray(raw.tags)
    ? raw.tags.filter((tag): tag is string => typeof tag === "string")
    : [],
});

const PROMPT_MODEL_MAP: Record<string, PromptModel> = {
  all: "All",
  chatgpt: "ChatGPT",
  claude: "Claude",
  deepseek: "Deepseek",
  gemini: "Gemini",
  meta: "Meta",
  kimi: "Kimi",
  glm: "GLM",
  zai: "Zai",
  minimax: "minimax",
};

export function normalizePromptModel(value: string): PromptModel | null {
  return PROMPT_MODEL_MAP[value.trim().toLowerCase()] ?? null;
}

export function safePromptModels(models: unknown): PromptModel[] {
  if (!Array.isArray(models)) return ["All"];

  const mapped: PromptModel[] = [];
  for (const model of models) {
    if (typeof model !== "string") continue;
    const normalized = normalizePromptModel(model);
    if (normalized) mapped.push(normalized);
  }

  return mapped.length ? mapped : ["All"];
}

const toSafeText = (value: unknown, fallback = ""): string => {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return fallback;
};

const mapPromptDoc = (id: string, raw: Record<string, unknown>): PromptRecord => ({
  id,
  title: toSafeText(raw.title, "Untitled"),
  promptText: toSafeText(raw.promptText ?? raw.prompt, ""),
  description: toSafeText(raw.description, ""),
  models: safePromptModels(raw.models ?? raw.model ?? raw.supportedModels),
});

/*
 * Build-time content fetching
 * ---------------------------
 * During SSR/SSG the loaders use the Firestore REST API (with a timeout) so a
 * network outage cannot silently strip dynamic pages from the build. If the
 * REST request fails or returns no documents, the bundled snapshot is used.
 * In the browser, the Firebase SDK remains the live data source.
 */

type FirestoreRestValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  arrayValue?: { values?: FirestoreRestValue[] };
  mapValue?: { fields?: Record<string, FirestoreRestValue> };
  nullValue?: null;
};

type FirestoreRestDocument = {
  name?: string;
  fields?: Record<string, FirestoreRestValue>;
};

const firestoreValueToPrimitive = (value: FirestoreRestValue | undefined): unknown => {
  if (!value) return undefined;
  if (typeof value.stringValue === "string") return value.stringValue;
  if (typeof value.integerValue === "string") return Number(value.integerValue);
  if (typeof value.doubleValue === "number") return value.doubleValue;
  if (typeof value.booleanValue === "boolean") return value.booleanValue;
  if (typeof value.timestampValue === "string") return value.timestampValue;
  if (value.arrayValue) {
    return (value.arrayValue.values ?? []).map(firestoreValueToPrimitive);
  }
  if (value.mapValue) {
    return Object.fromEntries(
      Object.entries(value.mapValue.fields ?? {}).map(([key, nested]) => [
        key,
        firestoreValueToPrimitive(nested),
      ])
    );
  }
  return null;
};

type RestDocument = { id: string; fields: Record<string, unknown> };

let serverBypassRest = false;
let serverBlogsPromise: Promise<BlogRecord[]> | null = null;
let serverPromptsPromise: Promise<PromptRecord[]> | null = null;

async function fetchCollectionFromRest(collectionName: string): Promise<RestDocument[]> {
  const url = new URL(
    `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/${collectionName}`
  );
  url.searchParams.set("pageSize", "300");
  url.searchParams.set("key", firebaseConfig.apiKey);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }

    const payload = (await response.json()) as { documents?: FirestoreRestDocument[] };
    return (payload.documents ?? []).map((document) => ({
      id: document.name?.split("/").pop() ?? "",
      fields: Object.fromEntries(
        Object.entries(document.fields ?? {}).map(([key, value]) => [
          key,
          firestoreValueToPrimitive(value),
        ])
      ),
    }));
  } finally {
    clearTimeout(timeout);
  }
}

async function loadServerBlogs(): Promise<BlogRecord[]> {
  if (!serverBypassRest) {
    try {
      const documents = await fetchCollectionFromRest("blogs");
      if (documents.length > 0 || snapshot.blogs.length === 0) {
        return documents
          .map((document) => mapBlogDoc(document.id, document.fields))
          .sort((a, b) => b.createdAt.seconds - a.createdAt.seconds);
      }
      console.warn(
        "[content] Firestore returned no blog documents; using bundled content snapshot."
      );
    } catch (error) {
      serverBypassRest = true;
      console.warn(
        "[content] Firestore REST fetch failed; using bundled content snapshot.",
        error instanceof Error ? error.message : error
      );
    }
  }

  return snapshot.blogs;
}

async function loadServerPrompts(): Promise<PromptRecord[]> {
  if (!serverBypassRest) {
    try {
      const documents = await fetchCollectionFromRest("prompts");
      if (documents.length > 0 || snapshot.prompts.length === 0) {
        return documents.map((document) => mapPromptDoc(document.id, document.fields));
      }
      console.warn(
        "[content] Firestore returned no prompt documents; using bundled content snapshot."
      );
    } catch (error) {
      serverBypassRest = true;
      console.warn(
        "[content] Firestore REST fetch failed; using bundled content snapshot.",
        error instanceof Error ? error.message : error
      );
    }
  }

  return snapshot.prompts;
}

export async function fetchAllBlogs(limitCount?: number): Promise<BlogRecord[]> {
  let blogs: BlogRecord[];

  if (isServer) {
    if (!serverBlogsPromise) {
      serverBlogsPromise = loadServerBlogs();
    }
    blogs = await serverBlogsPromise;
  } else {
    const blogsQuery = query(collection(db, "blogs"), orderBy("createdAt", "desc"));
    const blogsSnapshot = await getDocs(blogsQuery);
    blogs = blogsSnapshot.docs.map((doc) =>
      mapBlogDoc(doc.id, doc.data() as Record<string, unknown>)
    );
  }

  return typeof limitCount === "number" ? blogs.slice(0, limitCount) : blogs;
}

export async function fetchRecentBlogs(maxPosts = 3): Promise<BlogRecord[]> {
  return fetchAllBlogs(maxPosts);
}

export async function fetchBlogBySlug(slug: string): Promise<BlogRecord | null> {
  if (isServer) {
    const blogs = await fetchAllBlogs();
    const blog = blogs.find((entry) => entry.slug === slug) ?? null;
    return blog ? { ...blog, content: sanitizeHtml(blog.content) } : null;
  }

  const blogsQuery = query(collection(db, "blogs"), where("slug", "==", slug));
  const blogsSnapshot = await getDocs(blogsQuery);

  if (blogsSnapshot.empty) {
    return null;
  }

  const doc = blogsSnapshot.docs[0];
  const blog = mapBlogDoc(doc.id, doc.data() as Record<string, unknown>);
  return { ...blog, content: sanitizeHtml(blog.content) };
}

export async function fetchPrompts(): Promise<PromptRecord[]> {
  if (isServer) {
    if (!serverPromptsPromise) {
      serverPromptsPromise = loadServerPrompts();
    }
    return serverPromptsPromise;
  }

  const snapshot = await getDocs(collection(db, "prompts"));
  return snapshot.docs.map((doc) =>
    mapPromptDoc(doc.id, doc.data() as Record<string, unknown>)
  );
}
