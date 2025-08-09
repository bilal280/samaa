// server.js
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// API Routes
app.get('/api/tracks', async (req, res) => {
  try {
    const tracks = await prisma.track.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      include: {
        artist: true,
        category: true,
        _count: {
          select: { favorites: true },
        },
      },
    });
    res.json(tracks);
  } catch (error) {
    console.error('Error fetching tracks:', error);
    res.status(500).json({ error: 'Failed to fetch tracks' });
  }
});

app.get('/api/tracks/popular', async (req, res) => {
  try {
    const tracks = await prisma.track.findMany({
      where: { isActive: true },
      orderBy: { playCount: "desc" },
      take: 10,
      include: {
        artist: true,
        category: true,
        _count: {
          select: { favorites: true },
        },
      },
    });
    res.json(tracks);
  } catch (error) {
    console.error('Error fetching popular tracks:', error);
    res.status(500).json({ error: 'Failed to fetch popular tracks' });
  }
});

app.get('/api/tracks/recent', async (req, res) => {
  try {
    const tracks = await prisma.track.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        artist: true,
        category: true,
        _count: {
          select: { favorites: true },
        },
      },
    });
    res.json(tracks);
  } catch (error) {
    console.error('Error fetching recent tracks:', error);
    res.status(500).json({ error: 'Failed to fetch recent tracks' });
  }
});

app.get('/api/categories', async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { tracks: true },
        },
      },
    });
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

app.get('/api/artists', async (req, res) => {
  try {
    const artists = await prisma.artist.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { tracks: true },
        },
      },
    });
    res.json(artists);
  } catch (error) {
    console.error('Error fetching artists:', error);
    res.status(500).json({ error: 'Failed to fetch artists' });
  }
});

app.get('/api/advertisements/active', async (req, res) => {
  try {
    const ads = await prisma.advertisement.findMany({
      where: { 
        isActive: true,
        startDate: { lte: new Date() },
        OR: [
          { endDate: null },
          { endDate: { gte: new Date() } }
        ]
      },
      orderBy: { priority: "desc" },
    });
    res.json(ads);
  } catch (error) {
    console.error('Error fetching advertisements:', error);
    res.status(500).json({ error: 'Failed to fetch advertisements' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
