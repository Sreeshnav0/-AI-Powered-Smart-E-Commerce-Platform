import { useEffect, useMemo, useState } from 'react';

const api = {
  products: '/api/products',
  search: '/api/search',
  recommendations: '/api/recommendations',
  assistant: '/api/assistant'
};

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [assistantPrompt, setAssistantPrompt] = useState('');
  const [assistantReply, setAssistantReply] = useState('Hello! Ask me for product recommendations or deals.');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    fetch(api.products)
      .then(res => res.json())
      .then(setProducts);
  }, []);

  const categories = useMemo(() => {
    return Array.from(new Set(products.map(product => product.category)));
  }, [products]);

  const displayedProducts = query ? searchResults : products;

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const addToCart = product => {
    setCart(current => {
      const existing = current.find(item => item.id === product.id);
      if (existing) {
        return current.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...current, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = productId => {
    setCart(current => current.filter(item => item.id !== productId));
  };

  const handleSearch = event => {
    event.preventDefault();
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    fetch(`${api.search}?q=${encodeURIComponent(query)}`)
      .then(res => res.json())
      .then(data => setSearchResults(data.results));
  };

  const handleRecommendation = category => {
    setSelectedCategory(category);
    fetch(`${api.recommendations}?category=${encodeURIComponent(category)}`)
      .then(res => res.json())
      .then(data => setSearchResults(data.recommendations));
  };

  const handleAssistant = event => {
    event.preventDefault();
    if (!assistantPrompt.trim()) return;

    fetch(api.assistant, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: assistantPrompt })
    })
      .then(res => res.json())
      .then(data => {
        setAssistantReply(data.reply);
        setAssistantPrompt('');
      });
  };

  return (
    <div className="page-shell">
      <header className="top-bar">
        <div>
          <h1>AI Smart E-Commerce</h1>
          <p>Smart search, recommendations, and assistant shopping help.</p>
        </div>
        <div className="cart-summary">
          <strong>Cart</strong>
          <span>{cart.length} items</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </header>

      <main className="layout-grid">
        <section className="panel">
          <div className="panel-header">
            <h2>Search Products</h2>
            <form onSubmit={handleSearch} className="search-form">
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search by name, category, or feature"
              />
              <button type="submit">Search</button>
            </form>
          </div>

          <div className="recommendations">
            <h3>Smart Recommendations</h3>
            <div className="chips">
              {categories.map(category => (
                <button key={category} type="button" onClick={() => handleRecommendation(category)}>
                  {category}
                </button>
              ))}
            </div>
            {selectedCategory && <p>Showing recommendations for {selectedCategory}</p>}
          </div>

          <div className="product-grid">
            {(displayedProducts.length ? displayedProducts : products).map(product => (
              <article key={product.id} className="product-card">
                <img src={product.image} alt={product.name} />
                <div className="product-copy">
                  <h4>{product.name}</h4>
                  <p>{product.description}</p>
                  <strong>${product.price.toFixed(2)}</strong>
                  <button onClick={() => addToCart(product)}>Add to cart</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="panel sidebar">
          <div className="assistant-card">
            <h2>AI Shopping Assistant</h2>
            <p>{assistantReply}</p>
            <form onSubmit={handleAssistant} className="assistant-form">
              <input
                value={assistantPrompt}
                onChange={e => setAssistantPrompt(e.target.value)}
                placeholder="Ask for deals, gifts, or recommendations"
              />
              <button type="submit">Ask</button>
            </form>
          </div>

          <div className="cart-panel">
            <h2>Cart details</h2>
            {cart.length === 0 ? (
              <p>Cart is empty. Add items to see totals.</p>
            ) : (
              <ul>
                {cart.map(item => (
                  <li key={item.id} className="cart-item">
                    <span>{item.name}</span>
                    <span>{item.quantity} × ${item.price.toFixed(2)}</span>
                    <button onClick={() => removeFromCart(item.id)}>Remove</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}

export default App;
