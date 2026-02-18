import { motion, AnimatePresence } from 'framer-motion'

export default function Toast({ show, message, type = 'error', onClose }) {
  const icons = {
    error: '❌',
    success: '✅',
    warning: '⚠️',
    info: 'ℹ️'
  }

  const colors = {
    error: 'from-red-500 to-pink-500',
    success: 'from-green-500 to-emerald-500',
    warning: 'from-amber-500 to-orange-500',
    info: 'from-blue-500 to-indigo-500'
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -100, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -100, scale: 0.9 }}
          className="fixed top-24 left-1/2 -translate-x-1/2 z-[100]"
        >
          <div className={`flex items-center gap-4 px-6 py-4 bg-gradient-to-r ${colors[type]} text-white rounded-2xl shadow-2xl min-w-[300px]`}>
            <span className="text-2xl">{icons[type]}</span>
            <p className="font-medium flex-1">{message}</p>
            <button 
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
            >
              ✕
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
