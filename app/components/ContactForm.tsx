import { FaGithub, FaInstagram } from "react-icons/fa";
import { CONTACT_EMAIL, limits } from "@/lib/contact";
import ContactFields, { type ContactFormCopy } from "./ContactFields";

export type { ContactFormCopy };

export default function ContactForm({ copy }: { copy: ContactFormCopy }) {
  return (
    <div>
      <ContactFields copy={copy} address={CONTACT_EMAIL} limits={limits} />
      <div className="mt-6 flex gap-4">
        <a
          href="https://github.com/Gaminggul"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/40 text-slate-300 transition hover:border-emerald-200/50 hover:text-emerald-200"
          aria-label="GitHub"
        >
          <FaGithub className="text-lg" aria-hidden="true" />
        </a>
        <a
          href="https://www.instagram.com/drivenby.noel/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/40 text-slate-300 transition hover:border-emerald-200/50 hover:text-emerald-200"
          aria-label="Instagram"
        >
          <FaInstagram className="text-lg" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
