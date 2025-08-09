const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 بدء ملء قاعدة البيانات...');

  // إنشاء التصنيفات
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { name: 'أناشيد إسلامية' },
      update: {},
      create: {
        name: 'أناشيد إسلامية',
        description: 'أناشيد دينية إسلامية تحمل معاني روحانية عميقة',
        imageUrl: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=300&h=300&fit=crop',
      },
    }),
    prisma.category.upsert({
      where: { name: 'أناشيد وطنية' },
      update: {},
      create: {
        name: 'أناشيد وطنية',
        description: 'أناشيد تعبر عن حب الوطن والانتماء',
        imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop',
      },
    }),
    prisma.category.upsert({
      where: { name: 'أناشيد للأطفال' },
      update: {},
      create: {
        name: 'أناشيد للأطفال',
        description: 'أناشيد تعليمية وترفيهية مناسبة للأطفال',
        imageUrl: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=300&h=300&fit=crop',
      },
    }),
    prisma.category.upsert({
      where: { name: 'أناشيد تراثية' },
      update: {},
      create: {
        name: 'أناشيد تراثية',
        description: 'أناشيد تحمل التراث العربي الأصيل',
        imageUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
      },
    }),
  ]);

  console.log('✅ تم إنشاء التصنيفات');

  // إنشاء المنشدين
  const artists = await Promise.all([
    prisma.artist.upsert({
      where: { name: 'ماهر زين' },
      update: {},
      create: {
        name: 'ماهر زين',
        biography:
          'مطرب وملحن لبناني سويدي، يُعتبر من أشهر المنشدين في العالم العربي والإسلامي',
        imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop',
      },
    }),
    prisma.artist.upsert({
      where: { name: 'سامي يوسف' },
      update: {},
      create: {
        name: 'سامي يوسف',
        biography:
          'مطرب ومؤلف بريطاني من أصل أذربيجاني، يجمع في أعماله بين الموسيقى الشرقية والغربية',
        imageUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
      },
    }),
    prisma.artist.upsert({
      where: { name: 'مشاري راشد العفاسي' },
      update: {},
      create: {
        name: 'مشاري راشد العفاسي',
        biography: 'قارئ قرآن ومنشد كويتي مشهور، يتميز بصوته العذب وأدائه المؤثر',
        imageUrl: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=300&h=300&fit=crop',
      },
    }),
  ]);

  console.log('✅ تم إنشاء المنشدين');

  // إنشاء الأناشيد
  const tracks = [
    {
      title: 'بسم الله',
      artistName: 'ماهر زين',
      categoryName: 'أناشيد إسلامية',
      album: 'Thank You Allah',
      duration: 245,
      lyrics: 'بسم الله نبدأ\nوعلى الله نتوكل\nفي كل خطوة نخطوها\nوفي كل عمل نعمل',
    },
    {
      title: 'الحمد لله',
      artistName: 'سامي يوسف',
      categoryName: 'أناشيد إسلامية',
      album: "Al-Mu'allim",
      duration: 198,
      lyrics: 'الحمد لله رب العالمين\nالرحمن الرحيم\nمالك يوم الدين',
    },
    {
      title: 'يا أمي',
      artistName: 'مشاري راشد العفاسي',
      categoryName: 'أناشيد إسلامية',
      album: 'أمي',
      duration: 267,
      lyrics: 'يا أمي يا حبيبتي\nيا نور عيني وحياتي\nأنت الحنان والأمان\nفي قلبي للأبد',
    },
    {
      title: 'وطني الحبيب',
      artistName: 'ماهر زين',
      categoryName: 'أناشيد وطنية',
      album: 'حب الوطن',
      duration: 223,
      lyrics: 'وطني الحبيب\nأرض الآباء والأجداد\nفيك نشأنا وترعرعنا\nوإليك نعود',
    },
    {
      title: 'أغنية الحروف',
      artistName: 'سامي يوسف',
      categoryName: 'أناشيد للأطفال',
      album: 'تعلم وامرح',
      duration: 156,
      lyrics: 'ألف باء تاء ثاء\nجيم حاء خاء دال\nتعلموا الحروف يا أطفال\nواقرأوا كتاب الله',
    },
    {
      title: 'يا مسافر',
      artistName: 'مشاري راشد العفاسي',
      categoryName: 'أناشيد تراثية',
      album: 'التراث الأصيل',
      duration: 301,
      lyrics: 'يا مسافر قف قليلاً\nواسمع مني كلاماً جميلاً\nعن بلادي وأهلي\nوعن تراث أجدادي',
    },
  ];

  for (const trackData of tracks) {
    const artist = artists.find((a) => a.name === trackData.artistName);
    const category = categories.find((c) => c.name === trackData.categoryName);

    if (artist && category) {
      await prisma.track.create({
        data: {
          title: trackData.title,
          artistId: artist.id,
          categoryId: category.id,
          album: trackData.album,
          duration: trackData.duration,
          audioUrl: `https://www.soundjay.com/misc/sounds-of-nature/birds-chirping-01.mp3`,
          coverUrl: `https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop`,
          lyrics: trackData.lyrics,
          playCount: Math.floor(Math.random() * 1000) + 100,
        },
      });
    }
  }

  console.log('✅ تم إنشاء الأناشيد');

  // إنشاء مستخدم إداري تجريبي
  await prisma.user.upsert({
    where: { id: 'admin-user-id' },
    update: {},
    create: {
      id: 'admin-user-id',
      name: 'المدير العام',
      isAdmin: true,
      isPremium: true,
    },
  });

  console.log('✅ تم إنشاء المستخدم الإداري');
  console.log('🎉 تم ملء قاعدة البيانات بنجاح!');
}

main()
  .catch(async (e) => {
    console.error('❌ خطأ في ملء قاعدة البيانات:', e);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
