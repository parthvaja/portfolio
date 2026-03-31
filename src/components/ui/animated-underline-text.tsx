import { motion, Variants } from "framer-motion";

interface AnimatedTextProps {
  text: string;
  textClassName?: string;
  underlinePath?: string;
  underlineHoverPath?: string;
  underlineDuration?: number;
}

const pathVariants: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: { pathLength: 1, opacity: 1 },
};

const AnimatedText = ({
  text,
  textClassName = "",
  underlinePath = "M 0,10 Q 75,0 150,10 Q 225,20 300,10",
  underlineHoverPath = "M 0,10 Q 75,20 150,10 Q 225,0 300,10",
  underlineDuration = 1.5,
}: AnimatedTextProps) => {
  return (
    <span className="relative inline-block">
      <span className={textClassName}>{text}</span>
      <motion.svg
        viewBox="0 0 300 20"
        className="absolute -bottom-2 left-0 w-full h-3 overflow-visible"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <defs>
          <linearGradient id="underline-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(var(--primary))" />
            <stop offset="100%" stopColor="hsl(var(--accent))" />
          </linearGradient>
        </defs>
        <motion.path
          d={underlinePath}
          stroke="url(#underline-grad)"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          variants={pathVariants}
          transition={{ duration: underlineDuration, ease: "easeOut" }}
        />
      </motion.svg>
    </span>
  );
};

export default AnimatedText;
