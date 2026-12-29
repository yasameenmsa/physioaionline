import { connectDB } from '@/lib/db';
import Question from '@/models/Question';
import Course from '@/models/Course';
import Category from '@/models/Category';

export interface SampleQuestionData {
  _id: string;
  questionText: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  imageUrl?: string;
  category: { name: string };
}

/**
 * Returns random active questions shaped for the public sample-question widget.
 * Never throws so marketing pages can still render if the DB is unavailable.
 */
export async function getSampleQuestions(limit = 5): Promise<SampleQuestionData[]> {
  try {
    await connectDB();
    const raw = await Question.aggregate([
      {
        $match: {
          active: true,
          questionText: { $type: 'string', $ne: '' },
          options: { $type: 'array', $size: 4 },
        },
      },
      { $sample: { size: limit } },
    ]);
    if (!raw.length) return [];

    await Question.populate(raw, { path: 'category', select: 'name' });

    return raw.map((q: any) => ({
      _id: String(q._id),
      questionText: String(q.questionText),
      options: (q.options as unknown[]).map(String),
      correctAnswer: typeof q.correctAnswer === 'number' ? q.correctAnswer : 0,
      explanation: String(q.explanation || ''),
      imageUrl: q.imageUrl ? String(q.imageUrl) : undefined,
      category: { name: q.category?.name || 'General' },
    }));
  } catch (error) {
    console.error('getSampleQuestions failed:', error);
    return [];
  }
}

export interface LandingStats {
  questions: number;
  courses: number;
  categories: number;
}

export async function getLandingStats(): Promise<LandingStats> {
  try {
    await connectDB();
    const [questions, courses, categories] = await Promise.all([
      Question.countDocuments({ active: true }),
      Course.countDocuments({ published: true }),
      Category.countDocuments({ active: true }),
    ]);
    return {
      questions: questions || 77,
      courses: courses || 8,
      categories: categories || 10,
    };
  } catch (error) {
    console.error('getLandingStats failed:', error);
    return { questions: 77, courses: 8, categories: 10 };
  }
}
