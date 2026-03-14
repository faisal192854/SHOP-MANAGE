'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { 
  Plus, 
  Search, 
  ShoppingBag, 
  ShoppingCart, 
  X, 
  Trash2, 
  PlusCircle, 
  MinusCircle,
  Eye,
  Package,
  DollarSign,
  Tag,
  Image as ImageIcon,
  ExternalLink,
  Edit,
  Layers,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, CartItem, Project } from '@/types';

interface StoreViewProps {
  activeProjectId: string;
  isAdmin?: boolean;
}

export default function StoreView({ activeProjectId, isAdmin = true }: StoreViewProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [project, setProject] = useState<Project | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // New product form state
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    stock: 0,
    category: '',
    image: ''
  });

  // Load products and cart from localStorage
  useEffect(() => {
    const loadData = () => {
      const savedProducts = localStorage.getItem(`products_${activeProjectId}`);
      if (savedProducts) {
        setProducts(JSON.parse(savedProducts));
      } else {
        // Default products
        const defaultProducts: Product[] = [
          {
            id: '1',
            name: 'Premium T-Shirt',
            description: 'High-quality cotton t-shirt with a modern fit.',
            price: 25,
            stock: 50,
            category: 'Apparel',
            image: 'https://picsum.photos/seed/tshirt/400/400',
            projectId: activeProjectId
          },
          {
            id: '2',
            name: 'Wireless Headphones',
            description: 'Noise-canceling over-ear headphones with 40h battery life.',
            price: 199,
            stock: 15,
            category: 'Electronics',
            image: 'https://picsum.photos/seed/headphones/400/400',
            projectId: activeProjectId
          }
        ];
        setProducts(defaultProducts);
        localStorage.setItem(`products_${activeProjectId}`, JSON.stringify(defaultProducts));
      }

      const savedCart = localStorage.getItem(`cart_${activeProjectId}`);
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }

      const savedProjects = localStorage.getItem('projects');
      if (savedProjects) {
        const projects: Project[] = JSON.parse(savedProjects);
        const found = projects.find(p => p.id === activeProjectId);
        if (found) setProject(found);
      }
    };

    loadData();
  }, [activeProjectId]);

  // Save products to localStorage
  useEffect(() => {
    if (products.length > 0) {
      localStorage.setItem(`products_${activeProjectId}`, JSON.stringify(products));
    }
  }, [products, activeProjectId]);

  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem(`cart_${activeProjectId}`, JSON.stringify(cart));
  }, [cart, activeProjectId]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isEditing: boolean = false) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (isEditing && editingProduct) {
          setEditingProduct({ ...editingProduct, image: base64String });
        } else {
          setNewProduct({ ...newProduct, image: base64String });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProduct = () => {
    if (newProduct.name && newProduct.price !== undefined) {
      const product: Product = {
        id: Math.random().toString(36).substring(7),
        name: newProduct.name,
        description: newProduct.description || '',
        price: Number(newProduct.price),
        stock: Number(newProduct.stock || 0),
        category: newProduct.category || 'General',
        image: newProduct.image || `https://picsum.photos/seed/${newProduct.name}/400/400`,
        projectId: activeProjectId
      };
      setProducts([...products, product]);
      setNewProduct({ name: '', description: '', price: 0, stock: 0, category: '', image: '' });
      setIsAddingProduct(false);
    }
  };

  const handleUpdateProduct = () => {
    if (editingProduct && editingProduct.name && editingProduct.price !== undefined) {
      setProducts(products.map(p => p.id === editingProduct.id ? editingProduct : p));
      setEditingProduct(null);
    }
  };

  const handleDeleteProduct = (productId: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      setProducts(products.filter(p => p.id !== productId));
    }
  };

  const addToCart = (product: Product) => {
    const existingItem = cart.find(item => item.product.id === product.id);
    if (existingItem) {
      setCart(cart.map(item => 
        item.product.id === product.id 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.product.id === productId) {
        const newQuantity = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQuantity };
      }
      return item;
    }));
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const cartTotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  const handleWhatsAppCheckout = () => {
    if (!project?.whatsappNumber) {
      alert('WhatsApp number not set in shop settings.');
      return;
    }

    const cartDetails = cart.map(item => {
      const productUrl = `${window.location.origin}/${project.slug || ''}`;
      return `📦 পণ্য: ${item.product.name}\n🔢 পরিমাণ: ${item.quantity}\n💰 মূল্য: ${(item.product.price * item.quantity).toFixed(2)} BDT\n🔗 লিঙ্ক: ${productUrl}\n`;
    }).join('\n');

    const message = `আসসালামু আলাইকুম! আমি ${project.brandName || 'আপনার দোকান'} থেকে এই পণ্যগুলো অর্ডার করতে চাই:\n\n${cartDetails}\n\nসর্বমোট মূল্য: ${cartTotal.toFixed(2)} BDT`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${project.whatsappNumber.replace(/\+/g, '')}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto w-full min-h-screen bg-[#fcfcfc]">
      {/* Newsletter Style Header */}
      <header className="flex flex-col items-center justify-center py-16 border-b border-zinc-200 mb-12">
        <div className="mb-6">
          {project?.logo && (project.logo.startsWith('http') || project.logo.startsWith('/')) ? (
            <div className="w-20 h-20 rounded-full overflow-hidden border border-zinc-200 relative">
              <Image 
                src={project.logo} 
                alt="Logo" 
                fill 
                className="object-contain" 
                referrerPolicy="no-referrer"
              />
            </div>
          ) : (
            <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center text-white">
              <ShoppingBag className="w-8 h-8" />
            </div>
          )}
        </div>
        <h1 className="text-5xl font-serif italic tracking-tighter text-zinc-900 mb-2">
          {project?.brandName || 'The Collection'}
        </h1>
        {project?.logoDescription && (
          <p className="text-zinc-400 text-sm mb-2 italic">{project.logoDescription}</p>
        )}
        <p className="text-zinc-500 uppercase tracking-[0.2em] text-xs font-bold">Curated Essentials & Modern Classics</p>
        
        <div className="mt-10 flex items-center gap-6">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-transparent border-b border-zinc-200 focus:outline-none focus:border-zinc-900 transition-all text-sm"
            />
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-zinc-900 hover:text-zinc-500 transition-colors"
            >
              <ShoppingCart className="w-6 h-6" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-zinc-900 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>
            {isAdmin && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsAddingProduct(true)}
                  className="p-2 text-zinc-900 hover:text-zinc-500 transition-colors"
                  title="Add Product"
                >
                  <Plus className="w-6 h-6" />
                </button>
                {project?.slug && project?.isPublished && (
                  <a
                    href={`/${project.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-zinc-900 hover:text-zinc-500 transition-colors"
                    title="Visit Public Shop"
                  >
                    <ExternalLink className="w-6 h-6" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Product Grid - 4 Columns Square Style */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
        {filteredProducts.map((product) => (
          <motion.div
            layoutId={product.id}
            key={product.id}
            className="group flex flex-col"
          >
            <div 
              className="aspect-square relative overflow-hidden bg-zinc-100 cursor-pointer border border-zinc-100"
              onClick={() => setSelectedProduct(product)}
            >
              {product.image ? (
                <Image 
                  src={product.image} 
                  alt={product.name}
                  fill
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-300">
                  <ImageIcon className="w-12 h-12" />
                </div>
              )}
              
              <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                {isAdmin ? (
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingProduct(product);
                      }}
                      className="px-4 py-2 bg-white text-zinc-900 text-xs font-bold uppercase tracking-widest hover:bg-zinc-900 hover:text-white transition-all"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteProduct(product.id);
                      }}
                      className="px-4 py-2 bg-red-600 text-white text-xs font-bold uppercase tracking-widest hover:bg-red-700 transition-all"
                    >
                      Delete
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(product);
                    }}
                    className="px-4 py-2 bg-white text-zinc-900 text-xs font-bold uppercase tracking-widest hover:bg-zinc-900 hover:text-white transition-all transform translate-y-4 group-hover:translate-y-0"
                  >
                    Add to Cart
                  </button>
                )}
              </div>
            </div>
            
            <div className="mt-4 text-center">
              <div className="text-[10px] uppercase tracking-[0.15em] font-bold text-zinc-400 mb-1">
                {product.category}
              </div>
              <h3 className="font-serif text-lg text-zinc-900 group-hover:underline decoration-zinc-300 underline-offset-4 transition-all">
                {product.name}
              </h3>
              <div className="mt-1 text-sm font-medium text-zinc-600">
                {product.price.toFixed(2)} BDT
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add Product Modal */}
      <AnimatePresence>
        {isAddingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddingProduct(false)}
              className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
            >
              <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-zinc-900">Add New Product</h2>
                <button onClick={() => setIsAddingProduct(false)} className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
                  <X className="w-5 h-5 text-zinc-500" />
                </button>
              </div>
              <div className="p-6 space-y-5">
                <div>
                  <label className="flex items-center gap-2 text-sm font-bold text-zinc-700 mb-1.5">
                    <Tag className="w-4 h-4 text-zinc-400" />
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                    placeholder="e.g. Premium Coffee Beans"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-bold text-zinc-700 mb-1.5">
                      <DollarSign className="w-4 h-4 text-zinc-400" />
                      Price (BDT)
                    </label>
                    <input
                      type="number"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-2 text-sm font-bold text-zinc-700 mb-1.5">
                      <Package className="w-4 h-4 text-zinc-400" />
                      Stock
                    </label>
                    <input
                      type="number"
                      value={newProduct.stock}
                      onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-bold text-zinc-700 mb-1.5">
                    <Layers className="w-4 h-4 text-zinc-400" />
                    Category
                  </label>
                  <input
                    type="text"
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                    placeholder="e.g. Food, Electronics"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-bold text-zinc-700 mb-1.5">
                    <FileText className="w-4 h-4 text-zinc-400" />
                    Description
                  </label>
                  <textarea
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all h-24 resize-none"
                    placeholder="Tell us more about the product..."
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-bold text-zinc-700 mb-1.5">
                    <ImageIcon className="w-4 h-4 text-zinc-400" />
                    Product Image
                  </label>
                  <div className="flex flex-col gap-3">
                    <div className="relative group">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e)}
                        className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                      />
                    </div>
                    {newProduct.image && (
                      <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-zinc-200 shadow-sm">
                        <Image 
                          src={newProduct.image} 
                          alt="Preview" 
                          fill 
                          className="object-cover"
                        />
                        <button 
                          onClick={() => setNewProduct({ ...newProduct, image: '' })}
                          className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="p-6 bg-zinc-50 border-t border-zinc-100 flex gap-3">
                <button
                  onClick={() => setIsAddingProduct(false)}
                  className="flex-1 py-3 px-4 bg-white border border-zinc-200 text-zinc-700 font-bold rounded-xl hover:bg-zinc-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddProduct}
                  className="flex-1 py-3 px-4 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20"
                >
                  Create Product
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Product Details Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm"
            />
            <motion.div
              layoutId={selectedProduct.id}
              className="relative bg-white rounded-[32px] shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col md:flex-row"
            >
              <div className="md:w-1/2 aspect-square md:aspect-auto bg-zinc-100 relative">
                {selectedProduct.image && (
                  <Image 
                    src={selectedProduct.image} 
                    alt={selectedProduct.name}
                    fill
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                )}
                <button 
                  onClick={() => setSelectedProduct(null)}
                  className="absolute top-4 left-4 p-2 bg-white/90 backdrop-blur-sm rounded-full text-zinc-900 hover:bg-white transition-colors md:hidden"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="md:w-1/2 p-8 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full uppercase tracking-wider">
                    {selectedProduct.category}
                  </span>
                  <button onClick={() => setSelectedProduct(null)} className="hidden md:block p-2 hover:bg-zinc-100 rounded-full transition-colors">
                    <X className="w-5 h-5 text-zinc-500" />
                  </button>
                </div>
                <h2 className="text-3xl font-bold text-zinc-900 mb-2">{selectedProduct.name}</h2>
                <div className="text-2xl font-bold text-emerald-600 mb-6">{selectedProduct.price} BDT</div>
                
                <div className="space-y-6 flex-1">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 mb-2 flex items-center gap-2">
                      <Package className="w-4 h-4 text-zinc-400" />
                      Description
                    </h4>
                    <p className="text-zinc-600 leading-relaxed">
                      {selectedProduct.description}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                      <div className="text-xs font-bold text-zinc-400 uppercase mb-1">Stock Available</div>
                      <div className="text-lg font-bold text-zinc-900">{selectedProduct.stock} units</div>
                    </div>
                    <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                      <div className="text-xs font-bold text-zinc-400 uppercase mb-1">Product ID</div>
                      <div className="text-lg font-bold text-zinc-900">#{selectedProduct.id}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-zinc-100 flex gap-4">
                  <button
                    onClick={() => {
                      addToCart(selectedProduct);
                      setSelectedProduct(null);
                    }}
                    className="flex-1 py-4 bg-emerald-600 text-white font-bold rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Add to Cart
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Product Modal */}
      <AnimatePresence>
        {editingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingProduct(null)}
              className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
            >
              <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-zinc-900">Edit Product</h2>
                <button onClick={() => setEditingProduct(null)} className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
                  <X className="w-5 h-5 text-zinc-500" />
                </button>
              </div>
              <div className="p-6 space-y-5">
                <div>
                  <label className="flex items-center gap-2 text-sm font-bold text-zinc-700 mb-1.5">
                    <Tag className="w-4 h-4 text-zinc-400" />
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-bold text-zinc-700 mb-1.5">
                      <DollarSign className="w-4 h-4 text-zinc-400" />
                      Price (BDT)
                    </label>
                    <input
                      type="number"
                      value={editingProduct.price}
                      onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-2 text-sm font-bold text-zinc-700 mb-1.5">
                      <Package className="w-4 h-4 text-zinc-400" />
                      Stock
                    </label>
                    <input
                      type="number"
                      value={editingProduct.stock}
                      onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-bold text-zinc-700 mb-1.5">
                    <Layers className="w-4 h-4 text-zinc-400" />
                    Category
                  </label>
                  <input
                    type="text"
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-bold text-zinc-700 mb-1.5">
                    <FileText className="w-4 h-4 text-zinc-400" />
                    Description
                  </label>
                  <textarea
                    value={editingProduct.description}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all h-24 resize-none"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-bold text-zinc-700 mb-1.5">
                    <ImageIcon className="w-4 h-4 text-zinc-400" />
                    Product Image
                  </label>
                  <div className="flex flex-col gap-3">
                    <div className="relative group">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, true)}
                        className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                      />
                    </div>
                    {editingProduct.image && (
                      <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-zinc-200 shadow-sm">
                        <Image 
                          src={editingProduct.image} 
                          alt="Preview" 
                          fill 
                          className="object-cover"
                        />
                        <button 
                          onClick={() => setEditingProduct({ ...editingProduct, image: '' })}
                          className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="p-6 bg-zinc-50 border-t border-zinc-100 flex gap-3">
                <button
                  onClick={() => setEditingProduct(null)}
                  className="flex-1 py-3 px-4 bg-white border border-zinc-200 text-zinc-700 font-bold rounded-xl hover:bg-zinc-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateProduct}
                  className="flex-1 py-3 px-4 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20"
                >
                  Update Product
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Cart Sidebar */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-[60] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-50 rounded-xl">
                    <ShoppingBag className="w-6 h-6 text-emerald-600" />
                  </div>
                  <h2 className="text-xl font-bold text-zinc-900">Your Cart</h2>
                </div>
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
                  <X className="w-5 h-5 text-zinc-500" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center mb-4">
                      <ShoppingCart className="w-10 h-10 text-zinc-200" />
                    </div>
                    <h3 className="text-lg font-bold text-zinc-900">Your cart is empty</h3>
                    <p className="text-zinc-500 mt-1">Looks like you haven&apos;t added anything yet.</p>
                    <button 
                      onClick={() => setIsCartOpen(false)}
                      className="mt-6 text-emerald-600 font-bold hover:underline"
                    >
                      Start Shopping
                    </button>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.product.id} className="flex gap-4">
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-zinc-100 shrink-0 relative">
                        {item.product.image && (
                          <Image 
                            src={item.product.image} 
                            alt={item.product.name} 
                            fill
                            className="object-cover" 
                            referrerPolicy="no-referrer"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-bold text-zinc-900 truncate">{item.product.name}</h4>
                          <button 
                            onClick={() => removeFromCart(item.product.id)}
                            className="p-1 text-zinc-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="text-emerald-600 font-bold text-sm mb-2">{item.product.price} BDT</div>
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => updateQuantity(item.product.id, -1)}
                            className="text-zinc-400 hover:text-zinc-900 transition-colors"
                          >
                            <MinusCircle className="w-5 h-5" />
                          </button>
                          <span className="font-bold text-zinc-900 w-4 text-center">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.product.id, 1)}
                            className="text-zinc-400 hover:text-zinc-900 transition-colors"
                          >
                            <PlusCircle className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-6 bg-zinc-50 border-t border-zinc-100 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500 font-medium">Subtotal</span>
                    <span className="text-xl font-bold text-zinc-900">{cartTotal.toFixed(2)} BDT</span>
                  </div>
                  <button 
                    onClick={handleWhatsAppCheckout}
                    className="w-full py-4 bg-emerald-600 text-white font-bold rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-2"
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                    </svg>
                    WhatsApp Me
                  </button>
                  <p className="text-[10px] text-zinc-400 text-center">
                    Click to send your order via WhatsApp
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
