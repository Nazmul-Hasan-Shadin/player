"use client";

import { useEffect, useRef, useState } from "react";
import {
  Play,
  CirclePause,
  Volume1,
  VolumeOff,
  RotateCcw,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/Redux/hooks";
import {
  markVideoCompleted,
  resetProgressIfNewVideo,
  setCurrentTime,
  setMaxProgressPercent,
} from "@/Redux/feature/videoSlice";
import { Course } from "./page";

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export function YouTubePlayer({
  videoId,
  onVideoEnd,
}: {
  videoId: string;
  onVideoEnd: any;
}) {
  const playerRef = useRef<any>(null);
  const iframeRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const [duration, setDuration] = useState(0); //db
  const [volume, setVolume] = useState(100);
  // const [maxProgressPercent, setMaxProgressPercent] = useState(0); //db
  const [isEnded, setIsEnded] = useState(false);

  const dispatch = useAppDispatch();

  const currentTime = useAppSelector((state) => state.videoSlice.currentTime);
  const maxProgressPercent = useAppSelector(
    (state) => state.videoSlice.maxProgressPercent
  );

  const completedVideo = useAppSelector(
    (state) => state.videoSlice.completedVideos
  );

  useEffect(() => setMounted(true), []);

  // Load YouTube API
  useEffect(() => {
    if (!mounted) return;

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(tag);

      window.onYouTubeIframeAPIReady = () => {
        initPlayer();
      };
    }
  }, [mounted]);

  const initPlayer = () => {
    playerRef.current = new window.YT.Player(iframeRef.current!, {
      videoId,
      playerVars: {
        autoplay: 0,
        controls: 0,
        modestbranding: 1,
        rel: 0,
        fs: 0,
        iv_load_policy: 3,
        disablekb: 1,
      },
      events: {
        onReady: (event: any) => {
          setIsReady(true);
          setDuration(event.target.getDuration());
        },
        onStateChange: (event: any) => {
          if (event.data === window.YT.PlayerState.PLAYING) {
            setIsPlaying(true);
            setIsEnded(false);
          } else if (event.data === window.YT.PlayerState.PAUSED) {
            setIsPlaying(false);
          } else if (event.data === window.YT.PlayerState.ENDED) {
            console.log(event, "event");
            const percentage =
              (playerRef.current.getCurrentTime() / duration) * 100;
            // if (percentage >= 99 && !isEnded) {
            //   dispatch(
            //     markVideoCompleted({ userId: "user1", videoId: videoId })
            //   );
            //   setIsEnded(true);
            //   onVideoEnd();
            // }

            setIsPlaying(false);
            setIsEnded(true);
          }
        },
      },
    });
  };

  // Handle videoId changes
  useEffect(() => {
    if (isReady && playerRef.current) {
      playerRef.current.loadVideoById(videoId);
      setCurrentTime(0);
      dispatch(resetProgressIfNewVideo(videoId));
      setIsEnded(false);
    }
  }, [videoId, isReady]);

  // Update time
  useEffect(() => {
    if (!mounted || !isReady) return;

    const interval = setInterval(() => {
      if (playerRef.current) {
        const time = playerRef.current.getCurrentTime() || 0;
        const dur = playerRef.current.getDuration() || duration;

        dispatch(setCurrentTime(time));

        if (dur > 0) {
          const percent = (time / dur) * 100;
          console.log(percent, "video percent");

          if (percent > maxProgressPercent) {
            dispatch(setMaxProgressPercent(percent));
          }

          if (percent >= 98 && !isEnded) {
            dispatch(markVideoCompleted({ userId: "user1", videoId: videoId }));
            setIsEnded(true);
            onVideoEnd();
          }
        }
      }
    }, 500);

    return () => clearInterval(interval);
  }, [mounted, isReady, duration, maxProgressPercent]);

  // Controls
  const togglePlay = () => {
    if (!playerRef.current) return;
    isPlaying ? playerRef.current.pauseVideo() : playerRef.current.playVideo();
  };

  const toggleMute = () => {
    if (!playerRef.current) return;
    if (isMuted) {
      playerRef.current.unMute();
      setIsMuted(false);
    } else {
      playerRef.current.mute();
      setIsMuted(true);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = Number(e.target.value);
    setVolume(newVolume);
    playerRef.current.setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = Number(e.target.value);

    // এই ভিডিওটা completed কিনা চেক করো
    const isVideoCompleted = completedVideo
      .find((u) => u.userId === "user1")
      ?.videoId.includes(videoId);

    if (isVideoCompleted) {
      playerRef.current.seekTo(newTime, true);
      dispatch(setCurrentTime(newTime));
    } else {
      const allowedTime = (maxProgressPercent / 100) * duration;
      if (newTime > allowedTime) {
        playerRef.current.seekTo(allowedTime, true);
        dispatch(setCurrentTime(allowedTime));
      } else {
        playerRef.current.seekTo(newTime, true);
        dispatch(setCurrentTime(newTime));
      }
    }
  };

  const handleReplay = () => {
    if (!playerRef.current) return;
    playerRef.current.seekTo(0);
    playerRef.current.playVideo();
    setIsEnded(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60)
      .toString()
      .padStart(2, "0");
    return `${m}:${s}`;
  };

  if (!mounted) return <div className="w-full h-full bg-black rounded-xl" />;

  return (
    <div className="w-full h-full bg-black rounded-xl overflow-hidden shadow-lg relative group">
      video
      <div ref={iframeRef} className="w-full h-full aspect-video" />
      <div>
        {!isEnded ? (
          <div className="fixed bottom-0 left-0 w-full bg-transparent group-hover:bg-white text-white group-hover:text-purple-600 p-4 flex gap-2 items-center overflow-hidden rounded-b-xl transition-all ease-in-out duration-100">
            <button onClick={togglePlay} className="p-2 rounded-full">
              {isPlaying ? <CirclePause className="text-6xl" /> : <Play />}
            </button>

            <div className="flex items-center gap-2 flex-1">
              <span className="text-xs">{formatTime(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration || 0}
                value={currentTime || 0}
                onChange={handleSeek}
                className="flex-1 h-[3px] bg-purple-600"
              />
              <span className="text-xs">{formatTime(duration)}</span>
              <div className="text-xs text-gray-400 text-right">
                {Math.floor(maxProgressPercent)}% played
              </div>
            </div>

            <button onClick={toggleMute} className="p-2">
              {isMuted ? <VolumeOff /> : <Volume1 />}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={volume || 0}
              onChange={handleVolumeChange}
              className="w-24 h-[3px] bg-purple-600"
            />
          </div>
        ) : (
          <div className="flex items-center justify-center gap-4 bg-purple-500 p-4 absolute top-0 left-0 h-full w-full">
            <button className="px-4 py-2 rounded-lg flex items-center gap-2 text-white">
              <SkipBack className="hover:scale-105 transition-all ease-in-out duration-200" />
            </button>
            <button
              onClick={handleReplay}
              className="px-4 py-2 rounded-lg flex items-center gap-2 text-white"
            >
              <RotateCcw className="hover:scale-105 transition-all ease-in-out duration-200" />
            </button>
            <button className="px-4 py-2 rounded-lg flex items-center gap-2 text-white">
              <SkipForward className="hover:scale-105 transition-all ease-in-out duration-200" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface Module {
  id: number;
  title: string;
  description: string;
  video_id: string;
}

interface ModuleData {
  module: Module[];
}

//=====module

export default function VideoData({ module }: { module: Course }) {
  const completedVideos = useAppSelector(
    (state) => state.videoSlice.completedVideos
  );
  if (!module || module.modules.length === 0) return null;

  const firstModule = module.modules[0];
  const firstModuleVideo = module.modules[0].videos[0];

  const [videoId, setVideoId] = useState(firstModuleVideo.video_id);

  const currentVideo =
    module.modules[0].videos.find((vid) => vid.video_id === videoId) ||
    firstModuleVideo;

  const playNextVideo = () => {
    let found = false;
    for (let m of module.modules) {
      for (let v of m.videos) {
        if (found) {
          setVideoId(v.video_id);
          return;
        }
        if (v.video_id === videoId) {
          found = true;
        }
      }
    }
    console.log("No next video available");
  };

  return (
    <div className="flex justify-between items-start max-lg:flex-col gap-10 mt-20">
      <div className="w-[60%] bg-white/5 backdrop-blur-2xl rounded-2xl min-h-80">
        <YouTubePlayer onVideoEnd={playNextVideo} videoId={videoId} />
      </div>

      <div className="w-[40%] bg-purple-600/10 backdrop-blur-2xl rounded-2xl min-h-80 p-4">
        <h2 className="text-xl font-bold mb-4">{currentVideo.title}</h2>

        <div className="mt-6 space-y-2">
          {module.modules.map((module) => (
            <h1
              key={module.id}
              // onClick={() => setVideoId(vid.video_id)}
              className="p-2 bg-white/10 rounded w-full text-left hover:bg-white/20"
            >
              {module.id} :{module.title}
              <ul className="ml-5">
                {module.videos.map((video, index) => {
                  return (
                    <span className="flex gap-4" key={video.id}>
                      {video.order}
                      <li
                        className="border block hover:bg-amber-700"
                        key={video.id}
                      >
                        <button
                          className="block"
                          onClick={() => {
                            if (index > 0) {
                              const prevVideo = module.videos[index - 1];

                              const isPrevCompleted = completedVideos
                                .find((u) => u.userId === "user1")
                                ?.videoId.includes(prevVideo.video_id);

                              if (!isPrevCompleted) {
                                alert(
                                  "Please complete the previous video first!"
                                );
                                return;
                              }
                              setVideoId(video.video_id);
                            }
                          }}
                        >
                          {video.title}
                        </button>
                      </li>
                    </span>
                  );
                })}
              </ul>
            </h1>
          ))}
        </div>
      </div>
    </div>
  );
}
