import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const products = [
  { id: 1, name: 'Smart Speaker', category: 'Electronics', price: 129.99, description: 'Voice-enabled speaker with AI suggestions.', image: 'https://via.placeholder.com/300?text=Smart+Speaker' },
  { id: 2, name: 'Wireless Headphones', category: 'Audio', price: 199.99, description: 'Noise-cancelling headphones for immersive audio.', image: 'https://via.placeholder.com/300?text=Wireless+Headphones' },
  { id: 3, name: 'Fitness Tracker', category: 'Wearables', price: 79.99, description: 'Track activity, sleep, and health metrics.', image: 'https://via.placeholder.com/300?text=Fitness+Tracker' },
  { id: 4, name: 'Smartwatch', category: 'Wearables', price: 229.99, description: 'AI-powered smartwatch with personal coaching.', image: 'https://via.placeholder.com/300?text=Smartwatch' },
  { id: 5, name: 'Portable Projector', category: 'Home', price: 249.99, description: 'Compact projector for movies and presentations.', image: 'https://via.placeholder.com/300?text=Portable+Projector' }
];

app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/search', (req, res) => {
  const query = (req.query.q || '').toLowerCase();
  const filtered = products.filter(product => {
    return product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query);
  });
  res.json({ query, results: filtered });
});

app.get('/api/recommendations', (req, res) => {
  const category = (req.query.category || '').toLowerCase();
  const related = products.filter(product => product.category.toLowerCase() === category).slice(0, 3);
  res.json({ category, recommendations: related.length ? related : products.slice(0, 3) });
});

app.post('/api/assistant', (req, res) => {
  const prompt = (req.body.prompt || '').toLowerCase();
  let reply = 'I can help you find great products!';

  if (prompt.includes('recommend')) {
    reply = 'Based on your needs, I suggest a Smartwatch for health tracking or Wireless Headphones for entertainment.';
  } else if (prompt.includes('discount') || prompt.includes('sale')) {
    reply = 'Right now, select items like the Smart Speaker and Fitness Tracker offer the best value.';
  } else if (prompt.includes('best') || prompt.includes('top')) {
    reply = 'The Smartwatch is top-rated for wearables, while the Wireless Headphones are popular for audio lovers.';
  }

  res.json({ prompt, reply });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`AI E-Commerce API running on http://localhost:${PORT}`);
});
