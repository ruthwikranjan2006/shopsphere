import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Minus, Plus, Star } from 'lucide-react';
import { fetchProductDetail, submitProductReview } from '../../services/catalogService';
import { formatCurrency, formatDate } from '../../utils/format';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import { SelectInput, TextareaInput } from '../../components/ui/FormInput';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addingToCart, setAddingToCart] = useState(false);

  const [reviewRating, setReviewRating] = useState('5');
  const [reviewText, setReviewText] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProductDetail(id);
      setProduct(data);
      setSelectedImage(
        data.images?.[0]?.imageUrl || '/images/products/ceramic-vessel.svg'
      );
      setQuantity(1);
    } catch (err) {
      setError(err.message || 'Unable to load product details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <LoadingSpinner label="Loading product details..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState title="Product unavailable" description={error} onRetry={loadProduct} />
      </div>
    );
  }

  const images =
    product.images?.length > 0
      ? product.images
      : [{ id: 'fallback', imageUrl: '/images/products/ceramic-vessel.svg', altText: product.name }];
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price;
  const inStock = product.stockQuantity > 0;
  const saved = isWishlisted(product.id);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      showToast({ title: 'Please sign in to add items to your cart', variant: 'info' });
      navigate('/login');
      return;
    }
    setAddingToCart(true);
    try {
      await addItem(product.id, quantity);
      showToast({
        title: `Added ${quantity} × ${product.name}`,
        variant: 'success',
      });
    } catch (err) {
      showToast({ title: err.message || 'Unable to add item to cart', variant: 'error' });
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      showToast({ title: 'Sign in to save items to your wishlist', variant: 'info' });
      navigate('/login');
      return;
    }
    try {
      const added = await toggleWishlist(product.id);
      showToast({
        title: added ? `Saved ${product.name}` : `Removed ${product.name} from wishlist`,
        variant: 'success',
      });
    } catch (err) {
      showToast({ title: err.message || 'Could not update wishlist', variant: 'error' });
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast({ title: 'Sign in to submit a review', variant: 'info' });
      navigate('/login');
      return;
    }
    if (reviewText.trim().length < 5) {
      showToast({ title: 'Please write at least 5 characters for your review', variant: 'error' });
      return;
    }

    setReviewSubmitting(true);
    try {
      await submitProductReview({
        productId: product.id,
        rating: Number(reviewRating),
        comment: reviewText.trim(),
      });
      setReviewText('');
      showToast({
        title: 'Review submitted',
        description: 'Your review will appear once approved by moderation.',
        variant: 'success',
      });
    } catch (err) {
      showToast({ title: err.message || 'Unable to submit review', variant: 'error' });
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-[#71717A]">
        <Link to="/" className="hover:text-[#18181B]">Home</Link>
        <span>/</span>
        {product.category && (
          <>
            <Link to={`/categories/${product.category.slug}`} className="hover:text-[#18181B]">
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-[#18181B]">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="space-y-4 lg:col-span-7">
          <div className="aspect-[4/5] overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]">
            <img
              src={selectedImage}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <button
                  key={img.id || img.imageUrl}
                  type="button"
                  onClick={() => setSelectedImage(img.imageUrl)}
                  aria-label={`View image ${idx + 1}`}
                  className={`aspect-[4/5] overflow-hidden rounded-md border bg-[#F4F4F5] ${
                    selectedImage === img.imageUrl
                      ? 'border-[#18181B] ring-1 ring-[#18181B]'
                      : 'border-[#E4E4E7]'
                  }`}
                >
                  <img
                    src={img.imageUrl}
                    alt={img.altText || `${product.name} view ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#71717A]">
              {product.category?.name}
            </span>
            <span className="font-mono text-xs text-[#71717A]">SKU: {product.sku}</span>
          </div>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#18181B] sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-4">
            <div className="flex items-baseline gap-2.5 tabular-nums">
              <span className="text-xl font-semibold text-[#18181B]">
                {formatCurrency(hasDiscount ? product.discountPrice : product.price)}
              </span>
              {hasDiscount && (
                <span className="text-sm text-[#71717A] line-through">
                  {formatCurrency(product.price)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 text-xs text-[#52525B] tabular-nums">
              <Star className="h-3.5 w-3.5 fill-[#18181B] text-[#18181B]" />
              <span>{Number(product.rating || 0).toFixed(1)}</span>
              <span className="text-[#71717A]">({product.reviewCount} reviews)</span>
            </div>
          </div>

          <div className="mt-4">
            <Badge tone={inStock ? (product.stockQuantity <= 5 ? 'warning' : 'success') : 'danger'}>
              {inStock ? `${product.stockQuantity} in stock` : 'Out of stock'}
            </Badge>
          </div>

          <p className="mt-6 border-t border-[#E4E4E7] pt-6 text-sm leading-6 text-[#52525B]">
            {product.description}
          </p>

          <div className="mt-8 space-y-4 border-t border-[#E4E4E7] pt-6">
            <div className="flex items-center gap-4">
              <span className="text-xs font-medium text-[#18181B]">Quantity</span>
              <div className="inline-flex items-center rounded-md border border-[#E4E4E7] bg-white">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={!inStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 items-center justify-center text-[#52525B] hover:bg-[#F4F4F5] disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={!inStock || quantity >= product.stockQuantity}
                  onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                  className="flex h-9 w-9 items-center justify-center text-[#52525B] hover:bg-[#F4F4F5] disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                fullWidth
                size="lg"
                disabled={!inStock}
                loading={addingToCart}
                onClick={handleAddToCart}
              >
                {inStock ? 'Add to Cart' : 'Currently Unavailable'}
              </Button>
              <Button variant="secondary" size="lg" onClick={handleWishlist}>
                <Heart className={`h-4 w-4 ${saved ? 'fill-[#18181B] text-[#18181B]' : ''}`} />
                {saved ? 'Saved' : 'Save'}
              </Button>
            </div>
          </div>

          <div className="mt-8 rounded-md border border-[#E4E4E7] bg-white p-4 text-xs leading-5 text-[#52525B]">
            <p className="font-medium text-[#18181B]">Delivery &amp; Payment</p>
            <p className="mt-1">
              Eligible for Cash on Delivery. Orders ship within 1–2 business days with tracked delivery.
            </p>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16 border-t border-[#E4E4E7] pt-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-lg font-semibold text-[#18181B]">Customer Reviews</h2>
            <p className="mt-1 text-xs text-[#71717A]">
              Customers who ordered this product may submit a review for moderation.
            </p>

            <form
              onSubmit={handleReviewSubmit}
              className="mt-6 space-y-4 rounded-lg border border-[#E4E4E7] bg-white p-5"
            >
              <h3 className="text-sm font-semibold text-[#18181B]">Write a review</h3>
              <SelectInput
                label="Rating"
                name="rating"
                value={reviewRating}
                onChange={(e) => setReviewRating(e.target.value)}
                options={[
                  { value: '5', label: '5 — Excellent' },
                  { value: '4', label: '4 — Very good' },
                  { value: '3', label: '3 — Satisfactory' },
                  { value: '2', label: '2 — Fair' },
                  { value: '1', label: '1 — Poor' },
                ]}
              />
              <TextareaInput
                label="Your review"
                name="reviewText"
                placeholder="Share material quality, fit, or everyday performance..."
                rows={3}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
              />
              <Button type="submit" size="sm" loading={reviewSubmitting}>
                Submit Review
              </Button>
            </form>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {(product.reviews || []).length === 0 ? (
              <div className="rounded-lg border border-[#E4E4E7] bg-white p-6 text-xs text-[#71717A]">
                No approved reviews for this product yet.
              </div>
            ) : (
              product.reviews.map((review) => (
                <article key={review.id} className="rounded-lg border border-[#E4E4E7] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-[#18181B]">{review.customerName}</p>
                    <span className="text-xs text-[#71717A]">{formatDate(review.createdAt)}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-[#18181B] text-[#18181B]" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[#52525B]">{review.comment}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
