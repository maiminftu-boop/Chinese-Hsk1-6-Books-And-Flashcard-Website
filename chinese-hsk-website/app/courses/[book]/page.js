import { notFound } from "next/navigation";
import BookView from "@/components/courses/book-view";
import { getCourseBook } from "@/lib/admin/course-books";
import { BOOKS } from "@/lib/data/courses";

export const revalidate = 300;

export function generateStaticParams() {
  return BOOKS.filter((book) => book.source).map(({ id }) => ({ book: id }));
}

export default async function BookPage({ params }) {
  const { book: bookId } = await params;
  const book = await getCourseBook(bookId);
  if (!book) notFound();
  return <BookView book={book} />;
}
