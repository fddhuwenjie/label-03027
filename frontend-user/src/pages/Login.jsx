import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../api'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.post('/auth/init').catch(() => {})
      const { data } = await api.post('/auth/login', form)
      localStorage.setItem('user_token', data.token)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || '登录失败，请检查账号密码')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 gradient-bg relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-20 w-40 h-40 border-2 border-white/30 rounded-full" />
          <div className="absolute top-40 right-32 w-24 h-24 border-2 border-white/30 rounded-full" />
          <div className="absolute bottom-32 left-32 w-32 h-32 border-2 border-white/30 rounded-full" />
          <div className="absolute bottom-20 right-20 w-20 h-20 border-2 border-white/30 rounded-full" />
        </div>
        
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="text-7xl mb-8">👗</div>
            <h1 className="text-5xl font-bold mb-6 leading-tight">
              你的专属<br />智能衣橱
            </h1>
            <p className="text-xl opacity-90 leading-relaxed max-w-md">
              上传衣物，AI智能搭配，让每一天的穿搭都精彩
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-16 flex gap-8"
          >
            <div className="text-center">
              <div className="text-4xl font-bold">1000+</div>
              <div className="text-sm opacity-80 mt-1">活跃用户</div>
            </div>
            <div className="w-px bg-white/30" />
            <div className="text-center">
              <div className="text-4xl font-bold">50K+</div>
              <div className="text-sm opacity-80 mt-1">搭配生成</div>
            </div>
          </motion.div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-20 right-20 w-32 h-32 bg-white/10 rounded-full" />
        <div className="absolute bottom-32 right-32 w-48 h-48 bg-white/10 rounded-full" />
        <div className="absolute bottom-20 left-20 w-24 h-24 bg-white/10 rounded-full" />
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gradient-to-br from-pink-50 via-white to-purple-50">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-10">
            <div className="lg:hidden text-5xl mb-4">👗</div>
            <h2 className="text-3xl font-bold text-gray-800">欢迎回来</h2>
            <p className="text-gray-500 mt-2">登录你的专属衣橱账号</p>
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
              <label className="block text-sm font-semibold text-gray-700 mb-2">邮箱地址</label>
              <input
                type="text"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full px-5 py-4 rounded-xl border border-gray-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-gray-800"
                placeholder="请输入邮箱"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">密码</label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full px-5 py-4 rounded-xl border border-gray-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-gray-800"
                placeholder="请输入密码"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-primary to-secondary text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-shadow disabled:opacity-60 text-lg"
            >
              {loading ? '登录中...' : '登录'}
            </motion.button>
          </form>

          <p className="text-center mt-8 text-gray-500">
            还没有账号？
            <Link to="/register" className="text-primary font-semibold ml-1 hover:underline">
              立即注册
            </Link>
          </p>

          <div className="mt-10 text-center text-sm text-gray-400">
            <p>还没有账号？点击上方注册</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
