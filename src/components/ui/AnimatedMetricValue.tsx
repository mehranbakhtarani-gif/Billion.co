import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAdaptivePerformance } from '../../lib/smartMotion';

interface AnimatedMetricValueProps {
  /** Formatted string value (including Persian digits & separators) */
  value: string;
  className?: string;
}

/**
 * Smooth vertical morph transition for financial KPI numbers inspired by live analytics tickers.
 * - Uses compositor-only transform + opacity (zero layout thrash).
 * - Automatically snaps instantaneously in `max_performance` / `eco` mode or reduced-motion.
 */
export const AnimatedMetricValue: React.FC<AnimatedMetricValueProps> = ({
  value,
  className = '',
}) => {
  const { renderQuality, effectiveTier, hardwareHint } = useAdaptivePerformance();
  const skipMotion =
    renderQuality === 'max_performance' ||
    effectiveTier === 'eco' ||
    hardwareHint.prefersReducedMotion;

  const prevValueRef = useRef(value);
  const [direction, setDirection] = useState<1 | -1>(1);

  useEffect(() => {
    if (prevValueRef.current !== value) {
      // Subtle directional hint based on string length / lexicographic shift
      setDirection(value.length >= prevValueRef.current.length ? 1 : -1);
      prevValueRef.current = value;
    }
  }, [value]);

  if (skipMotion) {
    return <span className={className}>{value}</span>;
  }

  return (
    <span className="relative inline-flex overflow-hidden align-baseline">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ opacity: 0, y: direction * 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: direction * -6 }}
          transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className={className}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};
