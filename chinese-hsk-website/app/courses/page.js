import CoursesView from "@/components/courses/courses-view";
import { getBooksWithLessons } from "@/lib/admin/course-books";

export const revalidate = 300;

export const metadata = {
  title: "Textbooks | Mandarin Flow HSK",
  description: "Study Chinese lesson by lesson with the HSK or Boya textbooks.",
};

export default async function CoursesPage() {
  return <CoursesView books={await getBooksWithLessons()} />;
}
