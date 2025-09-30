import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface VideoState {
  currentVideoId: string | null;
  currentTime: number;
  maxProgressPercent: number;
  completedVideos: { userId: string; videoId: string[] }[] | [];
}

const initialState: VideoState = {
  currentTime: 0,
  currentVideoId:null,
  maxProgressPercent: 0,
  completedVideos: [],
};

export const videoSlice = createSlice({
  name: "video",
  initialState,
  reducers: {
    setCurrentTime: (state, { payload }) => {
      state.currentTime = payload;
    },
    setMaxProgressPercent: (state, action: PayloadAction<number>) => {
      state.maxProgressPercent = action.payload;
    },

    markVideoCompleted(
      state,
      action: PayloadAction<{ userId: string; videoId: string }>
    ) {
      const { userId, videoId } = action.payload;
      const user = state.completedVideos.find((u) => u.userId === userId);
      console.log(videoId,user,userId,'ball');
      
      if (user) {
        if (!user.videoId.includes(videoId)) {
          user.videoId.push(videoId);
        }
      } else {
        state.completedVideos.push({ userId, videoId: [videoId] });
      }
    },

    resetProgressIfNewVideo: (state, action: PayloadAction<string>) => {
     
      if (state.currentVideoId !== action.payload) {
        state.currentVideoId = action.payload;
        console.log('set done ');
        
        state.currentTime = 0;
        state.maxProgressPercent = 0;
      }
    },
  },
});

// Action creators are generated for each case reducer function
export const { setMaxProgressPercent, setCurrentTime, markVideoCompleted,resetProgressIfNewVideo} =
  videoSlice.actions;

export default videoSlice.reducer;
