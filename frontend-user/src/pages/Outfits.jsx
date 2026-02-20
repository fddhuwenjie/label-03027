import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import api from '../api'
import Toast from '../components/Toast'

export default function Outfits() {
  const [outfits, setOutfits] = useState([])
  const [generating, setGenerating] = useState(false)
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState({ show: false, message: '', type: 'error' })

  const showToast = (message, type = 'error') => {
    setToast({ show: true, message, type })
    setTimeout(() => setToast({ show: false, message: '', type: 'error' }), 4000)
  }

  const fetchOutfits = () => {
    api.get('/outfits').then(res => {
      setOutfits(res.data)
      setLoading(false)
    })
  }

  useEffect(() => { fetchOutfits() }, [])

  const generateOutfit = async () => {
    setGenerating(true)
    try {
      await api.post('/outfits/generate', { occasion: 'casual' })
      showToast('搭配生成成功！', 'success')
      fetchOutfits()
    } catch (err) {
      showToast(err.response?.data?.error || '生成失败，请稍后重试', 'error')
    }
    setGenerating(false)
  }

  const handleDelete = async (id) => {
    try {
      await api.delete(`/outfits/${id}`)
      showToast('删除成功', 'success')
      fetchOutfits()
    } catch (err) {
      showToast('删除失败', 'error')
    }
  }

  const toggleFavorite = async (outfit) => {
    await api.put(`/outfits/${outfit._id}`, { favorite: !outfit.favorite })
    fetchOutfits()
  }

  return (
    <div className="space-y-8">
      <Toast 
        show={toast.show} 
        message={toast.message} 
        type={toast.type}
        onClose={() => setToast({ ...toast, show: false })}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">我的搭配</h1>
          <p className="text-gray-500 mt-1">共 {outfits.length} 套搭配方案</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={generateOutfit}
          disabled={generating}
          className="px-8 py-3.5 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-full shadow-lg hover:shadow-xl transition-all disabled:opacity-70 flex items-center gap-3"
        >
          {generating ? (
            <>
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="text-xl"
              >
                ⏳
              </motion.span>
              生成中...
            </>
          ) : (
            <>
              <span className="text-xl">✨</span>
              自动搭配
            </>
          )}
        </motion.button>
      </div>

      {/* Tips */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-100"
      >
        <div className="flex items-start gap-4">
          <div className="text-3xl">💡</div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-1">智能搭配小贴士</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              系统会根据颜色搭配规则，为你推荐和谐的穿搭方案。上传更多衣物可以获得更丰富的搭配推荐。
              <Link to="/wardrobe" className="text-primary font-medium ml-1 hover:underline">
                去添加衣物 →
              </Link>
            </p>
          </div>
        </div>
      </motion.div>

      {/* Outfits Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 animate-pulse">
              <div className="h-6 bg-gray-100 rounded w-1/2 mb-4" />
              <div className="grid grid-cols-3 gap-2">
                {[...Array(3)].map((_, j) => (
                  <div key={j} className="aspect-square bg-gray-100 rounded-xl" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {outfits.map((outfit, i) => (
              <motion.div
                key={outfit._id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.05 }}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm card-hover"
              >
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                      {outfit.aiGenerated && (
                        <span className="px-3 py-1 bg-gradient-to-r from-primary to-secondary text-white text-xs font-semibold rounded-full whitespace-nowrap">
                          自动推荐
                        </span>
                      )}
                      <h3 className="font-bold text-gray-800 truncate">{outfit.name}</h3>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => toggleFavorite(outfit)}
                        className="w-9 h-9 rounded-full bg-gray-50 flex items-center justify-center text-lg hover:bg-pink-50 transition-colors"
                      >
                        {outfit.favorite ? '❤️' : '🤍'}
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDelete(outfit._id)}
                        className="w-9 h-9 rounded-full bg-gray-50 flex items-center justify-center text-lg hover:bg-red-50 transition-colors"
                      >
                        🗑️
                      </motion.button>
                    </div>
                  </div>

                  {/* Clothes Preview */}
                  <div className="grid grid-cols-3 gap-3">
                    {outfit.clothes?.slice(0, 3).map((item, idx) => (
                      <motion.div 
                        key={item._id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.1 }}
                        className="aspect-square rounded-xl overflow-hidden bg-gray-50 shadow-sm"
                      >
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" 
                        />
                      </motion.div>
                    ))}
                    {outfit.clothes?.length > 3 && (
                      <div className="aspect-square rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 font-medium">
                        +{outfit.clothes.length - 3}
                      </div>
                    )}
                  </div>

                  {/* Tags */}
                  {outfit.clothes?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {outfit.clothes.slice(0, 3).map(item => (
                        <span 
                          key={item._id} 
                          className="text-xs bg-gray-50 px-3 py-1.5 rounded-full text-gray-600 font-medium"
                        >
                          {item.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    {new Date(outfit.createdAt).toLocaleDateString('zh-CN')}
                  </span>
                  {outfit.favorite && (
                    <span className="text-sm text-primary font-medium flex items-center gap-1">
                      <span>❤️</span> 已收藏
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Empty State */}
      {!loading && outfits.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20"
        >
          <div className="relative inline-block">
            <div className="text-8xl mb-6 empty-state">✨</div>
            <div className="absolute -top-2 -right-2 text-4xl animate-bounce">👗</div>
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-3">还没有搭配方案</h3>
          <p className="text-gray-500 mb-8 max-w-md mx-auto">
            点击上方按钮，系统会根据你的衣橱自动推荐搭配
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={generateOutfit}
            disabled={generating}
            className="px-10 py-4 bg-gradient-to-r from-primary to-secondary text-white font-bold rounded-full shadow-xl hover:shadow-2xl transition-all"
          >
            {generating ? '生成中...' : '开始自动搭配'}
          </motion.button>
        </motion.div>
      )}
    </div>
  )
}
