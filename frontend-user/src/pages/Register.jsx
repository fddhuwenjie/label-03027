import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../api'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) {
      setError('密码至少需要6个字符')
      return
    }
    setLoading(true)
    setError('')
    try {
      const { data } = await api.post('/auth/register', form)
      localStorage.setItem('user_token', data.token)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || '注册失败，请稍后重试')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gradient-to-br from-purple-50 via-white to-pink-50">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-10">
            <div className="lg:hidden text-5xl mb-4">✨</div>
            <h2 className="text-3xl font-bold text-gray-800">创建账号</h2>
            <p className="text-gray-500 mt-2">开启你的时尚穿搭之旅</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 text-red-600 px-5 py-4 rounded-xl text-sm font-medium flex items-center gap-2"
              >
                <span>⚠️</span>
                {error}
              </motion.div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">昵称</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full px-5 py-4 rounded-xl border border-gray-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-gray-800"
                placeholder="给自己取个好听的名字"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">邮箱地址</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full px-5 py-4 rounded-xl border border-gray-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-gray-800"
                placeholder="用于登录的邮箱"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">密码</label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full px-5 py-4 rounded-xl border border-gray-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-gray-800"
                placeholder="至少6个字符"
                required
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-primary to-secondary text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-60 text-lg"
            >
              {loading ? '注册中...' : '创建账号'}
            </motion.button>
          </form>

          <p className="text-center mt-8 text-gray-500">
            已有账号？
            <Link to="/login" className="text-primary font-semibold ml-1 hover:underline">
              立即登录
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Right Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 gradient-bg relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-32 right-16 w-40 h-40 border-2 border-white/30 rounded-full" />
          <div className="absolute bottom-20 right-32 w-24 h-24 border-2 border-white/30 rounded-full" />
          <div className="absolute top-20 left-20 w-20 h-20 border-2 border-white/30 rounded-full" />
        </div>
        
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="text-7xl mb-8">✨</div>
            <h1 className="text-5xl font-bold mb-6 leading-tight">
              开启你的<br />时尚之旅
            </h1>
            <p className="text-xl opacity-90 leading-relaxed max-w-md">
              加入我们，让AI成为你的私人穿搭顾问
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-16 space-y-4"
          >
            {[
              { icon: '📸', text: '轻松上传管理衣物' },
              { icon: '🎨', text: 'AI智能搭配推荐' },
              { icon: '💝', text: '收藏喜欢的穿搭' }
            ].map((item, i) => (
              <motion.div
                key={item.text}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                className="flex items-center gap-4"
              >
                <span className="text-2xl">{item.icon}</span>
                <span className="text-lg opacity-90">{item.text}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-32 right-16 w-40 h-40 bg-white/10 rounded-full" />
        <div className="absolute bottom-20 right-32 w-24 h-24 bg-white/10 rounded-full" />
        <div className="absolute top-20 left-20 w-20 h-20 bg-white/10 rounded-full" />
      </div>
    </div>
  )
}
