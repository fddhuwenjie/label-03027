import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../api'
import Toast from '../components/Toast'

const categories = [
  { key: '', label: '全部', icon: '👗' },
  { key: 'tops', label: '上衣', icon: '👚' },
  { key: 'bottoms', label: '下装', icon: '👖' },
  { key: 'dresses', label: '裙装', icon: '👗' },
  { key: 'outerwear', label: '外套', icon: '🧥' },
  { key: 'shoes', label: '鞋子', icon: '👟' },
  { key: 'accessories', label: '配饰', icon: '👜' }
]

const colors = [
  { key: 'black', label: '黑色', hex: '#1a1a1a' },
  { key: 'white', label: '白色', hex: '#ffffff' },
  { key: 'gray', label: '灰色', hex: '#9ca3af' },
  { key: 'navy', label: '藏青', hex: '#1e3a5f' },
  { key: 'blue', label: '蓝色', hex: '#3b82f6' },
  { key: 'beige', label: '米色', hex: '#d4c4a8' },
  { key: 'brown', label: '棕色', hex: '#8b5a2b' },
  { key: 'red', label: '红色', hex: '#ef4444' },
  { key: 'pink', label: '粉色', hex: '#ec4899' },
  { key: 'green', label: '绿色', hex: '#22c55e' }
]

export default function Wardrobe() {
  const [clothes, setClothes] = useState([])
  const [filter, setFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', category: 'tops', color: 'black', season: [], tags: '', brand: '' })

  const openAddModal = () => {
    // 如果当前有筛选分类，自动带入；否则默认第一个分类(tops)
    const defaultCategory = filter || 'tops'
    setForm({ name: '', category: defaultCategory, color: 'black', season: [], tags: '', brand: '' })
    setShowModal(true)
  }
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [toast, setToast] = useState({ show: false, message: '', type: 'error' })

  const showToast = (message, type = 'error') => {
    setToast({ show: true, message, type })
    setTimeout(() => setToast({ show: false, message: '', type: 'error' }), 4000)
  }

  const fetchClothes = () => {
    setLoading(true)
    const url = filter ? `/clothes?category=${filter}` : '/clothes'
    api.get(url).then(res => {
      setClothes(res.data)
      setLoading(false)
    })
  }

  useEffect(() => { fetchClothes() }, [filter])

  const handleFileChange = (e) => {
    const f = e.target.files[0]
    if (f) {
      setFile(f)
      setPreview(URL.createObjectURL(f))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) {
      showToast('请选择图片', 'warning')
      return
    }
    if (!form.name.trim()) {
      showToast('请输入衣物名称', 'warning')
      return
    }
    setUploading(true)

    const formData = new FormData()
    formData.append('image', file)
    formData.append('name', form.name)
    formData.append('category', form.category)
    formData.append('color', form.color)
    formData.append('season', JSON.stringify(form.season))
    formData.append('tags', JSON.stringify(form.tags.split(',').filter(Boolean)))
    formData.append('brand', form.brand)

    try {
      await api.post('/clothes', formData)
      setShowModal(false)
      setForm({ name: '', category: 'tops', color: 'black', season: [], tags: '', brand: '' })
      setFile(null)
      setPreview('')
      showToast('添加成功！', 'success')
      fetchClothes()
    } catch (err) {
      showToast('上传失败，请重试', 'error')
    }
    setUploading(false)
  }

  const handleDelete = async (id) => {
    try {
      await api.delete(`/clothes/${id}`)
      showToast('删除成功', 'success')
      fetchClothes()
    } catch (err) {
      showToast('删除失败', 'error')
    }
  }

  const toggleFavorite = async (item) => {
    await api.put(`/clothes/${item._id}`, { favorite: !item.favorite })
    fetchClothes()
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
          <h1 className="text-3xl font-bold text-gray-800">我的衣橱</h1>
          <p className="text-gray-500 mt-1">共 {clothes.length} 件衣物</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={openAddModal}
          className="px-8 py-3.5 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-full shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
        >
          <span className="text-xl">+</span>
          添加衣物
        </motion.button>
      </div>

      {/* Category Filter */}
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map(cat => (
          <motion.button
            key={cat.key}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setFilter(cat.key)}
            className={`flex items-center gap-2 px-6 py-3 rounded-full whitespace-nowrap font-medium transition-all ${
              filter === cat.key
                ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-pink-50 shadow-sm'
            }`}
          >
            <span className="text-lg">{cat.icon}</span>
            <span>{cat.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Clothes Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="aspect-[3/4] bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {clothes.map((item, i) => (
              <motion.div
                key={item._id}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: i * 0.03 }}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm card-hover"
              >
                <div className="aspect-[3/4] relative overflow-hidden">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                  />
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <div className="flex justify-center gap-3">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => toggleFavorite(item)}
                          className="w-12 h-12 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-2xl shadow-lg"
                        >
                          {item.favorite ? '❤️' : '🤍'}
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleDelete(item._id)}
                          className="w-12 h-12 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-2xl shadow-lg"
                        >
                          🗑️
                        </motion.button>
                      </div>
                    </div>
                  </div>

                  {/* Favorite Badge */}
                  {item.favorite && (
                    <div className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md">
                      ❤️
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 truncate">{item.name}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span 
                      className="w-4 h-4 rounded-full border border-gray-200" 
                      style={{ backgroundColor: colors.find(c => c.key === item.color)?.hex || '#ccc' }}
                    />
                    <span className="text-sm text-gray-500">
                      {categories.find(c => c.key === item.category)?.label}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Empty State */}
      {!loading && clothes.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20"
        >
          <div className="text-7xl mb-6 empty-state">👗</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">衣橱空空如也</h3>
          <p className="text-gray-500 mb-8">点击上方按钮，添加你的第一件衣物</p>
          <button
            onClick={openAddModal}
            className="px-8 py-4 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-full shadow-lg"
          >
            开始添加
          </button>
        </motion.div>
      )}

      {/* Add Modal - 使用 Portal 渲染到 body，避免层叠上下文问题 */}
      {createPortal(
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4"
              onClick={() => setShowModal(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                onClick={e => e.stopPropagation()}
                className="bg-white rounded-3xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">添加新衣物</h2>
                  <button 
                    onClick={() => setShowModal(false)}
                    className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Image Upload */}
                  <div
                    onClick={() => document.getElementById('file-input').click()}
                    className="aspect-[4/3] bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl flex items-center justify-center cursor-pointer overflow-hidden border-2 border-dashed border-pink-200 hover:border-primary transition-colors group"
                  >
                    {preview ? (
                      <img src={preview} alt="preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center p-8">
                        <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">📷</div>
                        <p className="text-gray-500 font-medium">点击上传衣物图片</p>
                        <p className="text-gray-400 text-sm mt-1">支持 JPG、PNG 格式</p>
                      </div>
                    )}
                  </div>
                  <input id="file-input" type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">衣物名称</label>
                    <input
                      type="text"
                      placeholder="例如：白色T恤"
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-xl border border-gray-200 focus:border-primary outline-none transition-all"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">分类</label>
                    <div className="grid grid-cols-3 gap-2">
                      {categories.slice(1).map(c => (
                        <button
                          key={c.key}
                          type="button"
                          onClick={() => setForm({ ...form, category: c.key })}
                          className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                            form.category === c.key 
                              ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-md' 
                              : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                          }`}
                        >
                          <span>{c.icon}</span>
                          <span>{c.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Color */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">颜色</label>
                    <div className="flex flex-wrap gap-2">
                      {colors.map(c => (
                        <button
                          key={c.key}
                          type="button"
                          onClick={() => setForm({ ...form, color: c.key })}
                          className={`w-10 h-10 rounded-full border-2 transition-all ${
                            form.color === c.key 
                              ? 'border-primary scale-110 shadow-lg' 
                              : 'border-gray-200 hover:scale-105'
                          }`}
                          style={{ backgroundColor: c.hex }}
                          title={c.label}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Brand */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">品牌（可选）</label>
                    <input
                      type="text"
                      placeholder="例如：ZARA"
                      value={form.brand}
                      onChange={e => setForm({ ...form, brand: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-xl border border-gray-200 focus:border-primary outline-none transition-all"
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex gap-4 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 py-4 border border-gray-200 rounded-xl font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      disabled={uploading}
                      className="flex-1 py-4 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                    >
                      {uploading ? '上传中...' : '添加衣物'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  )
}
