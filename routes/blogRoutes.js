const express = require('express');
const router = express.Router();
const Post = require('../models/Post');

// 1. Fetch All Posts (Home Page with Category Filter)
router.get('/', async (req, res) => {
  try {
    const category = req.query.category;
    const filter = category ? { category } : {};
    const posts = await Post.find(filter).sort({ createdAt: -1 });
    res.render('index', { posts, selectedCategory: category });
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// 2. Render Create Post Form
router.get('/create', (req, res) => {
  res.render('create');
});

// 3. Create New Post
router.post('/create', async (req, res) => {
  try {
    const { title, content, category, tags } = req.body;
    const tagArray = tags ? tags.split(',').map(tag => tag.trim()) : [];
    await Post.create({ title, content, category, tags: tagArray });
    res.redirect('/');
  } catch (err) {
    res.status(400).send('Error creating post');
  }
});

// 4. View Single Post
router.get('/post/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).send('Post not found');
    res.render('post', { post });
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// 5. Add Comment to Post
router.post('/post/:id/comment', async (req, res) => {
  try {
    const { author, body } = req.body;
    const post = await Post.findById(req.params.id);
    post.comments.push({ author, body });
    await post.save();
    res.redirect(`/post/${req.params.id}`);
  } catch (err) {
    res.status(400).send('Error adding comment');
  }
});

module.exports = router;