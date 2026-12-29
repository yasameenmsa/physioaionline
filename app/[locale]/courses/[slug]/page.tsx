import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { buildMetadata, normalizeLocale } from '@/lib/seo';
import Course from '@/models/Course';
import Progress from '@/models/Progress';
import { CourseViewClient } from './CourseViewClient';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  const isAr = normalizeLocale(locale) === 'ar';
  try {
    await connectDB();
    const course = await Course.findOne({ slug, published: true }).select('title description image updatedAt').lean();
    if (course) {
      const c = course as any;
      const description = String(c.description || '').replace(/\s+/g, ' ').slice(0, 160);
      return buildMetadata({
        locale,
        path: `/courses/${slug}`,
        title: `${c.title} | PhysioAI`,
        description:
          description ||
          (isAr ? 'كورس علاج طبيعي مجاني مع محاضرات مسجّلة.' : 'A free physiotherapy course with recorded lectures.'),
        image: c.image || undefined,
        modifiedTime: c.updatedAt ? new Date(c.updatedAt).toISOString() : undefined,
      });
    }
  } catch (error) {
    console.error('course metadata failed', error);
  }
  return buildMetadata({
    locale,
    path: `/courses/${slug}`,
    title: isAr ? 'كورس علاج طبيعي | PhysioAI' : 'Physiotherapy Course | PhysioAI',
    description: isAr ? 'كورس علاج طبيعي مجاني مع محاضرات مسجّلة.' : 'A free physiotherapy course with recorded lectures.',
  });
}

export default async function CourseViewPage({ params }: PageProps) {
  const { slug } = await params;
  const session = await auth();
  await connectDB();

  const course = await Course.findOne({ slug })
    .populate('instructor', 'name image')
    .lean();

  if (!course) notFound();

  const c = course as any;

  if (!c.published) {
    const isInstructor =
      session?.user?.id === c.instructor?._id?.toString();
    const isAdmin = session?.user?.role === 'admin';
    if (!isInstructor && !isAdmin) notFound();
  }

  let hasAccess = true;

  let progressData = null;
  if (session?.user) {
    const progress = await Progress.findOne({
      userId: session.user.id,
      courseId: c._id,
    }).lean();
    if (progress) {
      const p = progress as any;
      const allLessons: string[] = [];
      for (const sec of c.sections || []) {
        for (const les of sec.lessons || []) {
          allLessons.push(les.videoId);
        }
      }
      const completed = p.completedLessons?.length || 0;
      const total = allLessons.length;
      const percentage =
        total > 0 ? Math.round((completed / total) * 100) : 0;
      progressData = {
        completedLessons: p.completedLessons || [],
        percentage,
        isComplete: percentage >= 100,
        lastVideoId: p.lastVideoId || '',
      };
    } else {
      progressData = {
        completedLessons: [],
        percentage: 0,
        isComplete: false,
        lastVideoId: '',
      };
    }
  }

  const serialized = {
    _id: c._id.toString(),
    slug: c.slug,
    title: c.title,
    description: c.description,
    image: c.image,
    price: c.price,
    category: c.category,
    level: c.level,
    tags: c.tags,
    whatYouLearn: c.whatYouLearn,
    requirements: c.requirements,
    published: c.published,
    instructor: c.instructor
      ? {
          _id: c.instructor._id.toString(),
          name: c.instructor.name,
        }
      : null,
    sections: (c.sections || []).map((sec: any) => ({
      _id: sec._id?.toString() || '',
      title: sec.title,
      order: sec.order,
      lessons: (sec.lessons || []).map((les: any) => ({
        _id: les._id?.toString() || '',
        title: les.title,
        videoId: les.videoId,
        videoUrl: les.videoUrl,
        duration: les.duration,
        order: les.order,
        isFree: les.isFree,
      })),
    })),
    createdAt: c.createdAt?.toISOString(),
    updatedAt: c.updatedAt?.toISOString(),
  };

  return (
    <CourseViewClient
      course={serialized}
      hasAccess={hasAccess}
      initialProgress={progressData}
      isAuthenticated={!!session?.user}
      isAdmin={session?.user?.role === 'admin'}
      currentUserId={session?.user?.id}
    />
  );
}
