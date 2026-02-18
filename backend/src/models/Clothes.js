const mongoose = require('mongoose');

const clothesSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['tops', 'bottoms', 'dresses', 'outerwear', 'shoes', 'accessories'],
    required: true 
  },
  color: { type: String, required: true },
  season: [{ type: String, enum: ['spring', 'summer', 'autumn', 'winter'] }],
  tags: [{ type: String }],
  image: { type: String, required: true },
  brand: { type: String, default: '' },
  favorite: { type: Boolean, default: false },
  wearCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Clothes', clothesSchema);
