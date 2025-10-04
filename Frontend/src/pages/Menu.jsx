import React, { useState, useEffect, useMemo } from 'react';
import { FiShoppingCart, FiPlus, FiChevronDown, FiChevronUp, FiX, FiLoader } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAppContext } from '../context/AppContext';
import { useNavigate, useLocation } from 'react-router-dom';

// Add global styles for animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes fadeOut {
    from { opacity: 1; transform: translateX(0); }
    to { opacity: 0; transform: translateX(20px); }
  }
  .animate-slide-in {
    animation: slideIn 0.3s ease-out forwards;
  }
  .animate-fade-out {
    animation: fadeOut 0.3s ease-out forwards;
  }
`;
document.head.appendChild(style);

const Menu = () => {
  const { addToCart, cartItems, totalItems } = useCart();
  const { getMenuItems } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState({});
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get quantities from cart items
  const getItemQuantity = (itemId) => {
    const cartItem = cartItems.find(item => item.id === itemId || item._id === itemId);
    return cartItem ? cartItem.quantity : 0;
  };

  // Handle add to cart
  const handleAddToCart = (item, e) => {
    e.stopPropagation();
    const cartItem = { ...item, id: item._id || item.id };
    addToCart(cartItem);

    let notificationContainer = document.getElementById('notification-container');
    if (!notificationContainer) {
      notificationContainer = document.createElement('div');
      notificationContainer.id = 'notification-container';
      notificationContainer.className = 'fixed top-4 right-4 z-[9999] space-y-2';
      document.body.appendChild(notificationContainer);
    }

    const notification = document.createElement('div');
    notification.className = 'bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-3 animate-slide-in';
    notification.innerHTML = `
      <svg class="w-6 h-6 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
      </svg>
      <span class="font-semibold">${item.name} added to cart!</span>
    `;
    notificationContainer.appendChild(notification);

    setTimeout(() => {
      notification.classList.remove('animate-slide-in');
      notification.classList.add('animate-fade-out');
      setTimeout(() => {
        notification.remove();
        if (notificationContainer.children.length === 0) {
          notificationContainer.remove();
        }
      }, 300);
    }, 2000);
  };

  // Fetch menu data from API
  useEffect(() => {
    const fetchMenuData = async () => {
      try {
        setLoading(true);
        setError(null);

        const { menuApi } = await import('../services/api');
        const menuResponse = await menuApi.list();

        const defaultCats = [
          "Welcome Drinks",
          "Milk Shake",
          "Raita",
          "Rice",
          "Thali",
          "Punjabi Sabzi",
          "Gujarati Sabzi",
          "Gujarati Chat",
          "Morning Special",
          "Lassi",
          "Salad",
          "Papad",
          "Kathiyawadi",
          "Special Govardhan",
          "Dal-Kadhi",
          "Roti",
          "Sweet"
        ];

        if (menuResponse.data?.success) {
          const menuItems = menuResponse.data.data || [];
          setMenuItems(menuItems);
          const apiCategories = [...new Set(menuItems.map(item => item.category))];
          const mergedCategories = [...new Set([...defaultCats, ...apiCategories])];
          setCategories(mergedCategories);
        } else {
          setError(menuResponse.data?.message || 'Failed to fetch menu items');
          setCategories(defaultCats);
        }
      } catch (err) {
        console.error('Error fetching menu data:', err);
        setError('Server is not reachable. Please check https://www.govardhanthal.com/api');
        setMenuItems([]);
        setCategories([
          "Welcome Drinks",
          "Milk Shake",
          "Raita",
          "Rice",
          "Thali",
          "Punjabi Sabzi",
          "Gujarati Chat",
          "Morning Special",
          "Lassi",
          "Salad",
          "Papad",
          "Kathiyawadi",
          "Special Govardhan",
          "Dal-Kadhi",
          "Roti",
          "Sweet"
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchMenuData();
  }, []);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Auto-scroll to hash when component mounts or location changes
  useEffect(() => {
    if (location.hash) {
      const element = document.querySelector(location.hash);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [location]);

  // Category data
  const categoryData = useMemo(() => categories.map(category => ({
    id: category,
    name: category,
    description: 'Delicious dishes from our kitchen',
    icon: '🍽️'
  })), [categories]);

  useEffect(() => {
    if (categoryData.length > 0) {
      const initialExpandedState = {};
      categoryData.forEach(cat => { initialExpandedState[cat.id] = true; });
      setExpandedCategories(initialExpandedState);
    }
  }, [categoryData]);

  const toggleCategory = (categoryId) => {
    setExpandedCategories(prev => ({ ...prev, [categoryId]: !prev[categoryId] }));
  };

  const getFilteredItems = (categoryId) =>
    menuItems.filter(item =>
      item.category === categoryId &&
      (searchQuery === '' ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );

  const hasSearchResults = searchQuery === '' ||
    menuItems.some(item =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const visibleCategories = searchQuery === ''
    ? categoryData
    : categoryData.filter(cat =>
      menuItems.some(item =>
        item.category === cat.id &&
        (item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative h-64 md:h-80 bg-gradient-to-r from-orange-600/90 to-orange-700/90 text-white"
        style={{
          backgroundImage: 'url("/images/Fast%20Food.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}>
        <div className="relative max-w-7xl mx-auto h-full flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold text-center mb-4">Our Exquisite Menu</h1>
          <p className="text-lg md:text-xl text-orange-100 max-w-2xl text-center">
            Discover our handcrafted dishes made with the finest <br /> ingredients and authentic recipes.
          </p>
        </div>
      </div>

      {/* Category Navigation */}
      <div className={`sticky top-0 z-10 bg-white shadow-md transition-all duration-300 ${isScrolled ? 'py-2' : 'py-4'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex overflow-x-auto pb-2 space-x-2 hide-scrollbar">
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setActiveCategory('all');
              }}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${activeCategory === 'all'
                ? 'bg-orange-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              All Categories
            </button>
            {categoryData.map(category => (
              <button
                key={category.id}
                onClick={() => {
                  const element = document.getElementById(`category-${category.id}`);
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                  setActiveCategory(category.id);
                }}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors flex items-center ${activeCategory === category.id
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                <span className="mr-2">{category.icon}</span>
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex flex-col">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Find Your Favorite Dishes</h2>
            <div className="relative">
              <input
                type="text"
                placeholder="Search for dishes..."
                className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-lg"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 h-6 w-6 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <FiX className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Menu Categories */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-32">
        {loading ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm">
            <FiLoader className="animate-spin h-12 w-12 text-orange-600 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-700">Loading Menu...</h3>
          </div>
        ) : error ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm">
            <h3 className="text-xl font-medium text-red-600">Error Loading Menu</h3>
            <p className="text-gray-500 mt-2">{error}</p>
          </div>
        ) : !hasSearchResults ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm">
            <h3 className="text-xl font-medium text-gray-700">No items found</h3>
          </div>
        ) : (
          <div className="space-y-12">
            {visibleCategories.map(category => {
              const categoryItems = getFilteredItems(category.id);
              if (categoryItems.length === 0 && searchQuery) return null;
              const isExpanded = expandedCategories[category.id] !== false;

              return (
                <div key={category.id} id={`category-${category.id}`} className="scroll-mt-24">
                  <div className="flex items-center justify-between cursor-pointer mb-6" onClick={() => toggleCategory(category.id)}>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                        <span className="mr-3">{category.icon}</span>
                        {category.name}
                        <span className="ml-3 text-sm font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                          {searchQuery ? categoryItems.length : menuItems.filter(item => item.category === category.id).length} items
                        </span>
                      </h2>
                      <p className="text-gray-500 ml-10 mt-1">{category.description}</p>
                    </div>
                    {isExpanded ? <FiChevronUp className="text-gray-500 text-xl" /> : <FiChevronDown className="text-gray-500 text-xl" />}
                  </div>

                  {isExpanded && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {categoryItems.map(item => (
                        <div 
                          key={item._id || item.id} 
                          id={item.name.toLowerCase().replace(/\s+/g, '-')} 
                          className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 scroll-mt-24"
                        >
                          <div className="relative">
                            <div className="h-48 overflow-hidden">
                              <img src={item.image || '/images/placeholder.jpg'} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                                onError={(e) => { e.target.src = '/images/placeholder.jpg'; }} />
                            </div>
                          </div>
                          <div className="p-5">
                            <div className="flex justify-between items-start">
                              <h3 className="text-xl font-bold text-gray-900">{item.name}</h3>
                              <span className="text-lg font-bold text-orange-600">${Number(item.price).toFixed(2)}</span>
                            </div>
                            <p className="text-gray-600 mt-2 mb-4">{item.description}</p>
                            <div className="flex items-center justify-between mt-4">
                              <button onClick={(e) => handleAddToCart(item, e)} className="bg-orange-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-orange-700 transition-colors flex items-center gap-2">
                                <FiPlus className="text-lg" /> Add to Cart
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Cart */}
      {totalItems > 0 ? (
        <a href="/order" className="fixed bottom-8 right-8 bg-orange-600 hover:bg-orange-700 text-white w-16 h-16 rounded-full flex items-center justify-center shadow-lg z-20">
          <div className="relative">
            <FiShoppingCart className="text-2xl" />
            <span className="absolute -top-3 -right-3 bg-red-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center animate-bounce">
              {totalItems}
            </span>
          </div>
        </a>
      ) : (
        <button disabled className="fixed bottom-8 right-8 bg-gray-400 text-white w-16 h-16 rounded-full flex items-center justify-center shadow-lg z-20">
          <FiShoppingCart className="text-2xl" />
        </button>
      )}
    </div>
  );
};

export default Menu;
