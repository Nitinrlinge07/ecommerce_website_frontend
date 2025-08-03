import React, { useState } from 'react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ArrowLeft, 
  Package,
  Truck,
  Shield,
  CreditCard,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const Cart = () => {
  const { 
    cart, 
    removeFromCart, 
    updateQuantity, 
    clearCart, 
    getCartTotal, 
    getCartCount 
  } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price);
  };

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
    } else {
      updateQuantity(productId, newQuantity);
    }
  };

  const handleRemoveItem = (productId, productName) => {
    removeFromCart(productId);
  };

  const handleClearCart = () => {
    if (cart.length > 0) {
      clearCart();
    }
  };

  const handleContinueShopping = () => {
    navigate('/products');
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error('Please login to proceed with checkout');
      navigate('/login');
      return;
    }

    if (cart.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    navigate('/checkout');
  };

  const calculateSubtotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const calculateShipping = () => {
    // Free shipping for orders above ₹5000, otherwise ₹200
    const subtotal = calculateSubtotal();
    return subtotal >= 5000 ? 0 : 200;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateShipping();
  };

  const CartItem = ({ item }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center space-x-4">
        {/* Product Image */}
        <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
          {item.image ? (
            <img
              src={item.image}
              alt={item.name}
              className="w-full h-full object-cover rounded-lg"
            />
          ) : (
            <Package className="w-8 h-8 text-gray-400" />
          )}
        </div>

        {/* Product Details */}
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-medium text-gray-900 truncate">{item.name}</h3>
          <p className="text-lg font-semibold text-primary-600 mt-1">
            {formatPrice(item.price)}
          </p>
        </div>

        {/* Quantity Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-12 text-center font-medium">{item.quantity}</span>
          <button
            onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Item Total */}
        <div className="text-right min-w-0">
          <p className="text-lg font-semibold text-gray-900">
            {formatPrice(item.price * item.quantity)}
          </p>
        </div>

        {/* Remove Button */}
        <button
          onClick={() => handleRemoveItem(item.productId, item.name)}
          className="text-red-500 hover:text-red-700 p-2"
          title="Remove item"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  const EmptyCart = () => (
    <div className="bg-white rounded-lg shadow-sm p-12 text-center">
      <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
      <p className="text-gray-500 mb-6">Add some products to get started</p>
      <button
        onClick={handleContinueShopping}
        className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
      >
        Start Shopping
      </button>
    </div>
  );

  const CartSummary = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
      
      <div className="space-y-3 mb-6">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Subtotal ({getCartCount()} items)</span>
          <span className="font-medium">{formatPrice(calculateSubtotal())}</span>
        </div>
        
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Shipping</span>
          <span className="font-medium">
            {calculateShipping() === 0 ? 'Free' : formatPrice(calculateShipping())}
          </span>
        </div>
        
        {calculateShipping() === 0 && (
          <div className="flex items-center text-sm text-green-600">
            <Truck className="w-4 h-4 mr-1" />
            Free shipping on orders above ₹5,000
          </div>
        )}
        
        <div className="border-t pt-3">
          <div className="flex justify-between text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(calculateTotal())}</span>
          </div>
        </div>
      </div>

      {/* Checkout Button */}
      <button
        onClick={handleCheckout}
        disabled={cart.length === 0 || loading}
        className="w-full bg-primary-600 text-white py-3 px-4 rounded-md font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
      >
        {loading ? (
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
        ) : (
          <>
            <CreditCard className="w-5 h-5 mr-2" />
            Proceed to Checkout
          </>
        )}
      </button>

      {/* Continue Shopping */}
      <button
        onClick={handleContinueShopping}
        className="w-full mt-3 text-primary-600 border border-primary-600 py-3 px-4 rounded-md font-medium hover:bg-primary-50"
      >
        Continue Shopping
      </button>
    </div>
  );

  const ShippingInfo = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <Truck className="w-5 h-5 mr-2" />
        Shipping Information
      </h3>
      <div className="space-y-3 text-sm text-gray-600">
        <div className="flex items-start">
          <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
          <div>
            <p className="font-medium text-gray-900">Free Shipping</p>
            <p>On orders above ₹5,000</p>
          </div>
        </div>
        <div className="flex items-start">
          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
          <div>
            <p className="font-medium text-gray-900">Standard Shipping</p>
            <p>₹200 for orders below ₹5,000</p>
          </div>
        </div>
        <div className="flex items-start">
          <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
          <div>
            <p className="font-medium text-gray-900">Delivery Time</p>
            <p>3-5 business days</p>
          </div>
        </div>
      </div>
    </div>
  );

  const SecurityInfo = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <Shield className="w-5 h-5 mr-2" />
        Secure Checkout
      </h3>
      <div className="space-y-3 text-sm text-gray-600">
        <div className="flex items-center">
          <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
          <span>SSL encrypted payment</span>
        </div>
        <div className="flex items-center">
          <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
          <span>Secure payment processing</span>
        </div>
        <div className="flex items-center">
          <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
          <span>Your data is protected</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
              <p className="text-gray-600 mt-2">
                {cart.length > 0 
                  ? `${getCartCount()} item${getCartCount() !== 1 ? 's' : ''} in your cart`
                  : 'Your cart is empty'
                }
              </p>
            </div>
            {cart.length > 0 && (
              <button
                onClick={handleClearCart}
                className="text-red-600 hover:text-red-700 text-sm font-medium"
              >
                Clear Cart
              </button>
            )}
          </div>
        </div>

        {cart.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item) => (
                <CartItem key={item.productId} item={item} />
              ))}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <CartSummary />
              <ShippingInfo />
              <SecurityInfo />
            </div>
          </div>
        )}

        {/* Back to Shopping */}
        {cart.length > 0 && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={handleContinueShopping}
              className="flex items-center text-primary-600 hover:text-primary-700 font-medium"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart; 