import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../api'

export default function Home() {
  const [user, setUser] = useState(null)
  const [recentClothes, setRecentClothes] = useState([])
  const [stats, setStats] = useState({ clothes: 0, outfits: 0 })

  useEffect(() => {
    api.get('/users/me').then(res => {
      setUser(res.data)
      setStats({ clothes: res.data.clothesCount || 0, outfits: res.data.outfitsCount || 0 })
    })
    api.get('/clothes').then(res => setRecentClothes(res.data.slice(0, 8)))
  }, [])

  const features = [
    { icon: '📸', title: '上传衣物', desc: '拍照或上传你的衣物，建立专属衣橱', link: '/wardrobe', color: 'from-pink-500 to-rose-500' },
    { icon: '🎨', title: '自动搭配', desc: '根据颜色规则推荐穿搭方案', link: '/outfits', color: 'from-purple-500 to-indigo-500' },
    { icon: '💝', title: '收藏搭配', desc: '保存喜欢的搭配随时查看', link: '/outfits', color: 'from-amber-500 to-orange-500' }
  ]

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 p-10 text-white"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative z-10">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl md:text-5xl font-bold mb-4"
          >
            你好，{user?.name || '时尚达人'} 👋
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="text-xl opacity-90 mb-8"
          >
            今天想穿什么呢？让我来帮你搭配
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex gap-8"
          >
            <div className="text-center">
              <div className="text-4xl font-bold">{stats.clothes}</div>
              <div className="text-sm opacity-80">件衣物</div>
            </div>
            <div className="w-px bg-white/30" />
            <div className="text-center">
              <div className="text-4xl font-bold">{stats.outfits}</div>
              <div className="text-sm opacity-80">套搭配</div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
          >
            <Link
              to={item.link}
              className="group block p-8 bg-white rounded-2xl shadow-sm card-hover relative overflow-hidden"
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${item.color} opacity-10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-500`} />
              <div className="relative z-10">
                <div className="text-5xl mb-5">{item.icon}</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{item.title}</h3>
                <p className="text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Recent Clothes */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-3xl p-8 shadow-sm"
      >
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">我的衣橱</h2>
            <p className="text-gray-500 mt-1">最近添加的衣物</p>
          </div>
          <Link 
            to="/wardrobe" 
            className="flex items-center gap-2 px-5 py-2.5 bg-pink-50 text-primary font-medium rounded-full hover:bg-pink-100 transition-colors"
          >
            查看全部
            <span>→</span>
          </Link>
        </div>

        {recentClothes.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {recentClothes.map((item, i) => (
              <motion.div 
                key={item._id} 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 * i }}
                className="group aspect-square rounded-2xl overflow-hidden bg-gray-100 relative"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="text-white font-medium truncate">{item.name}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="text-6xl mb-4 empty-state">👗</div>
            <p className="text-gray-400 text-lg">还没有衣物，快去添加吧！</p>
            <Link
              to="/wardrobe"
              className="inline-block mt-6 px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white font-medium rounded-full"
            >
              添加第一件衣物
            </Link>
          </div>
        )}
      </motion.div>

      {/* CTA Banner */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="relative overflow-hidden rounded-3xl gradient-bg p-10 text-white text-center"
      >
        <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/10 rounded-full translate-x-1/2 translate-y-1/2" />
        
        <div className="relative z-10">
          <div className="text-5xl mb-4">✨</div>
          <h2 className="text-3xl font-bold mb-4">获取今日搭配推荐</h2>
          <p className="text-lg opacity-90 mb-8 max-w-md mx-auto">
            根据颜色搭配规则，为你推荐最适合的穿搭方案
          </p>
          <Link
            to="/outfits"
            className="inline-block px-10 py-4 bg-white text-primary font-bold rounded-full shadow-xl hover:shadow-2xl hover:scale-105 transition-all"
          >
            立即体验智能搭配
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
