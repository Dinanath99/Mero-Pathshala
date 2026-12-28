import { API_BASE_URL } from "@/config/api";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import { motion } from "framer-motion";
import { Bot, Search, Send, ChevronRight, PlayCircle } from "lucide-react";
import { useGetPublishedCourseQuery } from "@/features/api/courseApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import Courses from "./Courses";

const HeroSection = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [userMessage, setUserMessage] = useState("");
  const [chatMessages, setChatMessages] = useState([
    {
      sender: "ai",
      text: "Namaste! Try “How many courses are there?” or “Recommend a beginner course.”",
    },
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatContainerRef = useRef(null);

  const navigate = useNavigate();
  const { data, isLoading } = useGetPublishedCourseQuery(undefined, { refetchOnMountOrArgChange: true });
  const courses = data?.courses ?? [];
  const categories = [...new Set(courses.map(course => course.category))];
  const featured = courses.find(course => course.courseTitle.startsWith("React")) ?? courses[0];

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages, isChatLoading]);

  const searchHandler = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) navigate("/course/search");
    else {
      navigate(
        `/course/search?query=${encodeURIComponent(searchQuery.trim())}`,
      );
    }
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!userMessage.trim() || isChatLoading) return;

    const currentMsg = userMessage.trim();
    setChatMessages((prev) => [...prev, { sender: "user", text: currentMsg }]);
    setUserMessage("");
    setIsChatLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: currentMsg }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setChatMessages((prev) => [
          ...prev,
          { sender: "ai", text: data.reply },
        ]);
      } else {
        setChatMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            text:
              data.message || "Sorry, I ran into an error. Please try again.",
          },
        ]);
      }
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "Network error connecting to AI service. Please make sure server is running.",
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F8F6] dark:bg-[#0E1015] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      <section className="max-w-7xl mx-auto px-6 pt-14 pb-10 lg:pt-20 grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <p className="text-sm font-bold tracking-widest uppercase text-orange-700 dark:text-orange-300">MeroPathshala · Learning lab</p>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.04]">
            Learn to code.<br /><span className="text-[#ed4825]">Try a lesson.</span>
          </h1>
          <p className="text-lg max-w-lg text-slate-600 dark:text-slate-300">Watch a demo lesson without signing in. Create a student account to enroll for free and save your progress.</p>
          <form onSubmit={searchHandler} className="flex p-1.5 bg-white dark:bg-slate-900 rounded-2xl border dark:border-slate-700 shadow-sm max-w-lg">
            <Input aria-label="Search courses" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search by topic or skill" className="border-0 shadow-none bg-transparent h-12" />
            <button className="rounded-xl px-5 bg-[#111827] dark:bg-orange-700 text-white font-semibold flex items-center gap-2"><Search size={17}/>Search</button>
          </form>
          <div className="flex flex-wrap gap-2">
            <button className="jodne-pill-active" onClick={() => navigate("/course/search")}>All courses</button>
            {categories.slice(0,4).map(name => <button key={name} className="jodne-pill-inactive capitalize" onClick={() => navigate(`/course/search?query=${encodeURIComponent(name)}`)}>{name}</button>)}
          </div>
        </div>
        {featured ? (
          <button onClick={() => navigate(`/course-detail/${featured._id}`)} className="group text-left rounded-3xl overflow-hidden bg-white dark:bg-slate-900 shadow-xl border dark:border-slate-700">
            <img src={featured.courseThumbnail} alt="" className="w-full aspect-video object-cover" />
            <div className="flex items-center gap-4 p-5">
              <PlayCircle size={38} className="text-[#ed4825] shrink-0"/>
              <div><p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">Featured lesson</p><p className="text-lg font-bold">{featured.courseTitle}</p></div>
              <ChevronRight className="ml-auto group-hover:translate-x-1 shrink-0"/>
            </div>
          </button>
        ) : <p className="text-center py-10">{isLoading ? "Loading lessons…" : "Check back for new lessons."}</p>}
      </section>
      <Courses />
      {/* Floating AI Launcher Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-40"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Button
          aria-label="Open course assistant" onClick={() => setIsChatOpen(true)}
          className="w-14 h-14 bg-[#FF5533] hover:bg-[#E64626] text-white rounded-full shadow-2xl flex items-center justify-center p-0 transition-transform hover:scale-105"
        >
          <Bot size={26} />
        </Button>
      </motion.div>

      {/* AI Assistant Modal */}
      <Dialog open={isChatOpen} onOpenChange={setIsChatOpen}>
        <DialogContent className="sm:max-w-md bg-white dark:bg-[#14171F] text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6">
          <DialogHeader className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">
            <DialogTitle className="flex items-center gap-2 text-base font-black">
              <div className="w-7 h-7 rounded-full bg-[#FF5533] text-white flex items-center justify-center">
                <Bot size={16} />
              </div>
              <span>Course assistant</span>
            </DialogTitle>
          </DialogHeader>

          <div
            ref={chatContainerRef}
            className="max-h-80 min-h-64 overflow-y-auto space-y-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl my-3 text-xs"
          >
            {chatMessages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl ${
                    message.sender === "user"
                      ? "bg-[#FF5533] text-white rounded-br-none font-medium"
                      : "bg-white dark:bg-[#181B24] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-bl-none shadow-sm font-normal"
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))}
            {isChatLoading && (
              <div className="flex justify-start">
                <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 animate-pulse">
                  Thinking...
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleChatSubmit} className="flex gap-2">
            <Input
              value={userMessage}
              onChange={(e) => setUserMessage(e.target.value)}
              placeholder="Ask anything about courses or code..."
              disabled={isChatLoading}
              className="flex-1 bg-slate-100 dark:bg-slate-900 border-none text-xs rounded-full py-2.5 px-4 focus:ring-1 focus:ring-[#FF5533]"
            />
            <Button
              type="submit"
              disabled={isChatLoading}
              className="bg-[#FF5533] hover:bg-[#E64626] text-white rounded-full px-4 py-2"
            >
              <Send size={16} />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HeroSection;
