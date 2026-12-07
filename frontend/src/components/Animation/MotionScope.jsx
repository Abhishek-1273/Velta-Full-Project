import { LazyMotion } from 'framer-motion'

const loadMotionFeatures = () => import('../../lib/motionFeatures.js').then((m) => m.default)

export default function MotionScope({ children }) {
  return <LazyMotion features={loadMotionFeatures}>{children}</LazyMotion>
}
