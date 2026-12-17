import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    tagline: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    isVeg: { type: Boolean, default: true },
    isAvailable: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    prepTime: { type: String, default: '15 min' },
    rating: { type: Number, default: 4.8 },
    image: { type: String, default: '' },
    imagePublicId: { type: String, default: '' },
    icon: { type: String, default: '🍽️' },
    accent: { type: String, default: 'from-amber-100 to-orange-200' },
    spiceOptions: [{ type: String }],
    sizes: [
      {
        id: String,
        label: String,
        priceDelta: { type: Number, default: 0 },
      },
    ],
    addons: [
      {
        id: String,
        label: String,
        price: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
