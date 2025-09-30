import React from 'react'
import Module from "./play"

// data/videos.js

// export const module = [
//   {
//     id: 1,
//     title: "Learn React in 5 Minutes",
//     description: "A quick introduction to React components and hooks.",
//     video_id: "LUQy6SSokSE",
//   },
//   {
//     id: 2,
//     title: "Next.js Routing Simplified",
//     description: "Learn about Next.js pages and dynamic routes.",
//     video_id: "_Td7JjCTfyc",
//   },
//   {
//     id: 3,
//     title: "State Management with Redux",
//     description: "Quick guide to Redux Toolkit and store setup.",
//     video_id: "LUQy6SSokSE",
//   },
//   {
//     id: 4,
//     title: "CSS Grid Crash Course",
//     description: "Learn CSS Grid layout in 5 minutes.",
//     video_id: "d95PPykB2vE",
//   },
//   {
//     id: 5,
//     title: "JavaScript ES6 Features",
//     description: "Short tutorial on modern JavaScript features.",
//     video_id: "-oOoTIuoL8M",
//   },

// ]
// Video Type
export interface Video {
  id: string;          // Unique ID of the video
  title: string;       // Video title
  video_id: string;    // YouTube video ID
  duration: number;    // Duration in seconds
  order: number;       // Order inside module
  isCompleted?: boolean; // Optional: track if user completed this video
}

// Module Type
export interface Module {
  id: string;          // Unique ID of the module
  title: string;       // Module title
  description: string; // Module description
  order: number;       // Order of the module in course
  videos: Video[];     // Array of videos in this module
  isUnlocked?: boolean; // Optional: track if user unlocked this module
}

// Course Type
export interface Course {
  id: string;           // Unique course ID
  title: string;        // Course title
  modules: Module[];    // Array of modules
}


// Course Structure Example
const course:Course = {
  id: "course1",
  title: "Full Stack Web Development",
  modules: [
    {
      id: "module1",
      title: "Introduction to Web",
      description: "Basics of web development, HTML & CSS",
      order: 1,
      videos: [
        { id: "vid1", title: "Welcome & Overview", video_id: "LUQy6SSokSE", duration: 120, order: 1 },
        { id: "vid2", title: "HTML Basics", video_id: "_Td7JjCTfyc", duration: 300, order: 2 },
        { id: "vid3", title: "CSS Basics", video_id: "_I4sg1ZFA_4", duration: 200, order: 3 },
      ],
    },
    {
      id: "module2",
      title: "JavaScript Fundamentals",
      description: "Learn JS basics, variables, functions",
      order: 2,
      videos: [
        { id: "vid4", title: "JS Overview", video_id: "oN-Sn07q_ZA", duration: 180, order: 1 },
        { id: "vid5", title: "Variables & Data Types", video_id: "mno345", duration: 240, order: 2 },
        { id: "vid6", title: "Functions", video_id: "pqr678", duration: 300, order: 3 },
      ],
    },
    {
      id: "module3",
      title: "React Basics",
      description: "Introduction to React, Components, Props",
      order: 3,
      videos: [
        { id: "vid7", title: "React Overview", video_id: "stu901", duration: 180, order: 1 },
        { id: "vid8", title: "JSX & Components", video_id: "vwx234", duration: 220, order: 2 },
        { id: "vid9", title: "Props & State", video_id: "yz1234", duration: 300, order: 3 },
      ],
    },
    {
      id: "module4",
      title: "React Advanced",
      description: "Hooks, Router, and Project Setup",
      order: 4,
      videos: [
        { id: "vid10", title: "useState & useEffect", video_id: "abc567", duration: 250, order: 1 },
        { id: "vid11", title: "React Router Basics", video_id: "def890", duration: 200, order: 2 },
        { id: "vid12", title: "Project Setup & Demo", video_id: "ghi012", duration: 400, order: 3 },
      ],
    },
  ],
};



export default function page() {
  return (
    <div className='w-full px-2 md:px-20 lg:px-32 h-auto '>
      <Module module={course} />
      
    </div>
  )
}
