const mongoose = require('mongoose');

const outfitSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  clothes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Clothes' }],
  occasion: { type: String, default: 'casual' },
  season: [{ type: String, enum: ['spring', 'summer', 'autumn', 'winter'] }],
  favorite: { type: Boolean, default: false },
  wornDates: [{ type: Date }],
  aiGenerated: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Outfit', outfitSchema);
