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
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { useEditLectureMutation, useGetLectureByIdQuery, useRemoveLectureMutation } from "@/features/api/courseApi";
import axios from "axios";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { API_BASE_URL } from "@/config/api";

const MEDIA_API = `${API_BASE_URL}/media`;


const LectureTab = () => {
  const [lectureTitle, setLectureTitle] = useState("");
  const [uploadVideInfo, setUploadVideoInfo] = useState(null);
  const [isFree, setIsFree] = useState(false);
  const [mediaProgress, setMediaProgress] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const navigate = useNavigate();
  const params = useParams();
  const { courseId, lectureId } = params;

  const {currentData:lectureData, isError:loadError} = useGetLectureByIdQuery(lectureId);
  const lecture = lectureData?.lecture;

  useEffect(()=>{
    if(lecture){
      setLectureTitle(lecture.lectureTitle);
      setIsFree(Boolean(lecture.isPreviewFree));
      setUploadVideoInfo(lecture.videoUrl ? { videoUrl: lecture.videoUrl, publicId: lecture.publicId } : null);
    }
  },[lecture])

  const [edtiLecture, { data, isLoading, error, isSuccess }] =
    useEditLectureMutation();
    const [removeLecture,{data:removeData, isLoading:removeLoading, isSuccess:removeSuccess}] = useRemoveLectureMutation();

  const fileChangeHandler = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      setMediaProgress(true);
      try {
        const { data: upload } = await axios.post(
          `${MEDIA_API}/video-signature`, {}, { withCredentials: true }
        );
        for (const [key, value] of Object.entries(upload.fields)) {
          formData.append(key, value);
        }
        const { data: video } = await axios.post(
          `https://api.cloudinary.com/v1_1/${encodeURIComponent(upload.cloud)}/video/upload`,
          formData,
          {
            onUploadProgress: ({ loaded, total }) => {
              if (total) setUploadProgress(Math.round((loaded * 100) / total));
            },
          }
        );
        setUploadVideoInfo({ videoUrl: video.secure_url, publicId: video.public_id });

        toast.success("Video uploaded successfully.");
      } catch (error) {
        console.log(error);
        toast.error("video upload failed");
      } finally {
        setMediaProgress(false);
      }
    }
  };

  const editLectureHandler = async () => {


    await edtiLecture({
      lectureTitle,
      videoInfo:uploadVideInfo,
      isPreviewFree:isFree,
      courseId,
      lectureId,
    });
  };

  const removeLectureHandler = async () => {
    if (!window.confirm("Remove this lecture and its video?")) return;
    const result = await removeLecture(lectureId);
    if (result.error) toast.error(result.error.data?.message || "Failed to remove lecture.");
  }

  useEffect(() => {
    if (isSuccess) {
      toast.success(data.message);
    }
    if (error) {
      toast.error(error.data?.message || "Failed to save lecture.");
    }
  }, [isSuccess, error, data]);

  useEffect(()=>{
    if(removeSuccess){
      toast.success(removeData.message);
      navigate("/admin/course/" + courseId + "/lecture", { replace: true });
    }
  },[removeSuccess, removeData, navigate, courseId])

  if (loadError) return <p>Unable to load lecture.</p>;
  if (!lecture) return <p>Loading lecture…</p>;
  return (
    <Card>
      <CardHeader className="flex justify-between">
        <div>
          <CardTitle>Edit Lecture</CardTitle>
          <CardDescription>
            Make changes and click save when done.
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button disabled={removeLoading || mediaProgress || isLoading} variant="destructive" onClick={removeLectureHandler}>
            {
              removeLoading ? <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
              Please wait
              </> : "Remove Lecture"
            }
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div>
          <Label>Title</Label>
          <Input
            value={lectureTitle}
            onChange={(e) => setLectureTitle(e.target.value)}
            type="text"
            placeholder="Ex. Introduction to Javascript"
          />
        </div>
        <div className="my-5">
          <Label>
            Video <span className="text-red-500">*</span>
          </Label>
          <Input
            type="file"
            accept="video/*"
            onChange={fileChangeHandler}
            placeholder="Ex. Introduction to Javascript"
            disabled={mediaProgress} className="w-full"
          />
        </div>
        <div className="flex items-center space-x-2 my-5">
          <Switch checked={isFree} onCheckedChange={setIsFree} id="airplane-mode" />
          <Label htmlFor="airplane-mode">Allow public preview</Label>
        </div>

        {uploadVideInfo?.videoUrl && <video controls playsInline preload="metadata" className="w-full max-w-lg rounded-xl bg-black" src={uploadVideInfo.videoUrl} />}
        {mediaProgress && (
          <div className="my-4">
            <Progress value={uploadProgress} />
            <p>{uploadProgress}% uploaded</p>
          </div>
        )}

        <div className="mt-4">
          <Button disabled={isLoading || mediaProgress || removeLoading || !lectureTitle.trim()} onClick={editLectureHandler}>
              {
                isLoading ? <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                Please wait
                </> : "Update Lecture"
              }
            
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default LectureTab;
