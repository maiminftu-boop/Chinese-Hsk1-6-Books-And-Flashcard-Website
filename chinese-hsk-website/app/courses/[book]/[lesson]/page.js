import { notFound } from "next/navigation";
import CourseLessonView from "@/components/courses/course-lesson-view";
import { getBooksWithLessons, getCourseLesson } from "@/lib/admin/course-books";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getBooksWithLessons()).flatMap((book) =>
    book.lessons.map((lesson) => ({
      book: book.id,
      lesson: String(lesson.number),
    })),
  );
}

export default async function CourseLessonPage({ params }) {
  const { book, lesson } = await params;
  const data = await getCourseLesson(book, lesson);
  if (!data) notFound();
  return <CourseLessonView key={data.conversation.id} {...data} />;
}
