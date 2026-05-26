import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const scoreApi = createApi({
  reducerPath: 'scoreApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://localhost:7124/api/score/',prepareHeaders: (headers, { getState }) => {
    // אנחנו מושכים את הטוקן ישירות מתוך ה-authSlice שרשום ב-Store!
    const token = getState().auth.token;

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }, }),
  
  // הגדרת "תגים" - זה עוזר ל-RTK לדעת מתי לרענן את הנתונים
  tagTypes: ['Score'], 

  endpoints: (builder) => ({
    
    // 1. שליפת כל הציונים
    getAllScores: builder.query({
      query: () => '', 
      providesTags: ['Score'], // הקריאה הזו "מספקת" נתוני מפעילים
    }),

    // 2. הוספת מפעיל חדש
    addScore: builder.mutation({
      query: (newCallScore) => ({
        url: '',
        method: 'POST',
        body: newScore,
      }),
      // אומר ל-RTK: "ברגע שהוספת, התג 'Operator' כבר לא תקף, לך תביא רשימה חדשה"
      invalidatesTags: ['Score'], 
    }),

    // 3. מחיקת מפעיל
    deleteScore: builder.mutation({
      query: (id) => ({
        url: `${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Score'], // מרענן את הרשימה אחרי מחיקה
    }),

    // 4. עדכון מפעיל
    updateScore: builder.mutation({
      query: ({ id, data }) => ({
        url: `${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Score'], // מרענן את הרשימה אחרי עדכון
    }),
// 5. גרף ציון חודשי
MonthlyScoreGraf: builder.query({
  // יוצאים מ-score ונכנסים ל-operator
  query: (id) => `../operator/GetAllMonthScore/${id}`, 
  providesTags: ['Score'],
}),

   MonthlyImprovement: builder.query({
  // יוצאים מ-score ונכנסים ל-operator
  query: (id) => `../operator/GetMonthlyImprovement/${id}`, 
  providesTags: ['Score'],
}), 

 DaylyScore: builder.query({
  // יוצאים מ-score ונכנסים ל-operator
  query: (id) => `../operator/GetAverageDayScore/${id}`, 
  providesTags: ['Score'],
}),
 weeklyScore: builder.query({
  // יוצאים מ-score ונכנסים ל-operator
  query: (id) => `../operator/GetWeeklyImprovement/${id}`, 
  providesTags: ['Score'],
}), 
Daylyimprovetips: builder.query({
  // יוצאים מ-score ונכנסים ל-operator
  query: (id) => `../operator/GetDalyImprovementTips/${id}`, 
  providesTags: ['Score'],
}), 
    // // 5.שליפת ציון לפי שיחה
    // getOperatorCalls: builder.query({
    //   query: (id) => `${id}`,
    //   method: 'GET',
    // }),
AllWeekCalls: builder.query({
  // יוצאים מ-score ונכנסים ל-operator
  query: (id) => `../operator/GetAllWeekScore/${id}`, 
  providesTags: ['Score'],
}), 
AllDayCalls: builder.query({
  // יוצאים מ-score ונכנסים ל-operator
  query: (id) => `../operator/GetAlldayScore/${id}`, 
  providesTags: ['Score'],
}), 
  }),
});

export const { 
  useGetAllScoresQuery, 
  useAddScoreMutation, 
  useDeleteScoreMutation, 
  useUpdateScoreMutation, 
  useMonthlyScoreGrafQuery,
  useMonthlyImprovementQuery,
  useDaylyScoreQuery,
  useDaylyimprovetipsQuery,
  useWeeklyScoreQuery,
  useAllDayCallsQuery,
  useAllWeekCallsQuery
//   useGetOperatorCallsQuery 
} = scoreApi;