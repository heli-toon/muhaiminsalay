import { useForm, ValidationError } from "@formspree/react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

export default function ContactForm() {
  // const formApiKey = process.env.REACT_APP_FORMSPREE_API_KEY;
  const [state, handleSubmit] = useForm("mjkbrjeq");

  const submitContactForm = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Read the form values before anything awaits: Formspree's handler grabs
    // them synchronously from the event's currentTarget.
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const subject = String(data.get("subject") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    // Keep sending the email through Formspree.
    const formspreeSubmission = handleSubmit(event);

    // Also store a copy in Firestore so it appears in /admin.
    const dashboardSave = addDoc(collection(db, "messages"), {
      name,
      email,
      subject,
      message,
      read: false,
      createdAt: serverTimestamp(),
    }).catch((error) => {
      console.error("Failed to save contact message to dashboard:", error);
    });

    return Promise.allSettled([formspreeSubmission, dashboardSave]);
  };

  if (state.succeeded) {
    return (
      <div className="bg-gray-950/95 rounded-lg p-8 border border-green-500/50">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/10 rounded-full mb-4">
            <i className="bi bi-check-circle text-3xl text-green-500"></i>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Message Sent!</h3>
          <p className="text-gray-400">
            Thanks for your message. I&apos;ll get back to you as soon as I can.
          </p> 
        </div>
      </div>
    );
  }

  return (
    <form 
      onSubmit={submitContactForm} 
      className="bg-gray-950/95 rounded-lg p-8 border border-gray-800"
      data-aos="fade-up" 
      data-aos-delay="100"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-400 mb-2">
              Your Name
            </label>
            <input
              id="name"
              type="text"
              name="name"
              className="w-full bg-gray-900 text-white px-4 py-3 rounded-lg border border-gray-700 focus:outline-none focus:border-orange-500 transition-colors"
              placeholder="Ama Mensah"
              autoComplete="name"
              required
            />
            <ValidationError prefix="Name" field="name" errors={state.errors} />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-400 mb-2">
              Your Email
            </label>
            <input
              id="email"
              type="email"
              name="email"
              className="w-full bg-gray-900 text-white px-4 py-3 rounded-lg border border-gray-700 focus:outline-none focus:border-orange-500 transition-colors"
              placeholder="ama@company.com"
              autoComplete="email"
              required
            />
            <ValidationError prefix="Email" field="email" errors={state.errors} />
          </div>
        </div>

        <div>
          <label htmlFor="subject" className="block text-sm font-medium text-gray-400 mb-2">
            Subject
          </label>
          <input
            id="subject"
            type="text"
            name="subject"
            className="w-full bg-gray-900 text-white px-4 py-3 rounded-lg border border-gray-700 focus:outline-none focus:border-orange-500 transition-colors"
            placeholder="Website, web app, or something else?"
          />
          <ValidationError prefix="Subject" field="subject" errors={state.errors} />
        </div>

        <div>
          <label htmlFor="message" className="block text-sm font-medium text-gray-400 mb-2">
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={6}
            className="w-full bg-gray-900 text-white px-4 py-3 rounded-lg border border-gray-700 focus:outline-none focus:border-orange-500 transition-colors resize-none"
            placeholder="Tell me a bit about your project, what you need it to do, and your timeline."
            required
            spellCheck
          />
          <ValidationError prefix="Message" field="message" errors={state.errors} />
        </div>

        <button
          type="submit"
          disabled={state.submitting}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-4 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-orange-500/30 cursor-pointer"
        >
          {state.submitting ? (
            <span className="flex items-center justify-center gap-2">
              <i className="bi bi-arrow-repeat animate-spin"></i>
              Sending...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <i className="bi bi-send"></i>
              Send Message
            </span>
          )}
        </button>
      </div>
    </form>
  );
}
