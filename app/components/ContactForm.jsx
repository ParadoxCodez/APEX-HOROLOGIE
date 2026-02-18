"use client";

import { useState, useEffect, useRef } from "react";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { gsap, ScrollTrigger } from "../lib/gsap";
import { useScrollParallax, useCursorParallax } from "../hooks/useParallax";
import MagneticButton from "./MagneticButton";

const BOUTIQUES = [
    { value: "", label: "Select Preferred Boutique" },
    { value: "mumbai", label: "Mumbai — Nariman Point" },
    { value: "delhi", label: "Delhi — The Chanakya" },
    { value: "bangalore", label: "Bangalore — UB City" },
    { value: "other", label: "Other / Virtual Appointment" },
];

const INITIAL_FORM = {
    name: "",
    email: "",
    phone: "",
    boutique: "",
    message: "",
};

export default function ContactForm() {
    const sectionRef = useRef(null);
    const headingRef = useRef(null);

    // Parallax Refs
    const formRef = useScrollParallax(0.3); // Also used for entrance animation
    const titleScrollRef = useScrollParallax(0.5);
    const titleCursorRef = useCursorParallax(6);
    const subtitleRef = useScrollParallax(0.7);

    const [form, setForm] = useState(INITIAL_FORM);
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState("idle"); // idle | submitting | success

    // ── GSAP Scroll Animations ──────────────────────────────────────
    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(
                headingRef.current,
                { opacity: 0, y: 40 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 75%",
                        toggleActions: "play none none reverse",
                    },
                }
            );

            gsap.fromTo(
                formRef.current,
                { opacity: 0, y: 50 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 1.1,
                    delay: 0.15,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 70%",
                        toggleActions: "play none none reverse",
                    },
                }
            );
        }, sectionRef);

        return () => ctx.revert();
    }, [formRef]);

    // ── Handlers ────────────────────────────────────────────────────
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        // Clear error on change
        if (errors[name]) {
            setErrors((prev) => {
                const copy = { ...prev };
                delete copy[name];
                return copy;
            });
        }
    };

    const validate = () => {
        const newErrors = {};

        if (!form.name.trim()) newErrors.name = "Name is required";
        if (!form.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            newErrors.email = "Please enter a valid email";
        }
        if (!form.phone.trim()) {
            newErrors.phone = "Phone number is required";
        } else if (!/^[\d\s\-+()]{8,}$/.test(form.phone)) {
            newErrors.phone = "Please enter a valid phone number";
        }
        if (!form.boutique) newErrors.boutique = "Please select a boutique";

        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newErrors = validate();

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setStatus("submitting");

        // Simulated API call
        await new Promise((resolve) => setTimeout(resolve, 1800));

        setStatus("success");
        setForm(INITIAL_FORM);

        // Reset to idle after 5 seconds
        setTimeout(() => setStatus("idle"), 5000);
    };

    // ── Shared input classes ────────────────────────────────────────
    const inputBase =
        "w-full bg-white/[0.03] border border-white/10 rounded-sm px-5 py-4 text-sm text-white placeholder:text-white/25 placeholder:italic tracking-wide outline-none transition-all duration-400 focus:border-[#D4AF37] focus:bg-white/[0.05] focus:shadow-[0_0_20px_rgba(212,175,55,0.06)]";

    const errorClass = "border-red-500/40 focus:border-red-400/60";

    return (
        <section
            id="contact"
            ref={sectionRef}
            className="relative min-h-screen bg-[#080808] py-24 md:py-32 lg:py-40 overflow-hidden"
        >
            {/* Subtle radial gradient background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(ellipse_at_center,rgba(196,168,107,0.03)_0%,transparent_70%)]" />
            </div>

            <div className="relative max-w-2xl mx-auto px-6 md:px-12">
                {/* ── Heading ──────────────────────────────────────── */}
                <div ref={headingRef} className="text-center mb-14 md:mb-20 opacity-0">
                    <p className="text-xs tracking-[0.4em] uppercase text-white/30 mb-5">
                        By Appointment
                    </p>
                    <div ref={titleScrollRef} className="will-change-transform">
                        <h2 ref={titleCursorRef} className="will-change-transform font-playfair text-3xl sm:text-4xl md:text-5xl text-white font-normal tracking-[0.15em] uppercase mb-6 inline-block">
                            Request Private Viewing
                        </h2>
                    </div>
                    <div className="w-16 h-[1px] bg-white/20 mx-auto mb-6" />
                    <p ref={subtitleRef} className="will-change-transform text-sm text-white/35 tracking-wide max-w-md mx-auto leading-relaxed font-light">
                        Experience our timepieces in person. Our specialists will curate a
                        private showing tailored to your preferences.
                    </p>
                </div>

                {/* ── Success state ────────────────────────────────── */}
                {status === "success" ? (
                    <div className="text-center py-20 animate-[fadeIn_0.8s_ease-out]">
                        {/* Check icon */}
                        <div className="w-20 h-20 mx-auto mb-8 rounded-full border border-[#D4AF37]/30 flex items-center justify-center bg-[#D4AF37]/5">
                            <svg
                                className="w-8 h-8 text-[#D4AF37]"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.5}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M4.5 12.75l6 6 9-13.5"
                                />
                            </svg>
                        </div>
                        <h3 className="font-playfair text-3xl text-white tracking-[0.1em] mb-4">
                            Request Received
                        </h3>
                        <p className="font-playfair italic text-white/60 text-lg mb-8">
                            We will be in touch within 24 hours.
                        </p>
                    </div>
                ) : (
                    /* ── Form ──────────────────────────────────────── */
                    <form
                        ref={formRef}
                        onSubmit={handleSubmit}
                        className="space-y-6 opacity-0"
                        noValidate
                    >
                        {/* Name & Email row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="name" className="sr-only">Full Name</label>
                                <input
                                    id="name"
                                    type="text"
                                    name="name"
                                    placeholder="Full Name"
                                    value={form.name}
                                    onChange={handleChange}
                                    className={`${inputBase} ${errors.name ? errorClass : ""}`}
                                />
                                {errors.name && (
                                    <p className="text-[0.65rem] text-red-400/70 tracking-wider mt-2 pl-1">
                                        {errors.name}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label htmlFor="email" className="sr-only">Email Address</label>
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="Email Address"
                                    value={form.email}
                                    onChange={handleChange}
                                    className={`${inputBase} ${errors.email ? errorClass : ""}`}
                                />
                                {errors.email && (
                                    <p className="text-[0.65rem] text-red-400/70 tracking-wider mt-2 pl-1">
                                        {errors.email}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Phone & Boutique row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="phone" className="sr-only">Phone Number</label>
                                <input
                                    id="phone"
                                    type="tel"
                                    name="phone"
                                    placeholder="Phone Number"
                                    value={form.phone}
                                    onChange={handleChange}
                                    className={`${inputBase} ${errors.phone ? errorClass : ""}`}
                                />
                                {errors.phone && (
                                    <p className="text-[0.65rem] text-red-400/70 tracking-wider mt-2 pl-1">
                                        {errors.phone}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label htmlFor="boutique" className="sr-only">Select Boutique</label>
                                <select
                                    id="boutique"
                                    name="boutique"
                                    value={form.boutique}
                                    onChange={handleChange}
                                    className={`${inputBase} appearance-none cursor-pointer ${!form.boutique ? "text-white/25 italic" : "text-white"
                                        } ${errors.boutique ? errorClass : ""}`}
                                    style={{
                                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' viewBox='0 0 24 24' stroke='rgba(255,255,255,0.3)' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
                                        backgroundRepeat: "no-repeat",
                                        backgroundPosition: "right 1.25rem center",
                                    }}
                                >
                                    {BOUTIQUES.map((b) => (
                                        <option
                                            key={b.value}
                                            value={b.value}
                                            className="bg-[#1a1a1a] text-white not-italic"
                                        >
                                            {b.label}
                                        </option>
                                    ))}
                                </select>
                                {errors.boutique && (
                                    <p className="text-[0.65rem] text-red-400/70 tracking-wider mt-2 pl-1">
                                        {errors.boutique}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Message */}
                        <div>
                            <label htmlFor="message" className="sr-only">Message</label>
                            <textarea
                                id="message"
                                name="message"
                                placeholder="Your Message (optional)"
                                value={form.message}
                                onChange={handleChange}
                                rows={4}
                                className={`${inputBase} resize-none`}
                            />
                        </div>

                        {/* Submit button */}
                        <div className="pt-6 flex justify-center">
                            <style jsx global>{`
                                .contact-submit-button {
                                    background: #D4AF37;
                                    color: #0a0a0a;
                                    font-family: 'Inter', sans-serif;
                                    font-size: 11px;
                                    font-weight: 600;
                                    letter-spacing: 0.2em;
                                    text-transform: uppercase;
                                    padding: 22px 56px;
                                    border: none;
                                    min-width: 300px;
                                    height: 60px;
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    cursor: none;
                                    transition: all 0.3s ease;
                                    white-space: nowrap;
                                }

                                .contact-submit-button:hover {
                                    filter: brightness(0.88);
                                    transform: scale(1.01);
                                }

                                @media (max-width: 768px) {
                                  .contact-submit-button {
                                    width: 100%;
                                    padding: 20px 40px;
                                    min-width: auto;
                                  }
                                }
                            `}</style>
                            <MagneticButton
                                type="submit"
                                disabled={status === "submitting"}
                                className="contact-submit-button"
                            >
                                {status === "submitting" ? (
                                    <span className="inline-flex items-center gap-3">
                                        <svg
                                            className="w-4 h-4 animate-spin"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                        >
                                            <circle
                                                cx="12"
                                                cy="12"
                                                r="10"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                opacity="0.3"
                                            />
                                            <path
                                                d="M12 2a10 10 0 0 1 10 10"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                opacity="0.8"
                                            />
                                        </svg>
                                        SENDING...
                                    </span>
                                ) : (
                                    "Request Appointment"
                                )}
                            </MagneticButton>
                        </div>

                        {/* Privacy note */}
                        <p className="text-center text-[0.6rem] text-white/20 tracking-wider pt-2">
                            Your information is kept strictly confidential
                        </p>
                    </form>
                )}
            </div>
        </section>
    );
}
