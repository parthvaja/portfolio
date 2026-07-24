import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { profile, availability } from "@/content/site";
import { useCounter } from "@/hooks/use-counter";

const ease = [0.16, 1, 0.3, 1] as const;

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
};

const item = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease } },
};

const stats = [
  { target: 5, suffix: "M+", label: "Files Processed" },
  { target: 200, suffix: "K", label: "Cost Saved", prefix: "$" },
  { target: 40, suffix: "%", label: "Throughput Gain" },
];

// Split paragraph into words and reveal each on scroll
function ScrollRevealText({ text, className }: { text: string; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const words = text.split(" ");

  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          className="inline-block mr-[0.3em]"
          initial={{ opacity: 0.15 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{
            duration: 0.3,
            delay: i * 0.02,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          {word}
        </motion.span>
      ))}
    </p>
  );
}

function SplineRobot() {
  const [Comp, setComp] = useState<any>(null);
  const [errored, setErr] = useState(false);

  useEffect(() => {
    import("@splinetool/react-spline")
      .then((mod) => setComp(() => mod.default))
      .catch(() => setErr(true));
  }, []);

  if (errored) return null;
  if (!Comp) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-5 h-5 border-2 border-border border-t-accent rounded-full animate-spin" />
      </div>
    );
  }
  return <Comp scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode" />;
}

function StatCounter({ target, suffix, label, prefix }: { target: number; suffix: string; label: string; prefix?: string }) {
  const { count, ref } = useCounter(target);
  return (
    <div ref={ref}>
      <div className="font-mono text-xl text-text font-medium tracking-tight">
        {prefix}{count}{suffix}
      </div>
      <div className="text-text-faint text-xs mt-0.5">{label}</div>
    </div>
  );
}

export default function Hero() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Parallax: robot moves slower (up), glow moves even slower
  const robotY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const glowY = useTransform(scrollYProgress, [0, 1], [0, -30]);

  return (
    <section ref={sectionRef} className="pt-28 pb-20 max-w-grid mx-auto px-6 relative">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left content */}
        <motion.div
          className="lg:col-span-7 space-y-5"
          variants={container}
          initial="hidden"
          animate="visible"
        >
          <motion.h1 variants={item} className="text-text">
            {profile.name}
          </motion.h1>

          <motion.p variants={item} className="text-text-muted text-[15px]">
            {profile.role} · {profile.location}
          </motion.p>

          {/* Scroll-reveal bio */}
          {profile.bio.map((paragraph, i) => (
            <ScrollRevealText
              key={i}
              text={paragraph}
              className="text-text-muted text-[15px] leading-[1.7]"
            />
          ))}

          {/* Stats strip */}
          <motion.div variants={item} className="flex gap-8 pt-4 pb-2">
            {stats.map((s) => (
              <StatCounter key={s.label} {...s} />
            ))}
          </motion.div>

          <motion.div variants={item} className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            <span className="font-mono text-xs text-text-muted tracking-tight">
              {availability.status}
            </span>
          </motion.div>

          <motion.p variants={item} className="pt-1">
            <a
              href="#contact"
              className="text-text text-[15px] hover:text-accent transition-colors duration-150"
            >
              Get in touch &rarr;
            </a>
          </motion.p>
        </motion.div>

        {/* Right: Spline robot with parallax */}
        <motion.div
          className="lg:col-span-5 relative aspect-square max-w-sm mx-auto w-full hidden lg:block"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2, ease }}
        >
          {/* Glow with parallax */}
          <motion.div
            className="absolute inset-0 bg-accent/5 rounded-2xl blur-3xl pointer-events-none"
            style={{ y: glowY }}
          />
          {/* Robot with parallax */}
          <motion.div
            className="relative w-full h-full rounded-xl overflow-hidden"
            style={{ y: robotY }}
          >
            <SplineRobot />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
