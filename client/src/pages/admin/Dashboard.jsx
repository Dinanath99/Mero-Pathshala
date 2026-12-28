import { Link } from "react-router-dom";
import { useGetPurchasedCoursesQuery } from "@/features/api/purchaseApi";
import { useGetCreatorCourseQuery } from "@/features/api/courseApi";

export default function Dashboard() {
  const catalog = useGetCreatorCourseQuery(undefined, { refetchOnMountOrArgChange: true });
  const sales = useGetPurchasedCoursesQuery(undefined, { refetchOnMountOrArgChange: true });
  const courses = catalog.data?.courses ?? [];
  const orders = sales.data?.purchasedCourse ?? [];
  const revenue = orders.reduce((sum, sale) => sum + Number(sale.amount || 0), 0);
  const metrics = [
    ["Published courses", courses.filter(item => item.isPublished).length, catalog],
    ["Enrollments", courses.reduce((sum,item) => sum + (item.enrolledStudents?.length || 0), 0), catalog],
    ["Sandbox sales", orders.length, sales],
    ["Sandbox revenue", "NPR " + revenue.toLocaleString(), sales],
  ];
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Overview</h1>
        <Link className="rounded-xl bg-orange-700 text-white font-semibold px-4 py-2" to="/admin/course/create">New course</Link>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {metrics.map(([label, value, source]) => (
          <div key={label} className="border rounded-2xl p-4 bg-card">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-3 text-xl font-bold">{source.isLoading ? "…" : source.isError ? "Unavailable" : value}</p>
          </div>
        ))}
      </div>
      {sales.isError && <button className="underline" onClick={sales.refetch}>Retry loading sales</button>}
      <div className="bg-card border rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-bold text-lg">Recently updated</h2>
          <Link className="text-sm underline" to="/admin/course">All courses</Link>
        </div>
        {catalog.isError ? <button onClick={catalog.refetch}>Retry loading courses</button> :
          catalog.isLoading ? "Loading courses…" : !courses.length ? "Create your first course to get started." :
          courses.slice(0,5).map(item => (
            <Link key={item._id} to={`/admin/course/${item._id}`} className="border-t py-4 flex items-center gap-3 hover:text-orange-600">
              {item.courseThumbnail && <img alt="" src={item.courseThumbnail} className="hidden sm:block rounded-lg object-cover w-24 aspect-video" />}
              <div className="min-w-0 flex-1"><p className="font-semibold truncate">{item.courseTitle}</p>
                <p className="text-xs text-muted-foreground">{item.isPublished ? "Published" : "Draft"} · {item.category}</p>
              </div>
              <span className="font-semibold text-sm">Edit →</span>
            </Link>
          ))}
      </div>
    </section>
  );
}
