import React from 'react';
import { ShoppingCart, Plus } from 'lucide-react';
import { Product } from '../constants';
import { motion } from 'motion/react';

export interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  key?: React.Key;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -5 }}
      className="group bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all hover:shadow-xl hover:shadow-slate-200/50"
    >
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />
        <button 
          onClick={() => onAddToCart(product)}
          className="absolute bottom-4 right-4 p-3 bg-white text-brand-600 rounded-full shadow-lg transform translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 hover:bg-brand-600 hover:text-white"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>
      
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <div>
            <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1">{product.category}</p>
            <h3 className="text-lg font-display font-bold text-slate-900 leading-tight">{product.name}</h3>
            <p className="text-xs text-slate-500 mt-1 italic">by {product.farmerName}</p>
          </div>
          <p className="text-lg font-bold text-slate-900">${product.price}</p>
        </div>
        <p className="text-sm text-slate-500 line-clamp-2 mb-4">{product.description}</p>
        <button 
          onClick={() => onAddToCart(product)}
          className="w-full flex items-center justify-center space-x-2 py-2.5 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors"
        >
          <ShoppingCart className="h-4 w-4" />
          <span>Add to Basket</span>
        </button>
      </div>
    </motion.div>
  );
}
