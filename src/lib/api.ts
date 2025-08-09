import { db } from './db'

export const api = {
  // جلب جميع الأناشيد
  async getTracks() {
    return await db.track.findMany({
      include: {
        artist: true,
        category: true,
        _count: {
          select: { favorites: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
  },

  // جلب الأناشيد الشائعة
  async getPopularTracks() {
    return await db.track.findMany({
      include: {
        artist: true,
        category: true,
        _count: {
          select: { favorites: true }
        }
      },
      orderBy: { playCount: 'desc' },
      take: 10
    })
  },

  // جلب التصنيفات
  async getCategories() {
    return await db.category.findMany({
      include: {
        _count: {
          select: { tracks: true }
        }
      },
      orderBy: { name: 'asc' }
    })
  },

  // جلب المنشدين
  async getArtists() {
    return await db.artist.findMany({
      include: {
        _count: {
          select: { tracks: true }
        }
      },
      orderBy: { name: 'asc' }
    })
  }
}