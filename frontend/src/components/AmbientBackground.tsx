import { motion } from 'framer-motion';

export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Dot-matrix texture */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Hero spotlight */}
      <div
        className="absolute inset-x-0 top-0 h-[440px]"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(79,70,229,0.22), transparent 72%)',
        }}
      />

      {/* Indigo ambient orb */}
      <motion.div
        animate={{ x: [0, 36, -18, 0], y: [0, -24, 20, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-24 top-16 h-96 w-96 rounded-full bg-[#4F46E5] opacity-[0.12] blur-[120px]"
      />

      {/* Sky ambient orb */}
      <motion.div
        animate={{ x: [0, -32, 24, 0], y: [0, 28, -20, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -right-24 bottom-12 h-[28rem] w-[28rem] rounded-full bg-[#3B82F6] opacity-[0.12] blur-[120px]"
      />
    </div>
  );
}
