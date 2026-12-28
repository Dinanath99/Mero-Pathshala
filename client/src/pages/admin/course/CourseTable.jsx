import { useGetCreatorCourseQuery } from "@/features/api/courseApi";
import { Link } from "react-router-dom";

export default function CourseTable() {
  const { data, isLoading, isError, refetch } = useGetCreatorCourseQuery(undefined, { refetchOnMountOrArgChange: true });
  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Courses</h1>
        <Link className="rounded-xl bg-orange-700 text-white font-semibold px-4 py-2" to="create">New course</Link>
      </div>
      {isLoading ? "Loading courses…" : isError ? <button className="underline" onClick={refetch}>Retry loading courses</button> :
        !data?.courses?.length ? <p>No courses yet. Create a draft to get started.</p> :
        data.courses.map(course => (
          <article key={course._id} className="flex flex-wrap gap-4 p-4 bg-card rounded-2xl border items-center">
            {course.courseThumbnail && <img src={course.courseThumbnail} alt="" className="w-28 rounded-lg aspect-video object-cover" />}
            <div className="flex-1 min-w-[150px]">
              <h2 className="font-semibold break-words">{course.courseTitle}</h2>
              <p className="text-sm text-muted-foreground mt-1">{course.isPublished ? "Published" : "Draft"} · {course.coursePrice == null ? "Price pending" : course.coursePrice ? `NPR ${course.coursePrice}` : "Free"}</p>
            </div>
            <div className="flex items-center gap-4 text-sm font-semibold">
              <Link to={`${course._id}/lecture`} className="hover:underline">Lectures ({course.lectures?.length ?? 0})</Link>
              <Link to={course._id} className="border rounded-lg py-2 px-4 hover:bg-muted">Edit course</Link>
            </div>
          </article>
        ))}
    </section>
  );
}
