
const express = require('express');
const axios = require('axios');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// News API configuration
const NEWS_API_URL = 'https://newsapi.org/v2/top-headlines';
const API_KEY = process.env.API_KEY;

// Health check
app.get('/', (req, res) => {
  res.json({
    message: 'NewsPulse Backend is running!'
  });
});

// Paginated News API
app.get('/api/news', async (req, res) => {
  try {

    const {
      category = '',
      country = 'us',
      page = 1
    } = req.query;

    const pageNumber = Math.max(
      1,
      parseInt(page, 10) || 1
    );

    const PAGE_SIZE = 20;

    if (!API_KEY) {
      return res.status(500).json({
        message: 'News API key is missing'
      });
    }

    const response = await axios.get(NEWS_API_URL, {
      params: {
        country,
        category: category || undefined,
        page: pageNumber,
        pageSize: PAGE_SIZE,
        apiKey: API_KEY
      },
      timeout: 15000
    });

    res.json({
      articles: response.data.articles || [],
      totalResults: response.data.totalResults || 0,
      currentPage: pageNumber,
      pageSize: PAGE_SIZE
    });

  } catch (error) {

    console.error(
      'News API Error:',
      error.response?.data || error.message
    );

    res.status(error.response?.status || 500).json({
      message: 'Unable to fetch news articles'
    });

  }
});

// Start server
app.listen(PORT, () => {
  console.log(`NewsPulse server running on port ${PORT}`);
});
