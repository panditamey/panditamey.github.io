import { useState } from "react";
import emailjs from "@emailjs/browser";

import { profile } from "../constants";

const { VITE_SERVICE_ID, VITE_TEMPLATE_ID, VITE_PUBLIC_KEY } = import.meta.env;
const canSend = Boolean(VITE_SERVICE_ID && VITE_TEMPLATE_ID && VITE_PUBLIC_KEY);

// Corner web: threads strung between spokes that fan out from the top right.
const ANGLES = [90, 108, 124, 141, 158, 180].map((deg) => (deg * Math.PI) / 180);
const RADII = [60, 105, 160, 225, 300, 385];
const at = (angle, r) => `${(400 + Math.cos(angle) * r).toFixed(1)} ${(Math.sin(angle) * r).toFixed(1)}`;
const cornerWeb = [
  ...ANGLES.map((a) => `M400 0L${at(a, 420)}`),
  ...RADII.flatMap((r) =>
    ANGLES.slice(1).map((a, i) => {
      const previous = ANGLES[i];
      return `M${at(previous, r)}Q${at((a + previous) / 2, r * 0.86)} ${at(a, r)}`;
    })
  ),
].join("");

const emptyForm = { name: "", email: "", message: "" };

const Contact = () => {
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState("idle");

  const handleChange = ({ target: { name, value } }) => setForm({ ...form, [name]: value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");

    try {
      await emailjs.send(
        VITE_SERVICE_ID,
        VITE_TEMPLATE_ID,
        {
          from_name: form.name,
          to_name: "Amey",
          from_email: form.email,
          to_email: profile.email,
          message: form.message,
        },
        VITE_PUBLIC_KEY
      );
      setForm(emptyForm);
      setStatus("sent");
    } catch (error) {
      console.error(error);
      setStatus("failed");
    }
  };

  return (
    <section id='contact' className='relative overflow-hidden bg-leaf text-white'>
      <svg
        viewBox='0 0 400 400'
        aria-hidden='true'
        className='absolute right-0 top-0 w-40 sm:w-80 lg:w-[26rem]'
      >
        <path d={cornerWeb} fill='none' stroke='#fff' strokeWidth='1.8' />
      </svg>
      <div className='shell relative py-20 sm:py-28'>
        <h2 className='heading'>Contact</h2>
        <address className='mt-10 text-lg not-italic'>
          <a
            href={`mailto:${profile.email}`}
            className='text-link break-words text-2xl font-bold sm:text-4xl'
          >
            {profile.email}
          </a>
          <p className='mt-6 flex flex-wrap gap-x-6 gap-y-2'>
            <a href={profile.linkedin} target='_blank' rel='noreferrer' className='text-link font-bold'>
              LinkedIn
            </a>
            <a href={profile.github} target='_blank' rel='noreferrer' className='text-link font-bold'>
              GitHub
            </a>
            <span>{profile.location}</span>
          </p>
        </address>

        {/* The form needs EmailJS keys at build time; without them, only the links show. */}
        {canSend && (
          <form onSubmit={handleSubmit} className='mt-12 max-w-2xl space-y-5'>
            <label className='block'>
              <span className='mb-2 block font-medium'>Name</span>
              <input
                required
                name='name'
                autoComplete='name'
                value={form.name}
                onChange={handleChange}
                className='field'
              />
            </label>
            <label className='block'>
              <span className='mb-2 block font-medium'>Email</span>
              <input
                required
                type='email'
                name='email'
                autoComplete='email'
                value={form.email}
                onChange={handleChange}
                className='field'
              />
            </label>
            <label className='block'>
              <span className='mb-2 block font-medium'>Message</span>
              <textarea
                required
                rows={5}
                name='message'
                value={form.message}
                onChange={handleChange}
                className='field'
              />
            </label>
            <button type='submit' disabled={status === "sending"} className='button hover:bg-orb hover:text-ink'>
              {status === "sending" ? "Sending…" : "Send message"}
            </button>
            <p role='status'>
              {status === "sent" && "Message sent. I'll reply soon."}
              {status === "failed" && `Message not sent. Try again, or email ${profile.email}.`}
            </p>
          </form>
        )}
      </div>
    </section>
  );
};

export default Contact;
