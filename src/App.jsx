import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/*
  Heritage-style Digital Wedding Invitation
  --------------------------------------------------
  Fix applied:
  - Removed lucide-react because the preview builder failed to fetch icons from CDN.
  - Replaced all icons with local inline SVG components.
  - Added lightweight runtime sanity tests for countdown calculation.

  Replace names, dates, venue, gallery images, and audio URL inside CONFIG.
*/

const CONFIG = {
  couple: {
    groom: "Hamim",
    bride: "Yasmin",
    initials: "H & Y",
    subtitle: "Walimatul Urus",
    quote: "And We created you in pairs.",
    quoteRef: "Surah An-Naba’ 78:8",
  },
  event: {
    dateLabel: "Saturday, 27 December 2026",
    dateISO: "2026-12-27T11:00:00+08:00",
    time: "11:00 AM – 4:00 PM",
    venue: "Secret Glass Event Space",
    address: "2, Jalan Liew Weng Chee, Kampung Baru, 50450 Kuala Lumpur, Malaysia",
    mapUrl:
      "https://www.google.com/maps/search/?api=1&query=Secret%20Glass%20Event%20Space%202%20Jalan%20Liew%20Weng%20Chee%20Kampung%20Baru%20Kuala%20Lumpur",
  },
  family: {
    groomParents: "Encik Sairi & Puan Noraini",
    brideParents: "Encik Rahman & Puan Aisyah",
  },
  bank: {
    name: "Maybank",
    accountName: "Hamim Sairi",
    accountNo: "123456789012",
  },
  audioUrl: "", // Example: "/music/song.mp3"
  gallery: [
    "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1509610973147-232dfea52a97?q=80&w=1600&auto=format&fit=crop",
  ],
};

function Icon({ name, size = 22, className = "" }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };

  const icons = {
    calendar: (
      <svg {...common}>
        <path d="M8 2v4M16 2v4M3.5 9.5h17" />
        <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
      </svg>
    ),
    clock: (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3.5 2" />
      </svg>
    ),
    pin: (
      <svg {...common}>
        <path d="M12 21s7-5.2 7-12a7 7 0 0 0-14 0c0 6.8 7 12 7 12Z" />
        <circle cx="12" cy="9" r="2.5" />
      </svg>
    ),
    music: (
      <svg {...common}>
        <path d="M9 18V5l11-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="17" cy="16" r="3" />
      </svg>
    ),
    play: (
      <svg {...common}>
        <path d="M8 5v14l11-7-11-7Z" fill="currentColor" stroke="none" />
      </svg>
    ),
    pause: (
      <svg {...common}>
        <path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" stroke="none" />
      </svg>
    ),
    heart: (
      <svg {...common}>
        <path d="M20.5 8.7c0 5.3-8.5 10.3-8.5 10.3S3.5 14 3.5 8.7A4.6 4.6 0 0 1 12 6.1a4.6 4.6 0 0 1 8.5 2.6Z" />
      </svg>
    ),
    send: (
      <svg {...common}>
        <path d="m22 2-7 20-4-9-9-4 20-7Z" />
        <path d="M22 2 11 13" />
      </svg>
    ),
    down: (
      <svg {...common}>
        <path d="m6 9 6 6 6-6" />
      </svg>
    ),
    camera: (
      <svg {...common}>
        <path d="M4 8h3l2-3h6l2 3h3v11H4V8Z" />
        <circle cx="12" cy="13.5" r="3.5" />
      </svg>
    ),
    gift: (
      <svg {...common}>
        <path d="M20 12v8H4v-8M3 8h18v4H3zM12 8v12" />
        <path d="M12 8H8.5A2.5 2.5 0 1 1 12 4.5V8Zm0 0h3.5A2.5 2.5 0 1 0 12 4.5V8Z" />
      </svg>
    ),
    message: (
      <svg {...common}>
        <path d="M4 5.5h16v11H8l-4 4v-15Z" />
      </svg>
    ),
    navigation: (
      <svg {...common}>
        <path d="M12 2 21 21l-9-4-9 4L12 2Z" />
      </svg>
    ),
  };

  return icons[name] || icons.heart;
}

function getCountdownUnits(target, now = new Date()) {
  const targetTime = new Date(target).getTime();
  const nowTime = new Date(now).getTime();
  const diff = Math.max(0, targetTime - nowTime);

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function runSanityTests() {
  const oneDay = getCountdownUnits("2026-01-02T00:00:00Z", "2026-01-01T00:00:00Z");
  console.assert(oneDay.days === 1 && oneDay.hours === 0, "Countdown should calculate one full day correctly");

  const expired = getCountdownUnits("2026-01-01T00:00:00Z", "2026-01-02T00:00:00Z");
  console.assert(expired.days === 0 && expired.hours === 0 && expired.minutes === 0 && expired.seconds === 0, "Countdown should not return negative values");
}

function SectionTitle({ eyebrow, title, children, light = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.75, ease: "easeOut" }}
      className="mx-auto max-w-2xl text-center"
    >
      <p className={`mb-3 text-xs font-semibold uppercase tracking-[0.45em] ${light ? "text-white/50" : "text-stone-500"}`}>
        {eyebrow}
      </p>
      <h2 className={`font-serif text-4xl italic md:text-6xl ${light ? "text-white" : "text-stone-900"}`}>{title}</h2>
      {children && <div className={`mt-5 text-sm leading-7 md:text-base ${light ? "text-white/65" : "text-stone-600"}`}>{children}</div>}
    </motion.div>
  );
}

function Countdown({ target }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const units = useMemo(() => {
    const value = getCountdownUnits(target, now);
    return [
      [value.days, "Days"],
      [value.hours, "Hours"],
      [value.minutes, "Minutes"],
      [value.seconds, "Seconds"],
    ];
  }, [now, target]);

  return (
    <div className="grid grid-cols-4 gap-3 md:gap-5">
      {units.map(([value, label]) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="rounded-3xl border border-stone-200/80 bg-white/70 p-4 text-center shadow-sm backdrop-blur md:p-7"
        >
          <div className="font-serif text-3xl text-stone-900 md:text-6xl">{String(value).padStart(2, "0")}</div>
          <div className="mt-1 text-[10px] uppercase tracking-[0.25em] text-stone-500 md:text-xs">{label}</div>
        </motion.div>
      ))}
    </div>
  );
}

function FloatingMusic() {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const toggle = async () => {
    if (!CONFIG.audioUrl) return;
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }

    try {
      await audio.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  return (
    <>
      {CONFIG.audioUrl && <audio ref={audioRef} loop src={CONFIG.audioUrl} />}
      <button
        onClick={toggle}
        className="fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-stone-900 text-white shadow-xl transition hover:scale-105"
        aria-label="Toggle music"
        title={CONFIG.audioUrl ? "Toggle music" : "Add audioUrl in CONFIG to enable music"}
      >
        {!CONFIG.audioUrl ? <Icon name="music" size={18} /> : playing ? <Icon name="pause" size={18} /> : <Icon name="play" size={18} />}
      </button>
    </>
  );
}

function OpeningScreen({ onOpen }) {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03, filter: "blur(8px)" }}
      transition={{ duration: 0.9 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#16140f] p-6 text-white"
    >
      <div className="absolute inset-0 opacity-30">
        <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20 blur-3xl" />
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="relative mx-auto max-w-md text-center"
      >
        <div className="mx-auto mb-7 flex h-28 w-28 items-center justify-center rounded-full border border-white/25 bg-white/5 font-serif text-3xl italic shadow-2xl backdrop-blur">
          {CONFIG.couple.initials}
        </div>
        <p className="text-xs uppercase tracking-[0.5em] text-white/60">Digital Invitation</p>
        <h1 className="mt-5 font-serif text-5xl italic md:text-7xl">
          {CONFIG.couple.groom} & {CONFIG.couple.bride}
        </h1>
        <p className="mt-5 text-sm leading-7 text-white/70">With joyful hearts, we invite you to celebrate our wedding day.</p>
        <button
          onClick={onOpen}
          className="mt-9 rounded-full border border-white/25 bg-white px-8 py-3 text-sm font-medium text-stone-950 shadow-2xl transition hover:bg-stone-100"
        >
          Open Invitation
        </button>
      </motion.div>
    </motion.div>
  );
}

function Hero() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-stone-950 text-white">
      <motion.div
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.4, ease: "easeOut" }}
        className="absolute inset-0"
      >
        <img src={CONFIG.gallery[0]} alt="Wedding hero" className="h-full w-full scale-110 object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-[#eee8dc]" />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, delay: 0.1 }}
        className="relative z-10 mx-auto max-w-4xl px-6 text-center"
      >
        <p className="text-xs uppercase tracking-[0.6em] text-white/70">{CONFIG.couple.subtitle}</p>
        <h1 className="mt-6 font-serif text-6xl italic leading-none md:text-9xl">
          {CONFIG.couple.groom}
          <span className="block text-4xl md:text-7xl">&</span>
          {CONFIG.couple.bride}
        </h1>
        <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-white/80 md:text-base">
          {CONFIG.couple.quote} <span className="block text-white/55">{CONFIG.couple.quoteRef}</span>
        </p>
      </motion.div>
      <motion.div
        animate={{ y: [0, 12, 0] }}
        transition={{ repeat: Infinity, duration: 1.8 }}
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-white/70"
      >
        <Icon name="down" />
      </motion.div>
    </section>
  );
}

function CoupleSection() {
  const people = [
    [CONFIG.couple.groom, CONFIG.family.groomParents, CONFIG.gallery[1]],
    [CONFIG.couple.bride, CONFIG.family.brideParents, CONFIG.gallery[2]],
  ];

  return (
    <section className="bg-[#eee8dc] px-6 py-24 md:py-32">
      <SectionTitle eyebrow="The Couple" title="Two Hearts, One Story">
        Together with our beloved families, we request the honour of your presence as we begin a new chapter.
      </SectionTitle>
      <div className="mx-auto mt-16 grid max-w-5xl gap-6 md:grid-cols-2">
        {people.map(([name, parents, image]) => (
          <motion.div
            key={name}
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.75 }}
            className="group overflow-hidden rounded-[2rem] bg-white shadow-sm"
          >
            <div className="aspect-[4/5] overflow-hidden">
              <img src={image} alt={name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            </div>
            <div className="p-8 text-center">
              <h3 className="font-serif text-4xl italic text-stone-900">{name}</h3>
              <p className="mt-3 text-sm uppercase tracking-[0.25em] text-stone-400">Child of</p>
              <p className="mt-2 text-stone-600">{parents}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function EventDetails() {
  const cards = [
    ["calendar", "Date", CONFIG.event.dateLabel],
    ["clock", "Time", CONFIG.event.time],
    ["pin", "Venue", CONFIG.event.venue],
  ];

  return (
    <section className="bg-[#f8f5ee] px-6 py-24 md:py-32">
      <SectionTitle eyebrow="Save The Date" title="Wedding Ceremony" />
      <div className="mx-auto mt-14 max-w-5xl">
        <Countdown target={CONFIG.event.dateISO} />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {cards.map(([iconName, label, value]) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="rounded-3xl border border-stone-200 bg-white/75 p-7 text-center shadow-sm backdrop-blur"
            >
              <Icon name={iconName} className="mx-auto mb-4 text-stone-500" size={24} />
              <p className="text-xs uppercase tracking-[0.35em] text-stone-400">{label}</p>
              <p className="mt-3 font-serif text-2xl italic text-stone-900">{value}</p>
            </motion.div>
          ))}
        </div>
        <div className="mt-6 rounded-3xl border border-stone-200 bg-white/75 p-7 text-center shadow-sm">
          <p className="text-sm leading-7 text-stone-600">{CONFIG.event.address}</p>
          <a
            href={CONFIG.event.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-stone-700"
          >
            <Icon name="navigation" size={16} /> Open Google Maps
          </a>
        </div>
      </div>
    </section>
  );
}

function Timeline() {
  const items = [
    ["11:00 AM", "Guest Arrival"],
    ["12:00 PM", "Wedding Reception"],
    ["1:00 PM", "Photography Session"],
    ["4:00 PM", "End of Event"],
  ];

  return (
    <section className="bg-[#eee8dc] px-6 py-24 md:py-32">
      <SectionTitle eyebrow="Itinerary" title="The Celebration" />
      <div className="mx-auto mt-14 max-w-2xl">
        {items.map(([time, title], index) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, x: index % 2 ? 30 : -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative border-l border-stone-300 py-5 pl-8"
          >
            <span className="absolute -left-2 top-7 h-4 w-4 rounded-full bg-stone-900" />
            <p className="text-xs uppercase tracking-[0.35em] text-stone-500">{time}</p>
            <h3 className="mt-2 font-serif text-3xl italic text-stone-900">{title}</h3>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Gallery() {
  return (
    <section className="bg-[#f8f5ee] px-6 py-24 md:py-32">
      <SectionTitle eyebrow="Gallery" title="Moments of Love">
        A curated visual section for your engagement, nikah, or pre-wedding photographs.
      </SectionTitle>
      <div className="mx-auto mt-14 grid max-w-6xl gap-4 md:grid-cols-4">
        {CONFIG.gallery.map((src, i) => (
          <motion.div
            key={src}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: i * 0.08 }}
            className={`overflow-hidden rounded-[2rem] ${i === 0 || i === 3 ? "md:col-span-2" : ""}`}
          >
            <img src={src} alt={`Gallery ${i + 1}`} className="h-80 w-full object-cover transition duration-700 hover:scale-105" />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function RSVP() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <section className="bg-[#1f1b14] px-6 py-24 text-white md:py-32">
      <SectionTitle eyebrow="RSVP" title="Kindly Respond" light>
        Your presence means a lot to us. Please confirm your attendance.
      </SectionTitle>
      <motion.form
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.75 }}
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
        className="mx-auto mt-12 grid max-w-2xl gap-4 rounded-[2rem] border border-white/10 bg-white/10 p-6 backdrop-blur md:p-8"
      >
        <input className="rounded-2xl border border-white/10 bg-white/90 px-5 py-4 text-stone-900 outline-none" placeholder="Full name" required />
        <select className="rounded-2xl border border-white/10 bg-white/90 px-5 py-4 text-stone-900 outline-none" required defaultValue="">
          <option value="" disabled>
            Attendance
          </option>
          <option>InsyaAllah, I will attend</option>
          <option>Sorry, I cannot attend</option>
        </select>
        <input className="rounded-2xl border border-white/10 bg-white/90 px-5 py-4 text-stone-900 outline-none" placeholder="Number of guests" type="number" min="1" />
        <textarea className="min-h-28 rounded-2xl border border-white/10 bg-white/90 px-5 py-4 text-stone-900 outline-none" placeholder="Leave your wishes" />
        <button className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-4 font-medium text-stone-950 transition hover:bg-stone-200">
          <Icon name="send" size={17} /> Submit RSVP
        </button>
        {submitted && <p className="text-center text-sm text-white/75">Thank you. Your RSVP has been recorded locally for this demo.</p>}
      </motion.form>
    </section>
  );
}

function Extras() {
  const extras = [
    ["message", "Wishes", "Send your prayers and warm wishes for the couple."],
    ["gift", "Gift", `${CONFIG.bank.name} · ${CONFIG.bank.accountNo} · ${CONFIG.bank.accountName}`],
    ["camera", "Share Photos", "Capture memories and share them with the family after the event."],
  ];

  return (
    <section className="bg-[#eee8dc] px-6 py-24 md:py-32">
      <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-3">
        {extras.map(([iconName, title, text]) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-[2rem] bg-white/75 p-8 text-center shadow-sm"
          >
            <Icon name={iconName} className="mx-auto mb-5 text-stone-500" />
            <h3 className="font-serif text-3xl italic text-stone-900">{title}</h3>
            <p className="mt-4 text-sm leading-7 text-stone-600">{text}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-[#16140f] px-6 py-20 text-center text-white">
      <Icon name="heart" className="mx-auto mb-6 text-white/70" />
      <p className="font-serif text-5xl italic">Thank You</p>
      <p className="mt-5 text-sm uppercase tracking-[0.35em] text-white/45">
        {CONFIG.couple.groom} & {CONFIG.couple.bride}
      </p>
    </footer>
  );
}

export default function HeritageWeddingInvitation() {
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    runSanityTests();
    document.documentElement.style.scrollBehavior = "smooth";
    return () => {
      document.documentElement.style.scrollBehavior = "auto";
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#eee8dc] text-stone-900">
      <AnimatePresence>{!opened && <OpeningScreen onOpen={() => setOpened(true)} />}</AnimatePresence>
      <FloatingMusic />
      <Hero />
      <CoupleSection />
      <EventDetails />
      <Timeline />
      <Gallery />
      <RSVP />
      <Extras />
      <Footer />
    </main>
  );
}
