'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { use } from 'react';
import { formatCurrency } from '@/lib/utils';
import { useCart, useWishlist, useNotifications } from '@/hooks/useStore';
import { getProductBySlug, getRelatedProducts, mockCategories } from '@/mocks/products';
import { getReviewsByProductId, getAverageRating, getRatingBreakdown } from '@/mocks/reviews';
import { shippingOptions } from '@/mocks/orders';
import type { MockProduct, MockProductVariant, MockReview } from '@/mocks/types';

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { addToCart } = useCart();
  const { wishlist: wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();
  const { showNotification } = useNotifications();

  const [product, setProduct] = useState<MockProduct | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<MockProduct[]>([]);
  const [reviews, setReviews] = useState<MockReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState<MockProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    const loadProduct = async () => {
      setIsLoading(true);
      try {
        const productData = await getProductBySlug(slug);
        if (productData) {
          setProduct(productData);
          setSelectedVariant(productData.variants.find(v => v.isDefault) || productData.variants[0]);
          const [related, productReviews] = await Promise.all([
            getRelatedProducts(productData.id, 4),
            getReviewsByProductId(productData.id),
          ]);
          setRelatedProducts(related);
          setReviews(productReviews);
        }
      } catch (error) {
        console.error('Failed to load product:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadProduct();
  }, [slug]);

  const isInWishlist = product ? wishlistItems.some(item => item.productId === product.id) : false;
  const isInStock = selectedVariant ? selectedVariant.stock > 0 : false;
  const discount = product?.compareAtPrice ? Math.round((1 - product.sellingPrice / product.compareAtPrice) * 100) : 0;
  const ratingData = product ? getAverageRating(product.id) : { rating: 0, count: 0 };
  const ratingBreakdown = product ? getRatingBreakdown(product.id) : {};

  const category = product?.categoryId ? mockCategories.find(c => c.id === product.categoryId) : null;

  const renderStars = (r: number, size = 'text-lg') => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={`${size} ${i <= r ? 'text-yellow-400' : 'text-gray-300'}`}>
          ★
        </span>
      );
    }
    return stars;
  };

  const handleAddToCart = () => {
    if (!product || !selectedVariant || !isInStock) return;
    addToCart(product, selectedVariant, quantity);
    showNotification(`${product.name} added to cart`, 'success');
  };

  const handleToggleWishlist = () => {
    if (!product) return;
    if (isInWishlist) {
      removeFromWishlist(product.id);
      showNotification(`${product.name} removed from wishlist`, 'info');
    } else {
      addToWishlist(product);
      showNotification(`${product.name} added to wishlist`, 'success');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            <div className="aspect-square bg-gray-200 rounded-2xl animate-pulse" />
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4 animate-pulse" />
              <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse" />
              <div className="h-10 bg-gray-200 rounded w-1/3 animate-pulse" />
              <div className="h-32 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😔</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h1>
          <p className="text-gray-500 mb-4">The product you&apos;re looking for doesn&apos;t exist.</p>
          <Link href="/products" className="text-indigo-600 hover:underline">
            Browse all products →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <nav className="text-xs sm:text-sm flex items-center gap-1 sm:gap-2 flex-wrap">
            <Link href="/" className="text-gray-500 hover:text-indigo-600">Home</Link>
            <span className="text-gray-300">/</span>
            <Link href="/products" className="text-gray-500 hover:text-indigo-600">Products</Link>
            {category && (
              <>
                <span className="text-gray-300">/</span>
                <Link href={`/categories/${category.slug}`} className="text-gray-500 hover:text-indigo-600">{category.name}</Link>
              </>
            )}
            <span className="text-gray-300">/</span>
            <span className="text-gray-900 truncate max-w-37.5 sm:max-w-none">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-8 lg:mb-12">
          {/* Product Images */}
          <div className="space-y-3 sm:space-y-4">
            {/* Main Image */}
            <div className="aspect-square bg-white rounded-xl sm:rounded-2xl border border-gray-100 overflow-hidden relative">
              {product.images[selectedImage]?.url ? (
                <Image
                  src={product.images[selectedImage].url}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[120px] sm:text-[200px] text-gray-200">🛍️</div>
              )}
              {discount > 0 && (
                <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                  -{discount}%
                </span>
              )}
            </div>
            
            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2">
                {product.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-lg border-2 overflow-hidden shrink-0 flex items-center justify-center bg-white transition-all ${
                      selectedImage === index ? 'border-indigo-600' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {img?.url ? (
                      <Image src={img.url} alt="" width={80} height={80} className="object-cover w-full h-full" />
                    ) : (
                      <span className="text-2xl sm:text-3xl text-gray-300">🛍️</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-sm">
              {/* Brand & Category */}
              <div className="flex items-center gap-2 mb-2 text-xs sm:text-sm">
                <span className="text-indigo-600 font-medium">{product.brandId}</span>
                {category && (
                  <>
                    <span className="text-gray-300">•</span>
                    <Link href={`/categories/${category.slug}`} className="text-gray-500 hover:text-indigo-600">
                      {category.name}
                    </Link>
                  </>
                )}
              </div>

              {/* Title */}
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">{product.name}</h1>

              {/* Rating */}
              {ratingData.rating > 0 && (
                <div className="flex items-center gap-2 mb-3 sm:mb-4">
                  <div className="flex text-sm sm:text-base">{renderStars(Math.round(ratingData.rating), 'text-base sm:text-lg')}</div>
                  <span className="text-gray-500 text-xs sm:text-sm">
                    {ratingData.rating.toFixed(1)} ({reviews.length} reviews)
                  </span>
                </div>
              )}

              {/* Description */}
              <p className="text-gray-600 text-sm sm:text-base mb-4 sm:mb-6">{product.shortDescription}</p>

              {/* Price */}
              <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6 flex-wrap">
                <span className="text-2xl sm:text-3xl font-bold text-gray-900">{formatCurrency(product.sellingPrice)}</span>
                {product.compareAtPrice && (
                  <>
                    <span className="text-lg sm:text-xl text-gray-400 line-through">{formatCurrency(product.compareAtPrice)}</span>
                    <span className="bg-red-100 text-red-700 text-xs sm:text-sm font-bold px-2 py-1 rounded">
                      {discount}% OFF
                    </span>
                  </>
                )}
              </div>

              {/* Variants */}
              {product.variants.length > 1 && (
                <div className="mb-4 sm:mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Select Variant</label>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((variant) => (
                      <button
                        key={variant.id}
                        onClick={() => { setSelectedVariant(variant); setQuantity(1); }}
                        disabled={variant.stock === 0}
                        className={`px-3 sm:px-4 py-2 rounded-lg border text-xs sm:text-sm font-medium transition-all ${
                          selectedVariant?.id === variant.id
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                            : variant.stock === 0
                            ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed line-through'
                            : 'border-gray-300 hover:border-indigo-300'
                        }`}
                      >
                        {variant.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stock Status */}
              <div className="mb-4 sm:mb-6">
                {isInStock ? (
                  <div className="flex items-center gap-2 text-green-600">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    <span className="text-xs sm:text-sm font-medium">In Stock ({selectedVariant?.stock} available)</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-red-600">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    <span className="text-xs sm:text-sm font-medium">Out of Stock</span>
                  </div>
                )}
              </div>

              {/* Quantity & Add to Cart */}
              <div className="flex gap-3 sm:gap-4 mb-4 sm:mb-6">
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 sm:px-4 py-2 text-gray-600 hover:bg-gray-100 text-sm sm:text-base"
                    disabled={quantity <= 1}
                  >
                    −
                  </button>
                  <span className="px-3 sm:px-4 py-2 font-medium text-sm sm:text-base min-w-10 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(selectedVariant?.stock || 1, quantity + 1))}
                    className="px-3 sm:px-4 py-2 text-gray-600 hover:bg-gray-100 text-sm sm:text-base"
                    disabled={!selectedVariant || quantity >= selectedVariant.stock}
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={handleAddToCart}
                  disabled={!isInStock}
                  className={`flex-1 rounded-lg py-3 text-sm sm:text-base font-semibold transition-colors ${
                    isInStock
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {isInStock ? 'Add to Cart' : 'Out of Stock'}
                </button>
              </div>

              {/* Quick Actions */}
              <div className="flex gap-4 text-xs sm:text-sm">
                <button 
                  onClick={handleToggleWishlist}
                  className={`flex items-center gap-1 sm:gap-2 transition-colors ${
                    isInWishlist ? 'text-red-500' : 'text-gray-600 hover:text-indigo-600'
                  }`}
                >
                  {isInWishlist ? '❤️' : '🤍'} {isInWishlist ? 'In Wishlist' : 'Add to Wishlist'}
                </button>
              </div>
            </div>

            {/* Delivery Info */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-sm mt-4">
              <h3 className="font-semibold text-gray-900 mb-3 sm:mb-4 text-sm sm:text-base">Delivery Information</h3>
              <div className="space-y-3">
                {shippingOptions.map((option) => (
                  <div key={option.id} className="flex items-center gap-3">
                    <span className="text-xl sm:text-2xl">🚚</span>
                    <div>
                      <p className="font-medium text-gray-900 text-sm sm:text-base">{option.name}: {formatCurrency(option.price)}</p>
                      <p className="text-xs sm:text-sm text-gray-500">{option.estimatedDays}</p>
                    </div>
                  </div>
                ))}
                <div className="flex items-center gap-3">
                  <span className="text-xl sm:text-2xl">💳</span>
                  <div>
                    <p className="font-medium text-gray-900 text-sm sm:text-base">Cash on Delivery</p>
                    <p className="text-xs sm:text-sm text-gray-500">Pay when you receive</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm overflow-hidden mb-8 lg:mb-12">
          <div className="border-b overflow-x-auto">
            <nav className="flex min-w-max">
              {['description', 'specifications', 'reviews'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 sm:px-6 py-3 sm:py-4 text-sm sm:text-base font-medium capitalize transition-colors whitespace-nowrap ${
                    activeTab === tab
                      ? 'text-indigo-600 border-b-2 border-indigo-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab}
                  {tab === 'reviews' && ` (${reviews.length})`}
                </button>
              ))}
            </nav>
          </div>
          
          <div className="p-4 sm:p-6">
            {activeTab === 'description' && (
              <div className="prose prose-sm sm:prose-base prose-gray max-w-none">
                <p className="whitespace-pre-line">{product.description}</p>
              </div>
            )}

            {activeTab === 'specifications' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {product.attributes && Object.entries(product.attributes).map(([key, value]) => (
                  <div key={key} className="flex border-b border-gray-100 py-2 sm:py-3">
                    <span className="w-1/3 text-gray-500 text-sm capitalize">{key}</span>
                    <span className="w-2/3 font-medium text-gray-900 text-sm">{String(value)}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6">
                {/* Review Summary */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 p-4 sm:p-6 bg-gray-50 rounded-xl">
                  <div className="text-center">
                    <div className="text-3xl sm:text-4xl font-bold text-gray-900">{ratingData.rating.toFixed(1)}</div>
                    <div className="flex justify-center my-1">{renderStars(Math.round(ratingData.rating), 'text-sm sm:text-base')}</div>
                    <div className="text-xs sm:text-sm text-gray-500">{reviews.length} reviews</div>
                  </div>
                  <div className="flex-1 space-y-1 w-full sm:w-auto">
                    {[5, 4, 3, 2, 1].map((star) => (
                      <div key={star} className="flex items-center gap-2 text-xs sm:text-sm">
                        <span className="w-8 text-gray-500">{star}★</span>
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-yellow-400"
                            style={{ width: `${reviews.length ? (ratingBreakdown[star] || 0) / reviews.length * 100 : 0}%` }}
                          />
                        </div>
                        <span className="w-6 text-gray-500">{ratingBreakdown[star] || 0}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reviews List */}
                {reviews.length > 0 ? (
                  reviews.map((review) => (
                    <div key={review.id} className="border-b border-gray-100 pb-4 sm:pb-6 last:border-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <div className="flex">{renderStars(review.rating, 'text-xs sm:text-sm')}</div>
                        <span className="font-medium text-gray-900 text-sm sm:text-base">{review.title}</span>
                      </div>
                      <p className="text-gray-600 mb-2 text-sm">{review.content}</p>
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500 flex-wrap">
                        <span>{review.customerName}</span>
                        {review.isVerifiedPurchase && (
                          <span className="text-green-600">✓ Verified Purchase</span>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No reviews yet. Be the first to review this product!</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Related Products</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {relatedProducts.map((rp) => (
                <Link 
                  key={rp.id}
                  href={`/products/${rp.slug}`}
                  className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:border-indigo-200 hover:shadow-lg transition-all"
                >
                  <div className="aspect-square bg-gray-100 relative">
                    {rp.images[0]?.url ? (
                      <Image src={rp.images[0].url} alt={rp.name} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl text-gray-300">🛍️</div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="font-medium text-sm line-clamp-2 group-hover:text-indigo-600 transition-colors">{rp.name}</h3>
                    <p className="font-bold text-sm mt-1">{formatCurrency(rp.sellingPrice)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Add to Cart (Mobile) */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-3 flex gap-3 lg:hidden z-30">
        <div className="text-center">
          <p className="text-xs text-gray-500">Price</p>
          <p className="font-bold text-lg">{formatCurrency(product.sellingPrice)}</p>
        </div>
        <button
          onClick={handleAddToCart}
          disabled={!isInStock}
          className={`flex-1 rounded-lg py-3 font-semibold transition-colors ${
            isInStock
              ? 'bg-indigo-600 text-white active:bg-indigo-800'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {isInStock ? 'Add to Cart' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
}
