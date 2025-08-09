import { db } from "~/server/db";
import {
  getAuth,
  upload,
  createProduct,
  listProducts,
  discontinueProduct,
  listUserPurchases,
  requestMultimodalModel,
} from "~/server/actions";
import { z } from "zod";

// Track Management
export async function listTracks() {
  return await db.track.findMany({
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
}

export async function getTrack({ id }: { id: string }) {
  const track = await db.track.findUnique({
    where: { id },
    include: {
      artist: true,
      category: true,
      _count: {
        select: { favorites: true },
      },
    },
  });

  if (!track) {
    throw new Error("Track not found");
  }

  // Increment play count
  await db.track.update({
    where: { id },
    data: { playCount: { increment: 1 } },
  });

  return track;
}

export async function searchTracks({ query }: { query: string }) {
  if (!query.trim()) {
    return [];
  }

  return await db.track.findMany({
    where: {
      isActive: true,
      OR: [
        { title: { contains: query } },
        { artist: { name: { contains: query } } },
        { album: { contains: query } },
        { category: { name: { contains: query } } },
      ],
    },
    include: {
      artist: true,
      category: true,
      _count: {
        select: { favorites: true },
      },
    },
    orderBy: { playCount: "desc" },
  });
}

export async function createTrack(input: {
  title: string;
  artistId: string;
  categoryId: string;
  album?: string;
  duration: number;
  audioBase64: string;
  coverBase64?: string;
  lyrics?: string;
}) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  // Upload audio file
  const audioUrl = await upload({
    bufferOrBase64: input.audioBase64,
    fileName: `audio/${Date.now()}-${input.title.replace(/[^a-zA-Z0-9]/g, "_")}.mp3`,
  });

  // Upload cover image if provided
  let coverUrl: string | null = null;
  if (input.coverBase64) {
    coverUrl = await upload({
      bufferOrBase64: input.coverBase64,
      fileName: `covers/${Date.now()}-${input.title.replace(/[^a-zA-Z0-9]/g, "_")}.jpg`,
    });
  }

  const track = await db.track.create({
    data: {
      title: input.title,
      artistId: input.artistId,
      categoryId: input.categoryId,
      album: input.album,
      duration: input.duration,
      audioUrl,
      coverUrl,
      lyrics: input.lyrics,
    },
    include: {
      artist: true,
      category: true,
    },
  });

  // Send notification to all users about new track upload
  await notifyUsersAboutNewTrack(track);

  return track;
}

// User Favorites
export async function toggleFavorite({ trackId }: { trackId: string }) {
  const { userId } = await getAuth({ required: true });

  const existingFavorite = await db.userFavorite.findUnique({
    where: {
      userId_trackId: {
        userId,
        trackId,
      },
    },
  });

  if (existingFavorite) {
    await db.userFavorite.delete({
      where: { id: existingFavorite.id },
    });
    return { isFavorite: false };
  } else {
    await db.userFavorite.create({
      data: { userId, trackId },
    });
    return { isFavorite: true };
  }
}

export async function getUserFavorites() {
  const { userId } = await getAuth({ required: true });

  return await db.userFavorite.findMany({
    where: { userId },
    include: {
      track: {
        include: {
          artist: true,
          category: true,
          _count: {
            select: { favorites: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function checkFavoriteStatus(input?: { trackId: string }) {
  const auth = await getAuth();
  if (!auth.userId || !input?.trackId) {
    return { isFavorite: false };
  }

  const favorite = await db.userFavorite.findUnique({
    where: {
      userId_trackId: {
        userId: auth.userId,
        trackId: input.trackId,
      },
    },
  });

  return { isFavorite: !!favorite };
}

// Playlist Management
export async function createPlaylist(input: {
  name: string;
  description?: string;
  isPublic?: boolean;
}) {
  const { userId } = await getAuth({ required: true });

  return await db.playlist.create({
    data: {
      name: input.name,
      description: input.description,
      isPublic: input.isPublic || false,
      userId,
    },
  });
}

export async function getUserPlaylists() {
  const { userId } = await getAuth({ required: true });

  return await db.playlist.findMany({
    where: { userId },
    include: {
      _count: {
        select: { tracks: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function addTrackToPlaylist(input: {
  playlistId: string;
  trackId: string;
}) {
  const { userId } = await getAuth({ required: true });

  // Verify playlist ownership
  const playlist = await db.playlist.findFirst({
    where: {
      id: input.playlistId,
      userId,
    },
  });

  if (!playlist) {
    throw new Error("Playlist not found or access denied");
  }

  // Get next order number
  const lastTrack = await db.playlistTrack.findFirst({
    where: { playlistId: input.playlistId },
    orderBy: { order: "desc" },
  });

  const nextOrder = (lastTrack?.order || 0) + 1;

  return await db.playlistTrack.create({
    data: {
      playlistId: input.playlistId,
      trackId: input.trackId,
      order: nextOrder,
    },
  });
}

// Admin Functions
export async function setUserAsAdmin() {
  const { userId } = await getAuth({ required: true });

  return await db.user.upsert({
    where: { id: userId },
    update: { isAdmin: true },
    create: { id: userId, isAdmin: true },
  });
}

export async function getAdminStats() {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  const [
    totalTracks,
    totalUsers,
    totalPlaylists,
    totalPlays,
    totalCategories,
    totalArtists,
  ] = await Promise.all([
    db.track.count({ where: { isActive: true } }),
    db.user.count(),
    db.playlist.count(),
    db.track.aggregate({
      _sum: { playCount: true },
    }),
    db.category.count({ where: { isActive: true } }),
    db.artist.count({ where: { isActive: true } }),
  ]);

  return {
    totalTracks,
    totalUsers,
    totalPlaylists,
    totalPlays: totalPlays._sum.playCount || 0,
    totalCategories,
    totalArtists,
  };
}

// Popular tracks for homepage
export async function getPopularTracks() {
  return await db.track.findMany({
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
}

// Recent tracks
export async function getRecentTracks() {
  return await db.track.findMany({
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
}

// Category Management
export async function listCategories() {
  return await db.category.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { tracks: true },
      },
    },
  });
}

export async function getCategory({ id }: { id: string }) {
  const category = await db.category.findUnique({
    where: { id },
    include: {
      tracks: {
        where: { isActive: true },
        include: {
          artist: true,
          category: true,
          _count: {
            select: { favorites: true },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      _count: {
        select: { tracks: true },
      },
    },
  });

  if (!category) {
    throw new Error("Category not found");
  }

  return category;
}

export async function createCategory(input: {
  name: string;
  description?: string;
  imageBase64?: string;
}) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  let imageUrl: string | null = null;
  if (input.imageBase64) {
    imageUrl = await upload({
      bufferOrBase64: input.imageBase64,
      fileName: `categories/${Date.now()}-${input.name.replace(/[^a-zA-Z0-9]/g, "_")}.jpg`,
    });
  }

  return await db.category.create({
    data: {
      name: input.name,
      description: input.description,
      imageUrl,
    },
  });
}

// Artist Management
export async function listArtists() {
  return await db.artist.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { tracks: true },
      },
    },
  });
}

export async function getArtist({ id }: { id: string }) {
  const artist = await db.artist.findUnique({
    where: { id },
    include: {
      tracks: {
        where: { isActive: true },
        include: {
          artist: true,
          category: true,
          _count: {
            select: { favorites: true },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      _count: {
        select: { tracks: true },
      },
    },
  });

  if (!artist) {
    throw new Error("Artist not found");
  }

  return artist;
}

export async function createArtist(input: {
  name: string;
  biography?: string;
  imageBase64?: string;
}) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  let imageUrl: string | null = null;
  if (input.imageBase64) {
    imageUrl = await upload({
      bufferOrBase64: input.imageBase64,
      fileName: `artists/${Date.now()}-${input.name.replace(/[^a-zA-Z0-9]/g, "_")}.jpg`,
    });
  }

  const artist = await db.artist.create({
    data: {
      name: input.name,
      biography: input.biography,
      imageUrl,
    },
  });

  // Send notification to all users about new artist
  await notifyUsersAboutNewArtist(artist);

  return artist;
}

// Helper function to notify users about new artists
async function notifyUsersAboutNewArtist(artist: any) {
  try {
    // Get all users to notify
    const users = await db.user.findMany({
      select: { id: true },
    });

    // Create notifications for all users
    const notifications = users.map((user) => ({
      userId: user.id,
      title: "منشد جديد انضم للمنصة!",
      message: `مرحباً بالمنشد الجديد: ${artist.name}. استكشف أعماله الرائعة الآن!`,
      type: "new_artist",
    }));

    await db.notification.createMany({
      data: notifications,
    });

    console.log(`Sent new artist notifications to ${users.length} users`);
  } catch (error) {
    console.error("Failed to send new artist notifications:", error);
  }
}

// Tracks by category
export async function getTracksByCategory({
  categoryId,
}: {
  categoryId: string;
}) {
  return await db.track.findMany({
    where: {
      categoryId,
      isActive: true,
    },
    include: {
      artist: true,
      category: true,
      _count: {
        select: { favorites: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

// Tracks by artist
export async function getTracksByArtist({ artistId }: { artistId: string }) {
  return await db.track.findMany({
    where: {
      artistId,
      isActive: true,
    },
    include: {
      artist: true,
      category: true,
      _count: {
        select: { favorites: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

// Seed function to make the app creator an admin
export async function _seedAdminUser() {
  const builderId = "DgX397t3qVLERmDR";

  await db.user.upsert({
    where: { id: builderId },
    update: { isAdmin: true },
    create: { id: builderId, isAdmin: true },
  });

  console.log("Admin user created successfully");
}

// Advertisement Management
export async function listAdvertisements() {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  return await db.advertisement.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getActiveAdvertisements() {
  return await db.advertisement.findMany({
    where: {
      isActive: true,
      OR: [{ endDate: null }, { endDate: { gte: new Date() } }],
    },
    orderBy: { priority: "desc" },
  });
}

export async function createAdvertisement(input: {
  title: string;
  description?: string;
  audioBase64: string;
  imageBase64?: string;
  frequency: number;
  priority?: number;
  endDate?: string;
}) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  // Upload audio file
  const audioUrl = await upload({
    bufferOrBase64: input.audioBase64,
    fileName: `ads/audio/${Date.now()}-${input.title.replace(/[^a-zA-Z0-9]/g, "_")}.mp3`,
  });

  // Upload image if provided
  let imageUrl: string | null = null;
  if (input.imageBase64) {
    imageUrl = await upload({
      bufferOrBase64: input.imageBase64,
      fileName: `ads/images/${Date.now()}-${input.title.replace(/[^a-zA-Z0-9]/g, "_")}.jpg`,
    });
  }

  return await db.advertisement.create({
    data: {
      title: input.title,
      description: input.description,
      audioUrl,
      imageUrl,
      frequency: input.frequency,
      priority: input.priority || 1,
      endDate: input.endDate ? new Date(input.endDate) : null,
    },
  });
}

export async function updateAdvertisement(input: {
  id: string;
  title?: string;
  description?: string;
  frequency?: number;
  priority?: number;
  isActive?: boolean;
  endDate?: string;
}) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  const { id, ...updateData } = input;

  return await db.advertisement.update({
    where: { id },
    data: {
      ...updateData,
      endDate: input.endDate ? new Date(input.endDate) : undefined,
      updatedAt: new Date(),
    },
  });
}

export async function deleteAdvertisement({ id }: { id: string }) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  return await db.advertisement.delete({
    where: { id },
  });
}

export async function recordAdPlay({ adId }: { adId: string }) {
  const auth = await getAuth();

  // Increment ad play count
  await db.advertisement.update({
    where: { id: adId },
    data: { playCount: { increment: 1 } },
  });

  // Record play history
  await db.adPlayHistory.create({
    data: {
      adId,
      userId: auth.userId,
    },
  });
}

// Enhanced Admin Functions
export async function updateTrack(input: {
  id: string;
  title?: string;
  album?: string;
  duration?: number;
  lyrics?: string;
  isActive?: boolean;
}) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  const { id, ...updateData } = input;

  return await db.track.update({
    where: { id },
    data: {
      ...updateData,
      updatedAt: new Date(),
    },
  });
}

export async function deleteTrack({ id }: { id: string }) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  return await db.track.update({
    where: { id },
    data: { isActive: false },
  });
}

export async function updateCategory(input: {
  id: string;
  name?: string;
  description?: string;
  isActive?: boolean;
}) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  const { id, ...updateData } = input;

  return await db.category.update({
    where: { id },
    data: updateData,
  });
}

export async function deleteCategory({ id }: { id: string }) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  return await db.category.update({
    where: { id },
    data: { isActive: false },
  });
}

export async function updateArtist(input: {
  id: string;
  name?: string;
  biography?: string;
  isActive?: boolean;
}) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  const { id, ...updateData } = input;

  return await db.artist.update({
    where: { id },
    data: updateData,
  });
}

export async function deleteArtist({ id }: { id: string }) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  return await db.artist.update({
    where: { id },
    data: { isActive: false },
  });
}

// Enhanced Admin Stats
export async function getEnhancedAdminStats() {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  const [
    totalTracks,
    totalUsers,
    totalPlaylists,
    totalPlays,
    totalCategories,
    totalArtists,
    totalAds,
    totalAdPlays,
    recentTracks,
    topTracks,
  ] = await Promise.all([
    db.track.count({ where: { isActive: true } }),
    db.user.count(),
    db.playlist.count(),
    db.track.aggregate({ _sum: { playCount: true } }),
    db.category.count({ where: { isActive: true } }),
    db.artist.count({ where: { isActive: true } }),
    db.advertisement.count({ where: { isActive: true } }),
    db.advertisement.aggregate({ _sum: { playCount: true } }),
    db.track.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { artist: true, category: true },
    }),
    db.track.findMany({
      where: { isActive: true },
      orderBy: { playCount: "desc" },
      take: 5,
      include: { artist: true, category: true },
    }),
  ]);

  return {
    totalTracks,
    totalUsers,
    totalPlaylists,
    totalPlays: totalPlays._sum.playCount || 0,
    totalCategories,
    totalArtists,
    totalAds,
    totalAdPlays: totalAdPlays._sum.playCount || 0,
    recentTracks,
    topTracks,
  };
}

// Check if user is admin
export async function checkAdminStatus() {
  const auth = await getAuth();
  if (!auth.userId) {
    return { isAdmin: false };
  }

  const user = await db.user.findUnique({ where: { id: auth.userId } });
  return { isAdmin: user?.isAdmin || false };
}

// Comprehensive seed function for demo data
// Monetization Functions
export async function createSubscriptionProduct(input: {
  name: string;
  description: string;
  price: number; // in cents
}) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  return await createProduct({
    name: input.name,
    description: input.description,
    price: input.price,
    kind: "SUBSCRIPTION",
  });
}

export async function createOneTimeProduct(input: {
  name: string;
  description: string;
  price: number; // in cents
}) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  return await createProduct({
    name: input.name,
    description: input.description,
    price: input.price,
    kind: "IN_APP_PURCHASE",
  });
}

export async function getAllProducts() {
  return await listProducts();
}

export async function removeProduct({ productId }: { productId: string }) {
  const { userId } = await getAuth({ required: true });
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  return await discontinueProduct({ productId });
}

export async function getUserPurchases() {
  const { userId } = await getAuth({ required: true });
  return await listUserPurchases({ userId });
}

export async function checkPremiumStatus() {
  const auth = await getAuth();
  if (!auth.userId) {
    return { isPremium: false };
  }

  const user = await db.user.findUnique({ where: { id: auth.userId } });

  // Check if user has premium subscription or one-time purchase
  const purchases = await listUserPurchases({ userId: auth.userId });
  const hasPremiumPurchase = purchases.some(
    (purchase) =>
      purchase.name.toLowerCase().includes("premium") ||
      purchase.name.toLowerCase().includes("pro") ||
      purchase.name.toLowerCase().includes("اشتراك"),
  );

  const isPremium = user?.isPremium || hasPremiumPurchase;

  // Update user premium status if needed
  if (isPremium && !user?.isPremium) {
    await db.user.update({
      where: { id: auth.userId },
      data: { isPremium: true },
    });
  }

  return { isPremium };
}

// Donation Functions
export async function createDonation(input: {
  artistId: string;
  amount: number;
  message?: string;
}) {
  const { userId } = await getAuth({ required: true });

  return await db.donation.create({
    data: {
      userId,
      artistId: input.artistId,
      amount: input.amount,
      message: input.message,
    },
  });
}

export async function getArtistDonations({ artistId }: { artistId: string }) {
  return await db.donation.findMany({
    where: { artistId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getUserDonations() {
  const { userId } = await getAuth({ required: true });

  return await db.donation.findMany({
    where: { userId },
    include: {
      artist: {
        select: {
          id: true,
          name: true,
          imageUrl: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

// Notification Functions
export async function createNotification(input: {
  userId: string;
  title: string;
  message: string;
  type?: string;
}) {
  const { userId: adminId } = await getAuth({ required: true });
  const admin = await db.user.findUnique({ where: { id: adminId } });

  if (!admin?.isAdmin) {
    throw new Error("Unauthorized: Admin access required");
  }

  return await db.notification.create({
    data: {
      userId: input.userId,
      title: input.title,
      message: input.message,
      type: input.type || "info",
    },
  });
}

export async function getUserNotifications() {
  const { userId } = await getAuth({ required: true });

  return await db.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function markNotificationAsRead({
  notificationId,
}: {
  notificationId: string;
}) {
  const { userId } = await getAuth({ required: true });

  return await db.notification.updateMany({
    where: {
      id: notificationId,
      userId,
    },
    data: {
      isRead: true,
    },
  });
}

export async function markAllNotificationsAsRead() {
  const { userId } = await getAuth({ required: true });

  return await db.notification.updateMany({
    where: {
      userId,
      isRead: false,
    },
    data: {
      isRead: true,
    },
  });
}

// Helper function to notify users about new tracks
async function notifyUsersAboutNewTrack(track: any) {
  try {
    // Get all users to notify
    const users = await db.user.findMany({
      select: { id: true },
    });

    // Create notifications for all users
    const notifications = users.map((user) => ({
      userId: user.id,
      title: "أنشودة جديدة متاحة!",
      message: `تم إضافة أنشودة جديدة: "${track.title}" للمنشد ${track.artist.name} في تصنيف ${track.category.name}`,
      type: "new_track",
    }));

    await db.notification.createMany({
      data: notifications,
    });

    console.log(`Sent new track notifications to ${users.length} users`);
  } catch (error) {
    console.error("Failed to send new track notifications:", error);
  }
}

// Daily reminder function for cron job
export async function _sendDailyReminders() {
  try {
    // Get all users
    const users = await db.user.findMany({
      select: { id: true },
    });

    // Get popular tracks for today's recommendation
    const popularTracks = await db.track.findMany({
      where: { isActive: true },
      orderBy: { playCount: "desc" },
      take: 3,
      include: {
        artist: true,
      },
    });

    if (popularTracks.length === 0) {
      console.log("No tracks available for daily reminders");
      return;
    }

    const trackNames = popularTracks
      .map((t) => `"${t.title}" - ${t.artist.name}`)
      .join("، ");

    // Create daily reminder notifications for all users
    const notifications = users.map((user) => ({
      userId: user.id,
      title: "تذكير يومي - استمع لأجمل الأناشيد",
      message: `لا تنس الاستماع لأجمل الأناشيد اليوم! نقترح عليك: ${trackNames}`,
      type: "daily_reminder",
    }));

    await db.notification.createMany({
      data: notifications,
    });

    console.log(`Sent daily reminders to ${users.length} users`);
  } catch (error) {
    console.error("Failed to send daily reminders:", error);
  }
}

// Function to get unread notification count
export async function getUnreadNotificationCount() {
  const { userId } = await getAuth({ required: true });

  const count = await db.notification.count({
    where: {
      userId,
      isRead: false,
    },
  });

  return { count };
}

// Seed function for creating initial premium products
export async function _seedPremiumProducts() {
  const builderId = "DgX397t3qVLERmDR";

  // Ensure builder is admin
  await db.user.upsert({
    where: { id: builderId },
    update: { isAdmin: true },
    create: { id: builderId, isAdmin: true },
  });

  // Create premium subscription
  const premiumSubscription = await createProduct({
    name: "اشتراك سماع بريميوم",
    description:
      "استمتع بتجربة خالية من الإعلانات مع إمكانية الوصول لجميع الأناشيد والميزات المتقدمة",
    price: 999, // $9.99 per month
    kind: "SUBSCRIPTION",
  });

  // Create one-time premium purchase
  const premiumOneTime = await createProduct({
    name: "سماع بريميوم - مدى الحياة",
    description: "احصل على جميع الميزات المتقدمة مدى الحياة بدفعة واحدة",
    price: 2999, // $29.99 one-time
    kind: "IN_APP_PURCHASE",
  });

  console.log("Premium products created:", {
    subscription: premiumSubscription,
    oneTime: premiumOneTime,
  });

  return {
    subscription: premiumSubscription,
    oneTime: premiumOneTime,
  };
}

export async function _seedDemoData() {
  // Generate category images using requestMultimodalModel
  const islamicCategoryImage = await requestMultimodalModel({
    system:
      "You are a helpful assistant. Generate images using your generatePlaceholderImages tool based on the user's prompt. This is for a seed function so use generatePlaceholderImages.",
    messages: [
      {
        role: "user",
        content:
          "Generate a beautiful Islamic spiritual image with geometric patterns and calligraphy elements for a music category",
      },
    ],
    returnType: z
      .object({
        imageUrl: z.string().describe("The url of the generated image."),
      })
      .describe("A response containing the url of the generated image."),
  });

  const patrioticCategoryImage = await requestMultimodalModel({
    system:
      "You are a helpful assistant. Generate images using your generatePlaceholderImages tool based on the user's prompt. This is for a seed function so use generatePlaceholderImages.",
    messages: [
      {
        role: "user",
        content:
          "Generate a patriotic image with flags and national symbols for a music category",
      },
    ],
    returnType: z
      .object({
        imageUrl: z.string().describe("The url of the generated image."),
      })
      .describe("A response containing the url of the generated image."),
  });

  const childrenCategoryImage = await requestMultimodalModel({
    system:
      "You are a helpful assistant. Generate images using your generatePlaceholderImages tool based on the user's prompt. This is for a seed function so use generatePlaceholderImages.",
    messages: [
      {
        role: "user",
        content:
          "Generate a colorful and cheerful children's music image with cartoon elements and bright colors",
      },
    ],
    returnType: z
      .object({
        imageUrl: z.string().describe("The url of the generated image."),
      })
      .describe("A response containing the url of the generated image."),
  });

  const heritageCategoryImage = await requestMultimodalModel({
    system:
      "You are a helpful assistant. Generate images using your generatePlaceholderImages tool based on the user's prompt. This is for a seed function so use generatePlaceholderImages.",
    messages: [
      {
        role: "user",
        content:
          "Generate a traditional Arabic heritage image with ornate patterns and classical instruments",
      },
    ],
    returnType: z
      .object({
        imageUrl: z.string().describe("The url of the generated image."),
      })
      .describe("A response containing the url of the generated image."),
  });

  const motivationalCategoryImage = await requestMultimodalModel({
    system:
      "You are a helpful assistant. Generate images using your generatePlaceholderImages tool based on the user's prompt. This is for a seed function so use generatePlaceholderImages.",
    messages: [
      {
        role: "user",
        content:
          "Generate an energetic and motivational image with dynamic elements and inspiring visuals",
      },
    ],
    returnType: z
      .object({
        imageUrl: z.string().describe("The url of the generated image."),
      })
      .describe("A response containing the url of the generated image."),
  });

  // Create categories with descriptions and generated images
  const categories = await Promise.all([
    db.category.upsert({
      where: { name: "أناشيد إسلامية" },
      update: {},
      create: {
        name: "أناشيد إسلامية",
        description: "أناشيد دينية إسلامية تحمل معاني روحانية عميقة",
        imageUrl: islamicCategoryImage.imageUrl,
      },
    }),
    db.category.upsert({
      where: { name: "أناشيد وطنية" },
      update: {},
      create: {
        name: "أناشيد وطنية",
        description: "أناشيد تعبر عن حب الوطن والانتماء",
        imageUrl: patrioticCategoryImage.imageUrl,
      },
    }),
    db.category.upsert({
      where: { name: "أناشيد للأطفال" },
      update: {},
      create: {
        name: "أناشيد للأطفال",
        description: "أناشيد تعليمية وترفيهية مناسبة للأطفال",
        imageUrl: childrenCategoryImage.imageUrl,
      },
    }),
    db.category.upsert({
      where: { name: "أناشيد تراثية" },
      update: {},
      create: {
        name: "أناشيد تراثية",
        description: "أناشيد تحمل التراث العربي الأصيل",
        imageUrl: heritageCategoryImage.imageUrl,
      },
    }),
    db.category.upsert({
      where: { name: "أناشيد حماسية" },
      update: {},
      create: {
        name: "أناشيد حماسية",
        description: "أناشيد تبعث الحماس والطاقة الإيجابية",
        imageUrl: motivationalCategoryImage.imageUrl,
      },
    }),
  ]);

  // Create artists with detailed biographies
  // Generate artist images using requestMultimodalModel
  const maherZainImage = await requestMultimodalModel({
    system:
      "You are a helpful assistant. Generate images using your generatePlaceholderImages tool based on the user's prompt. This is for a seed function so use generatePlaceholderImages.",
    messages: [
      {
        role: "user",
        content:
          "Generate a professional portrait of a Middle Eastern male singer/musician with a warm smile and modern Islamic appearance",
      },
    ],
    returnType: z
      .object({
        imageUrl: z.string().describe("The url of the generated image."),
      })
      .describe("A response containing the url of the generated image."),
  });

  const samiYusufImage = await requestMultimodalModel({
    system:
      "You are a helpful assistant. Generate images using your generatePlaceholderImages tool based on the user's prompt. This is for a seed function so use generatePlaceholderImages.",
    messages: [
      {
        role: "user",
        content:
          "Generate a professional portrait of a British-Azerbaijani male musician with contemporary style",
      },
    ],
    returnType: z
      .object({
        imageUrl: z.string().describe("The url of the generated image."),
      })
      .describe("A response containing the url of the generated image."),
  });

  const misharyImage = await requestMultimodalModel({
    system:
      "You are a helpful assistant. Generate images using your generatePlaceholderImages tool based on the user's prompt. This is for a seed function so use generatePlaceholderImages.",
    messages: [
      {
        role: "user",
        content:
          "Generate a professional portrait of a Kuwaiti male Quran reciter with traditional Islamic appearance and serene expression",
      },
    ],
    returnType: z
      .object({
        imageUrl: z.string().describe("The url of the generated image."),
      })
      .describe("A response containing the url of the generated image."),
  });

  const ahmedBukhatirImage = await requestMultimodalModel({
    system:
      "You are a helpful assistant. Generate images using your generatePlaceholderImages tool based on the user's prompt. This is for a seed function so use generatePlaceholderImages.",
    messages: [
      {
        role: "user",
        content:
          "Generate a professional portrait of an Emirati male nasheed singer with traditional Gulf appearance",
      },
    ],
    returnType: z
      .object({
        imageUrl: z.string().describe("The url of the generated image."),
      })
      .describe("A response containing the url of the generated image."),
  });

  const mohamedTahaImage = await requestMultimodalModel({
    system:
      "You are a helpful assistant. Generate images using your generatePlaceholderImages tool based on the user's prompt. This is for a seed function so use generatePlaceholderImages.",
    messages: [
      {
        role: "user",
        content:
          "Generate a professional portrait of a Sudanese male nasheed singer with warm and spiritual appearance",
      },
    ],
    returnType: z
      .object({
        imageUrl: z.string().describe("The url of the generated image."),
      })
      .describe("A response containing the url of the generated image."),
  });

  const firqatAlIkhaaImage = await requestMultimodalModel({
    system:
      "You are a helpful assistant. Generate images using your generatePlaceholderImages tool based on the user's prompt. This is for a seed function so use generatePlaceholderImages.",
    messages: [
      {
        role: "user",
        content:
          "Generate a group photo of a nasheed ensemble/choir with 4-5 male singers in traditional Islamic attire",
      },
    ],
    returnType: z
      .object({
        imageUrl: z.string().describe("The url of the generated image."),
      })
      .describe("A response containing the url of the generated image."),
  });

  // Create artists with detailed biographies and generated images
  const artists = await Promise.all([
    db.artist.upsert({
      where: { name: "ماهر زين" },
      update: {},
      create: {
        name: "ماهر زين",
        biography:
          "مطرب وملحن لبناني سويدي، يُعتبر من أشهر المنشدين في العالم العربي والإسلامي. اشتهر بأناشيده الهادفة التي تحمل رسائل إيجابية وروحانية.",
        imageUrl: maherZainImage.imageUrl,
      },
    }),
    db.artist.upsert({
      where: { name: "سامي يوسف" },
      update: {},
      create: {
        name: "سامي يوسف",
        biography:
          "مطرب ومؤلف بريطاني من أصل أذربيجاني، يجمع في أعماله بين الموسيقى الشرقية والغربية بأسلوب معاصر ومميز.",
        imageUrl: samiYusufImage.imageUrl,
      },
    }),
    db.artist.upsert({
      where: { name: "مشاري راشد العفاسي" },
      update: {},
      create: {
        name: "مشاري راشد العفاسي",
        biography:
          "قارئ قرآن ومنشد كويتي مشهور، يتميز بصوته العذب وأدائه المؤثر للأناشيد الدينية والروحانية.",
        imageUrl: misharyImage.imageUrl,
      },
    }),
    db.artist.upsert({
      where: { name: "أحمد بوخاطر" },
      update: {},
      create: {
        name: "أحمد بوخاطر",
        biography:
          "منشد إماراتي رائد في مجال الأناشيد الإسلامية، له تاريخ طويل في إنتاج الأعمال الهادفة.",
        imageUrl: ahmedBukhatirImage.imageUrl,
      },
    }),
    db.artist.upsert({
      where: { name: "محمد طه الجنيد" },
      update: {},
      create: {
        name: "محمد طه الجنيد",
        biography:
          "منشد سوداني يتميز بأسلوبه الروحاني العميق وصوته المؤثر في الأناشيد الدينية.",
        imageUrl: mohamedTahaImage.imageUrl,
      },
    }),
    db.artist.upsert({
      where: { name: "فرقة الإخاء" },
      update: {},
      create: {
        name: "فرقة الإخاء",
        biography:
          "فرقة إنشادية تجمع مجموعة من المنشدين المتميزين، تقدم أعمالاً جماعية رائعة.",
        imageUrl: firqatAlIkhaaImage.imageUrl,
      },
    }),
  ]);
  // Create sample tracks for each category and artist
  const sampleTracks = [
    {
      title: "بسم الله",
      artistName: "ماهر زين",
      categoryName: "أناشيد إسلامية",
      album: "Thank You Allah",
      duration: 245,
      lyrics:
        "بسم الله نبدأ\nوعلى الله نتوكل\nفي كل خطوة نخطوها\nوفي كل عمل نعمل",
    },
    {
      title: "الحمد لله",
      artistName: "سامي يوسف",
      categoryName: "أناشيد إسلامية",
      album: "Al-Mu'allim",
      duration: 198,
      lyrics: "الحمد لله رب العالمين\nالرحمن الرحيم\nمالك يوم الدين",
    },
    {
      title: "يا أمي",
      artistName: "مشاري راشد العفاسي",
      categoryName: "أناشيد إسلامية",
      album: "أمي",
      duration: 267,
      lyrics:
        "يا أمي يا حبيبتي\nيا نور عيني وحياتي\nأنت الحنان والأمان\nفي قلبي للأبد",
    },
    {
      title: "وطني الحبيب",
      artistName: "أحمد بوخاطر",
      categoryName: "أناشيد وطنية",
      album: "حب الوطن",
      duration: 223,
      lyrics:
        "وطني الحبيب\nأرض الآباء والأجداد\nفيك نشأنا وترعرعنا\nوإليك نعود",
    },
    {
      title: "أغنية الحروف",
      artistName: "فرقة الإخاء",
      categoryName: "أناشيد للأطفال",
      album: "تعلم وامرح",
      duration: 156,
      lyrics:
        "ألف باء تاء ثاء\nجيم حاء خاء دال\nتعلموا الحروف يا أطفال\nواقرأوا كتاب الله",
    },
    {
      title: "يا مسافر",
      artistName: "محمد طه الجنيد",
      categoryName: "أناشيد تراثية",
      album: "التراث الأصيل",
      duration: 301,
      lyrics:
        "يا مسافر قف قليلاً\nواسمع مني كلاماً جميلاً\nعن بلادي وأهلي\nوعن تراث أجدادي",
    },
    {
      title: "قم واعمل",
      artistName: "ماهر زين",
      categoryName: "أناشيد حماسية",
      album: "الطريق إلى النجاح",
      duration: 189,
      lyrics:
        "قم واعمل لا تتكاسل\nاجتهد في كل ما تفعل\nالنجاح يحتاج عزيمة\nوإرادة قوية",
    },
    {
      title: "أحبك ربي",
      artistName: "سامي يوسف",
      categoryName: "أناشيد إسلامية",
      album: "My Ummah",
      duration: 234,
      lyrics:
        "أحبك ربي حباً جماً\nأحبك حباً لا ينتهي\nأنت خالقي ورازقي\nوأنت معي في كل حين",
    },
    {
      title: "بلادي بلادي",
      artistName: "فرقة الإخاء",
      categoryName: "أناشيد وطنية",
      album: "حب الوطن",
      duration: 278,
      lyrics: "بلادي بلادي\nلك حبي وفؤادي\nمصر يا أم البلاد\nأنت غايتي ومرادي",
    },
    {
      title: "قطار المعرفة",
      artistName: "أحمد بوخاطر",
      categoryName: "أناشيد للأطفال",
      album: "تعلم وامرح",
      duration: 167,
      lyrics:
        "قطار المعرفة يسير\nيحمل العلم والخير\nاركبوا معنا يا أطفال\nونتعلم الأشياء الجميلة",
    },
  ];

  // Create tracks with proper relationships
  for (const trackData of sampleTracks) {
    const artist = artists.find((a) => a.name === trackData.artistName);
    const category = categories.find((c) => c.name === trackData.categoryName);

    if (artist && category) {
      // Check if track already exists
      const existingTrack = await db.track.findFirst({
        where: {
          title: trackData.title,
          artistId: artist.id,
          categoryId: category.id,
        },
      });

      if (!existingTrack) {
        await db.track.create({
          data: {
            title: trackData.title,
            artistId: artist.id,
            categoryId: category.id,
            album: trackData.album,
            duration: trackData.duration,
            audioUrl: `https://example.com/audio/${trackData.title.replace(/\s+/g, "_")}.mp3`,
            coverUrl: `https://example.com/covers/${trackData.title.replace(/\s+/g, "_")}.jpg`,
            lyrics: trackData.lyrics,
            playCount: Math.floor(Math.random() * 1000) + 100, // Random play count between 100-1100
          },
        });
      }
    }
  }

  console.log("Demo data seeded successfully");
  return {
    categoriesCount: categories.length,
    artistsCount: artists.length,
    tracksCount: sampleTracks.length,
  };
}
