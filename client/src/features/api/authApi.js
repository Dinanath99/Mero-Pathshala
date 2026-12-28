import { courseApi } from "./courseApi";
import { courseProgressApi } from "./courseProgressApi";
import { purchaseApi } from "./purchaseApi";
import { enrollmentApi } from "./enrollmentApi";

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { userLoggedIn, userLoggedOut } from "../authSlice";
import { API_BASE_URL } from "@/config/api";

function clearAccountData(dispatch) {
    for (const api of [courseApi, courseProgressApi, purchaseApi, enrollmentApi]) {
        dispatch(api.util.resetApiState());
    }
}

const USER_API = `${API_BASE_URL}/user`;


export const authApi = createApi({
    reducerPath:"authApi",
    baseQuery:fetchBaseQuery({
        baseUrl:USER_API,
        credentials:'include'
    }),
    tagTypes: ['Profile'],
    endpoints: (builder) => ({
        registerUser: builder.mutation({
            query: (inputData) => ({
                url:"register",
                method:"POST",
                body:inputData
            })
        }),
        loginUser: builder.mutation({
            invalidatesTags: ['Profile'],
            query: (inputData) => ({
                url:"login",
                method:"POST",
                body:inputData
            }),
            async onQueryStarted(_, {queryFulfilled, dispatch}) {
                try {
                    const result = await queryFulfilled;
                    clearAccountData(dispatch);
                    dispatch(userLoggedIn({user:result.data.user}));
                } catch (error) {
                    console.log(error);
                }
            }
        }),
        logoutUser: builder.mutation({
            query: () => ({
                url:"logout",
                method:"GET"
            }),
            async onQueryStarted(_, {queryFulfilled, dispatch}) {
                try { 
                    await queryFulfilled;
                    dispatch(userLoggedOut());
                    clearAccountData(dispatch);
                    dispatch(authApi.util.resetApiState());
                } catch (error) {
                    console.log(error);
                }
            }
        }),
        loadUser: builder.query({
            providesTags: ['Profile'],
            query: () => ({
                url:"profile",
                method:"GET"
            }),
            async onQueryStarted(_, {queryFulfilled, dispatch}) {
                try {
                    const result = await queryFulfilled;
                    dispatch(userLoggedIn({user:result.data.user}));
                } catch (error) {
                    if (error.error?.status === 401) dispatch(userLoggedOut());
                }
            }
        }),
        updateUser: builder.mutation({
            invalidatesTags: result => result ? ["Profile"] : [],
            query: (formData) => ({
                url:"profile/update",
                method:"PUT",
                body:formData,
                credentials:"include"
            })
        })
    })
});
export const {
    useRegisterUserMutation,
    useLoginUserMutation,
    useLogoutUserMutation,
    useLoadUserQuery,
    useUpdateUserMutation
} = authApi;
