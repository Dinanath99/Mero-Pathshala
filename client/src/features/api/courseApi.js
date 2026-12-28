import { purchaseApi } from "./purchaseApi";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_BASE_URL } from "@/config/api";

const COURSE_API = `${API_BASE_URL}/course`;


async function refreshDetails(_, {dispatch, queryFulfilled}) {
  try {
    await queryFulfilled;
    dispatch(purchaseApi.util.invalidateTags(["CourseDetail"]));
  } catch {
    // The editor displays the mutation error.
  }
}

export const courseApi = createApi({
  reducerPath: "courseApi",
  tagTypes: ["Refetch_Creator_Course", "Refetch_Lecture"],
  baseQuery: fetchBaseQuery({
    baseUrl: COURSE_API,
    credentials: "include",
  }),
  endpoints: (builder) => ({
    createCourse: builder.mutation({
      query: ({ courseTitle, category }) => ({
        url: "",
        method: "POST",
        body: { courseTitle, category },
      }),
      invalidatesTags: ["Refetch_Creator_Course"],
    }),
    getSearchCourse: builder.query({
      providesTags: ["Refetch_Creator_Course"],
      query: ({ searchQuery, categories, sortByPrice }) => {
        // Build query string
        let queryString = `/search?query=${encodeURIComponent(searchQuery)}`;

        // Append category
        if (categories && categories.length > 0) {
          const categoriesString = categories.map(encodeURIComponent).join(",");
          queryString += `&categories=${categoriesString}`;
        }

        // Append sortByPrice if available
        if (sortByPrice) {
          queryString += `&sortByPrice=${encodeURIComponent(sortByPrice)}`;
        }

        return {
          url: queryString,
          method: "GET",
        };
      },
    }),
    getPublishedCourse: builder.query({
      providesTags: ["Refetch_Creator_Course"],
      query: () => ({
        url: "/published-courses",
        method: "GET",
      }),
    }),
    getCreatorCourse: builder.query({
      query: () => ({
        url: "",
        method: "GET",
      }),
      providesTags: ["Refetch_Creator_Course"],
    }),
    editCourse: builder.mutation({
      onQueryStarted: refreshDetails,
      query: ({ formData, courseId }) => ({
        url: `/${courseId}`,
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: ["Refetch_Creator_Course"],
    }),
    getCourseById: builder.query({
      providesTags: ["Refetch_Creator_Course"],
      query: (courseId) => ({
        url: `/${courseId}`,
        method: "GET",
      }),
    }),
    createLecture: builder.mutation({
      onQueryStarted: refreshDetails,
      invalidatesTags: ["Refetch_Lecture", "Refetch_Creator_Course"],
      query: ({ lectureTitle, courseId }) => ({
        url: `/${courseId}/lecture`,
        method: "POST",
        body: { lectureTitle },
      }),
    }),
    getCourseLecture: builder.query({
      query: (courseId) => ({
        url: `/${courseId}/lecture`,
        method: "GET",
      }),
      providesTags: ["Refetch_Lecture"],
    }),
    editLecture: builder.mutation({
      onQueryStarted: refreshDetails,
      invalidatesTags: ["Refetch_Lecture", "Refetch_Creator_Course"],
      query: ({ lectureTitle, videoInfo, isPreviewFree, courseId, lectureId }) => ({
        url: `/${courseId}/lecture/${lectureId}`,
        method: "POST",
        body: { lectureTitle, videoInfo, isPreviewFree },
      }),
    }),
    removeLecture: builder.mutation({
      onQueryStarted: refreshDetails,
      invalidatesTags: ["Refetch_Lecture", "Refetch_Creator_Course"],
      query: (lectureId) => ({
        url: `/lecture/${lectureId}`,
        method: "DELETE",
      }),

    }),
    getLectureById: builder.query({
      providesTags: ["Refetch_Lecture"],
      query: (lectureId) => ({
        url: `/lecture/${lectureId}`,
        method: "GET",
      }),
    }),
    publishCourse: builder.mutation({
      onQueryStarted: refreshDetails,
      invalidatesTags: ["Refetch_Lecture", "Refetch_Creator_Course"],
      query: ({ courseId, query }) => ({
        url: `/${courseId}?publish=${query}`,
        method: "PATCH",
      }),
    }),
    getRecommendedCourses: builder.query({
      providesTags: ["Refetch_Creator_Course"],
      query: () => ({
        url: "/recommend",
        method: "GET",
      }),
    }),
    getCollaborativeCourses: builder.query({
      providesTags: ["Refetch_Creator_Course"],
      query: () => ({
        url: "/collaborative",
        method: "GET",
      }),
    }),
  }),
});

export const {
  useCreateCourseMutation,
  useGetSearchCourseQuery,
  useGetPublishedCourseQuery,
  useGetCreatorCourseQuery,
  useEditCourseMutation,
  useGetCourseByIdQuery,
  useCreateLectureMutation,
  useGetCourseLectureQuery,
  useEditLectureMutation,
  useRemoveLectureMutation,
  useGetLectureByIdQuery,
  usePublishCourseMutation,
  useGetRecommendedCoursesQuery,
  useGetCollaborativeCoursesQuery,
} = courseApi;