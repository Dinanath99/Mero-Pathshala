import RichTextEditor from "@/components/RichTextEditor";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useEditCourseMutation,
  useGetCourseByIdQuery,
  usePublishCourseMutation,
} from "@/features/api/courseApi";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const CourseTab = () => {
  
  const { courseId } = useParams();
  const { currentData, isLoading, isError, refetch } = useGetCourseByIdQuery(courseId, {
    refetchOnMountOrArgChange: true,
  });
  if (isError) return <Button onClick={refetch}>Retry loading course</Button>;
  if (isLoading || !currentData?.course) return <p>Loading course…</p>;
  return <CourseForm key={courseId} course={currentData.course} />;
};

function CourseForm({ course }) {
  const courseId = course._id;
  const navigate = useNavigate();
  const [input, setInput] = useState(() => ({
    courseTitle: course.courseTitle ?? "",
    subTitle: course.subTitle ?? "",
    description: course.description ?? "",
    category: course.category ?? "",
    courseLevel: course.courseLevel || "Beginner",
    coursePrice: course.coursePrice ?? 0,
    courseThumbnail: null,
  }));
  const [previewThumbnail, setPreviewThumbnail] = useState(course.courseThumbnail);
  const [editCourse, { isLoading }] = useEditCourseMutation();
  const [publishCourse, { isLoading: publishing }] = usePublishCourseMutation();
  const busy = isLoading || publishing;
  const changeEventHandler = (e) => {
    const { name, value } = e.target;
    setInput({ ...input, [name]: value });
  };

  const selectCategory = (value) => {
    setInput({ ...input, category: value });
  };
  const selectCourseLevel = (value) => {
    setInput({ ...input, courseLevel: value });
  };
  // get file
  const selectThumbnail = (e) => {
    const file = e.target.files?.[0];
    if (file && file.size > 4000000) {
      e.target.value = "";
      return toast.error("Choose a thumbnail under 4 MB.");
    }
    if (file) {
      setInput({ ...input, courseThumbnail: file });
      const fileReader = new FileReader();
      fileReader.onloadend = () => setPreviewThumbnail(fileReader.result);
      fileReader.readAsDataURL(file);
    }
  };

  const updateCourseHandler = async () => {
    if (!input.courseTitle.trim() || !input.category) {
      toast.error("Enter a title and select a category.");
      return false;
    }
    if (input.coursePrice === "" || Number(input.coursePrice) < 0) {
      toast.error("Enter a price or 0 for a free course.");
      return false;
    }
    const formData = new FormData();
    Object.entries(input).forEach(([key, value]) => {
      if (value != null) formData.append(key, value);
    });
    try {
      const result = await editCourse({ formData, courseId }).unwrap();
      setInput(prev => ({ ...prev, courseThumbnail: null }));
      setPreviewThumbnail(result.course.courseThumbnail);
      return true;
    } catch (error) {
      toast.error(error.data?.message || "Course save failed. Please retry.");
      return false;
    }
  };

  const publishStatusHandler = async () => {
    if (!course.isPublished && !(await updateCourseHandler())) return;
    try {
      const result = await publishCourse({ courseId, query: !course.isPublished }).unwrap();
      toast.success(result.message);
    } catch (error) {
      toast.error(error.data?.message || "Could not change publication status.");
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-wrap sm:flex-row gap-3 justify-between">
        <div>
          <CardTitle>Course details</CardTitle>
          <CardDescription>{course.isPublished ? "Published" : course.lectures?.length ? "Draft" : "Draft · Add a lecture to enable publishing."}</CardDescription>
        </div>
        <Button disabled={busy || (!course.isPublished && !course.lectures?.length)} variant="outline" onClick={publishStatusHandler}>
          {course.isPublished ? "Unpublish" : "Save and publish"}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 mt-5">
          <div>
            <Label>Title</Label>
            <Input
              type="text"
              name="courseTitle"
              value={input.courseTitle}
              onChange={changeEventHandler}
              placeholder="Ex. Fullstack developer"
            />
          </div>
          <div>
            <Label>Subtitle</Label>
            <Input
              type="text"
              name="subTitle"
              value={input.subTitle}
              onChange={changeEventHandler}
              placeholder="Ex. Become a Fullstack developer from zero to hero in 2 months"
            />
          </div>
          <div>
            <Label>Description</Label>
            <RichTextEditor input={input} setInput={setInput} />
          </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            <div>
              <Label>Category</Label>
              <Select
                value={input.category}
                onValueChange={selectCategory}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Category</SelectLabel>
                    <SelectItem value="Backend Development">Backend Development</SelectItem>
                    <SelectItem value="Next JS">Next JS</SelectItem>
                    <SelectItem value="Data Science">Data Science</SelectItem>
                    <SelectItem value="Frontend Development">
                      Frontend Development
                    </SelectItem>
                    <SelectItem value="Fullstack Development">
                      Fullstack Development
                    </SelectItem>
                    <SelectItem value="MERN Stack Development">
                      MERN Stack Development
                    </SelectItem>
                    <SelectItem value="Javascript">Javascript</SelectItem>
                    <SelectItem value="Python">Python</SelectItem>
                    <SelectItem value="Docker">Docker</SelectItem>
                    <SelectItem value="MongoDB">MongoDB</SelectItem>
                    <SelectItem value="HTML">HTML</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Course Level</Label>
              <Select
                value={input.courseLevel}
                onValueChange={selectCourseLevel}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a course level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Course Level</SelectLabel>
                    <SelectItem value="Beginner">Beginner</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Advance">Advance</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Price in (NPR)</Label>
              <Input
                type="number"
                name="coursePrice"
                value={input.coursePrice}
                onChange={changeEventHandler}
                placeholder="199"
                className="w-full"
              />
            </div>
          </div>
          <div>
            <Label>Course Thumbnail</Label>
            <Input
              type="file"
              onChange={selectThumbnail}
              accept="image/*"
              className="w-full"
            />
            {previewThumbnail && (
              <img
                src={previewThumbnail}
                className="w-64 rounded-lg my-2"
                alt="Course Thumbnail"
              />
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => navigate("/admin/course")} variant="outline">
              Cancel
            </Button>
            <Button disabled={busy} onClick={async () => {
              if (await updateCourseHandler()) {
                toast.success("Course saved.");
                navigate("/admin/course");
              }
            }}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Please wait
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CourseTab;
