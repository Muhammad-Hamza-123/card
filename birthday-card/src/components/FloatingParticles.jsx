const PARTICLE_SETS = {
  partner: ["💖", "✨", "❤️", "💕", "💗"],
  friend: ["✨", "🎉", "🌟", "🎂", "💫"],
  parent: ["🌸", "✨", "💐", "❤️", "🌟"],
  sibling: ["🎉", "✨", "🎂", "💫", "🎈"],
  custom: ["✨", "🌟", "🎂", "💖", "💫"],
};

const SLOTS = [
  { left: "6%", duration: "9s", delay: "0s" },
  { left: "24%", duration: "11.5s", delay: "2s" },
  { left: "48%", duration: "10s", delay: "1s" },
  { left: "70%", duration: "12s", delay: "3.5s" },
  { left: "88%", duration: "9.5s", delay: "1.5s" },
];

export default function FloatingParticles({ relationType = "partner", contained = false }) {
  const icons = PARTICLE_SETS[relationType] || PARTICLE_SETS.partner;
  return (
    <div
      className={`${
        contained ? "absolute" : "fixed"
      } inset-0 pointer-events-none overflow-hidden z-0`}
    >
      {SLOTS.map((slot, idx) => (
        <div
          key={idx}
          className="heart-particle text-2xl sm:text-3xl opacity-70"
          style={{
            left: slot.left,
            animationDuration: slot.duration,
            animationDelay: slot.delay,
          }}
        >
          {icons[idx % icons.length]}
        </div>
      ))}
    </div>
  );
}
