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
    <>
      {/* 固定占位，防止页面跳动 */}
      <div className="fixed top-20 left-0 right-0 z-[10000] pointer-events-none h-16">
        <AnimatePresence>
          {show && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="flex justify-center pointer-events-auto"
            >
              <div className={`flex items-center gap-4 px-6 py-4 bg-gradient-to-r ${colors[type]} text-white rounded-2xl shadow-2xl min-w-[280px] max-w-[90vw]`}>
                <span className="text-xl flex-shrink-0">{icons[type]}</span>
                <p className="font-medium flex-1 text-sm">{message}</p>
                <button 
                  onClick={onClose}
                  className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors flex-shrink-0 text-sm"
                >
                  ✕
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
