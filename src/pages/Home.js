import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Star, ShoppingCart } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import toast from 'react-hot-toast';
import ImageWithFallback from '../components/common/ImageWithFallback';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  const categories = [
    {
      name: 'Sofa Set',
      image: '/img/categories/sofa.jpg',
      description: 'Comfortable and stylish sofa sets for your living room'
    },
    {
      name: 'Dining Set',
      image: '/img/categories/dining.jpg',
      description: 'Elegant dining furniture for family gatherings'
    },
    {
      name: 'Wardrobe',
      image: '/img/categories/wardrobe.jpg',
      description: 'Spacious wardrobes for organized storage'
    },
    {
      name: 'Bedroom Set',
      image: '/img/categories/bedroom.jpg',
      description: 'Complete bedroom furniture sets'
    },
    {
      name: 'Modular Kitchen',
      image: '/img/categories/kitchen.jpg',
      description: 'Modern modular kitchen solutions'
    },
    {
      name: 'Living Room',
      image: '/img/categories/living.jpg',
      description: 'Complete living room furniture'
    },
    {
      name: 'Office Furniture',
      image: '/img/categories/office.jpg',
      description: 'Professional office furniture'
    }
  ];

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const response = await axios.get('/api/products?featured=true');
        // Handle both old and new API response structures
        const products = response.data.products || response.data;
        setFeaturedProducts(Array.isArray(products) ? products : []);
      } catch (error) {
        console.error('Error fetching featured products:', error);
        setFeaturedProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  const handleAddToCart = (product) => {
    addToCart(product);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h1 className="text-4xl md:text-6xl font-bold leading-tight">
                Premium Furniture for
                <span className="block text-yellow-300">Modern Living</span>
              </h1>
              <p className="text-xl text-primary-100">
                Discover our collection of high-quality furniture that combines 
                style, comfort, and functionality for your perfect home.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link 
                  to="/products" 
                  className="btn-primary bg-white text-primary-600 hover:bg-gray-100 flex items-center justify-center"
                >
                  Shop Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link 
                  to="/category/Sofa Set" 
                  className="btn-secondary border-white text-white hover:bg-white hover:text-primary-600"
                >
                  View Categories
                </Link>
              </div>
            </div>
            <div className="hidden lg:block">
              <img 
                src="/img/hero-furniture.jpg" 
                alt="Premium Furniture" 
                className="rounded-lg shadow-2xl"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Explore Our Categories
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              From living room to bedroom, we have everything you need to create 
              your perfect space.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={`/category/${category.name}`}
                className="group block"
              >
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200">
                  <div className="aspect-w-16 aspect-h-9 bg-gray-200">
                    <ImageWithFallback
                      src={category.image}
                      alt={category.name}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
                      fallbackIcon="🏠"
                      fallbackText={category.name}
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-gray-600 text-sm mt-1">
                      {category.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Featured Products
            </h2>
            <p className="text-lg text-gray-600">
              Handpicked premium furniture for your home
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.isArray(featuredProducts) && featuredProducts.length > 0 ? (
                featuredProducts.map((product) => (
                  <div key={product._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200">
                    <div className="aspect-w-16 aspect-h-9 bg-gray-200">
                      <ImageWithFallback
                        src={product.image}
                        alt={product.name}
                        className="w-full h-48 object-cover"
                        fallbackIcon="🪑"
                        fallbackText={product.name}
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {product.name}
                      </h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {product.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="text-lg font-bold text-primary-600">
                          ₹{product.userPrice?.toLocaleString() || product.dealerPrice?.toLocaleString()}
                        </div>
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="p-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 transition-colors"
                        >
                          <ShoppingCart className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <p className="text-gray-600">No featured products available at the moment.</p>
                </div>
              )}
            </div>
          )}

          <div className="text-center mt-8">
            <Link 
              to="/products" 
              className="btn-primary inline-flex items-center"
            >
              View All Products
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Premium Quality
              </h3>
              <p className="text-gray-600">
                All our furniture is crafted with the finest materials and 
                attention to detail.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingCart className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Fast Delivery
              </h3>
              <p className="text-gray-600">
                Quick and reliable delivery service across the country.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Customer Support
              </h3>
              <p className="text-gray-600">
                24/7 customer support to help you with any questions.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home; 