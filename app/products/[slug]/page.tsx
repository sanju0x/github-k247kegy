"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Star, Minus, Plus, ChevronRight, Truck, Shield, RotateCcw, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, cn } from "@/lib/utils";
import type { Product, Review } from "@/lib/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    async function fetchProduct() {
      setLoading(true);
      
      const { data: productData } = await supabase
        .from("products")
        .select("*, category:categories(*)")
        .eq("slug", slug)
        .eq("is_active", true)
        .single();

      if (productData) {
        setProduct(productData);
        
        // Fetch related products
        const { data: relatedData } = await supabase
          .from("products")
          .select("*")
          .eq("is_active", true)
          .neq("id", productData.id)
          .eq("category_id", productData.category_id)
          .limit(4);
        
        if (relatedData) setRelatedProducts(relatedData);

        // Fetch reviews
        const { data: reviewsData } = await supabase
          .from("reviews")
          .select("*, profile:profiles(full_name)")
          .eq("product_id", productData.id)
          .eq("is_approved", true)
          .order("created_at", { ascending: false })
          .limit(5);
        
        if (reviewsData) setReviews(reviewsData);
      }
      
      setLoading(false);
    }

    fetchProduct();
  }, [supabase, slug]);

  const handleAddToCart = async () => {
    if (!product) return;
    
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      // Check if item exists in cart
      const { data: existingItem } = await supabase
        .from("cart_items")
        .select("*")
        .eq("user_id", user.id)
        .eq("product_id", product.id)
        .single();

      if (existingItem) {
        await supabase
          .from("cart_items")
          .update({ quantity: existingItem.quantity + quantity })
          .eq("id", existingItem.id);
      } else {
        await supabase
          .from("cart_items")
          .insert({ user_id: user.id, product_id: product.id, quantity });
      }
    }
    
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length 
    : 4.5;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-24 pb-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 animate-pulse">
              <div className="aspect-square bg-secondary rounded-3xl" />
              <div className="space-y-6">
                <div className="h-4 bg-secondary rounded w-1/4" />
                <div className="h-8 bg-secondary rounded w-3/4" />
                <div className="h-6 bg-secondary rounded w-1/3" />
                <div className="h-24 bg-secondary rounded" />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-24 pb-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-20">
            <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
            <h1 className="text-2xl font-bold mb-2">Product Not Found</h1>
            <p className="text-muted-foreground mb-6">
              The product you are looking for does not exist or has been removed.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-full font-medium hover:bg-primary/90 transition-colors"
            >
              Browse Products
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm mb-8">
            <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
            <Link href="/products" className="text-muted-foreground hover:text-foreground transition-colors">
              Products
            </Link>
            {product.category && (
              <>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
                <Link 
                  href={`/products?category=${product.category.id}`} 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {product.category.name}
                </Link>
              </>
            )}
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
            <span className="text-foreground font-medium truncate">{product.name}</span>
          </nav>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Product Images */}
            <div className="space-y-4">
              {/* Main Image */}
              <div className="relative aspect-square bg-secondary rounded-3xl overflow-hidden">
                {product.images && product.images[selectedImage] ? (
                  <Image
                    src={product.images[selectedImage]}
                    alt={product.name}
                    fill
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ShoppingBag className="w-24 h-24 text-muted-foreground/30" />
                  </div>
                )}

                {/* Discount Badge */}
                {product.compare_at_price && product.compare_at_price > product.price && (
                  <div className="absolute top-4 left-4 px-3 py-1.5 bg-destructive text-white text-sm font-medium rounded-full">
                    {Math.round((1 - product.price / product.compare_at_price) * 100)}% OFF
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {product.images && product.images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={cn(
                        "relative w-20 h-20 shrink-0 rounded-xl overflow-hidden border-2 transition-colors",
                        selectedImage === index ? "border-primary" : "border-transparent hover:border-border"
                      )}
                    >
                      <Image src={image} alt={`${product.name} ${index + 1}`} fill className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              {/* Category */}
              <p className="text-sm text-muted-foreground uppercase tracking-wide">
                {product.category?.name || product.tags?.[0] || "Product"}
              </p>

              {/* Name */}
              <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">{product.name}</h1>

              {/* Rating */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={cn(
                        "w-5 h-5",
                        i < Math.floor(averageRating) ? "fill-warning text-warning" : "text-border"
                      )} 
                    />
                  ))}
                </div>
                <span className="text-muted-foreground">
                  {averageRating.toFixed(1)} ({reviews.length} reviews)
                </span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold">{formatPrice(product.price)}</span>
                {product.compare_at_price && (
                  <span className="text-xl text-muted-foreground line-through">
                    {formatPrice(product.compare_at_price)}
                  </span>
                )}
              </div>

              {/* Description */}
              {product.short_description && (
                <p className="text-muted-foreground leading-relaxed">
                  {product.short_description}
                </p>
              )}

              {/* Stock Status */}
              <div className="flex items-center gap-2">
                {product.quantity > 0 ? (
                  <>
                    <span className="w-2 h-2 bg-success rounded-full" />
                    <span className="text-sm text-success font-medium">
                      In Stock ({product.quantity} available)
                    </span>
                  </>
                ) : (
                  <>
                    <span className="w-2 h-2 bg-destructive rounded-full" />
                    <span className="text-sm text-destructive font-medium">Out of Stock</span>
                  </>
                )}
              </div>

              {/* Quantity & Actions */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                {/* Quantity */}
                <div className="flex items-center border border-border rounded-xl">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 hover:bg-secondary transition-colors rounded-l-xl"
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <span className="w-14 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                    className="p-3 hover:bg-secondary transition-colors rounded-r-xl"
                    disabled={quantity >= product.quantity}
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  onClick={handleAddToCart}
                  disabled={product.quantity === 0 || addedToCart}
                  className={cn(
                    "flex-1 py-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors",
                    addedToCart 
                      ? "bg-success text-white" 
                      : "bg-primary text-primary-foreground hover:bg-primary/90",
                    product.quantity === 0 && "opacity-50 cursor-not-allowed"
                  )}
                >
                  {addedToCart ? (
                    <>
                      <Check className="w-5 h-5" />
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-5 h-5" />
                      Add to Cart
                    </>
                  )}
                </button>

                {/* Wishlist */}
                <button
                  onClick={() => setIsWishlisted(!isWishlisted)}
                  className={cn(
                    "p-4 border rounded-xl transition-colors",
                    isWishlisted ? "border-destructive bg-destructive/10" : "border-border hover:bg-secondary"
                  )}
                >
                  <Heart className={cn("w-5 h-5", isWishlisted && "fill-destructive text-destructive")} />
                </button>
              </div>

              {/* Features */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-border">
                <div className="text-center">
                  <Truck className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm font-medium">Free Delivery</p>
                  <p className="text-xs text-muted-foreground">On orders over &#8377;999</p>
                </div>
                <div className="text-center">
                  <Shield className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm font-medium">Secure Payment</p>
                  <p className="text-xs text-muted-foreground">100% protected</p>
                </div>
                <div className="text-center">
                  <RotateCcw className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm font-medium">Easy Returns</p>
                  <p className="text-xs text-muted-foreground">30 day policy</p>
                </div>
              </div>
            </div>
          </div>

          {/* Description & Reviews Tabs */}
          <div className="mt-16">
            <div className="border-b border-border">
              <div className="flex gap-8">
                <button className="pb-4 border-b-2 border-primary font-medium">Description</button>
                <button className="pb-4 text-muted-foreground hover:text-foreground transition-colors">
                  Reviews ({reviews.length})
                </button>
              </div>
            </div>

            <div className="py-8">
              {product.description ? (
                <div className="prose max-w-none text-muted-foreground">
                  <p>{product.description}</p>
                </div>
              ) : (
                <p className="text-muted-foreground">No description available for this product.</p>
              )}
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="mt-16">
              <h2 className="text-2xl font-bold mb-8">Related Products</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
                {relatedProducts.map((relatedProduct) => (
                  <Link
                    key={relatedProduct.id}
                    href={`/products/${relatedProduct.slug}`}
                    className="group bg-card rounded-2xl overflow-hidden border border-border hover:shadow-lg hover:border-transparent transition-all"
                  >
                    <div className="relative aspect-square bg-secondary overflow-hidden">
                      {relatedProduct.images && relatedProduct.images[0] ? (
                        <Image
                          src={relatedProduct.images[0]}
                          alt={relatedProduct.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <ShoppingBag className="w-10 h-10 text-muted-foreground/30" />
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium mb-2 line-clamp-1 group-hover:text-primary transition-colors">
                        {relatedProduct.name}
                      </h3>
                      <div className="flex items-baseline gap-2">
                        <span className="font-bold">{formatPrice(relatedProduct.price)}</span>
                        {relatedProduct.compare_at_price && (
                          <span className="text-sm text-muted-foreground line-through">
                            {formatPrice(relatedProduct.compare_at_price)}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
