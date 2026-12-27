import { notFound } from "next/navigation";
import CourseDeckView from "@/components/courses/course-deck-view";
import { getBooksWithLessons, getBoyaDeck } from "@/lib/admin/course-books";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getBooksWithLessons())
    .filter((book) => book.track === "boya")
    .flatMap((book) =>
      book.lessons.map((lesson) => ({
        book: book.id,
        lesson: String(lesson.number),
      })),
    );
}

export default async function CourseFlashcardsPage({ params }) {
  const { book, lesson } = await params;
  const deck = await getBoyaDeck(book, lesson);
  if (!deck) notFound();
  return (
    <CourseDeckView
      book={deck.book}
      summary={deck.summary}
      cards={deck.cards}
      next={deck.next}
    />
  );
}
