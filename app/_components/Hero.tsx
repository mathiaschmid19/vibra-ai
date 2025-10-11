"use client";

import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import { UserDetailContext } from "@/context/UserDetailContext";
import { SignInButton, useAuth, useUser } from "@clerk/nextjs";
import axios from "axios";
import {
  ArrowUp,
  HomeIcon,
  ImagePlay,
  Key,
  LayoutDashboard,
  Loader2Icon,
  User,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useContext, useState } from "react";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";

const suggestion = [
  {
    label: "Dashboard",
    prompt:
      "Create an analytics dashboard to track customers and revenue data for a SaaS",
    icon: LayoutDashboard,
  },
  {
    label: "SignUp Form",
    prompt:
      "Create a modern sign up form with email/password fields, Google and Github login options, and terms checkbox",
    icon: Key,
  },
  {
    label: "Hero",
    prompt:
      "Create a modern header and centered hero section for a productivity SaaS. Include a badge for feature announcement, a title with a subtle gradient effect, subtitle, CTA, small social proof and an image.",
    icon: HomeIcon,
  },
  {
    label: "User Profile Card",
    prompt:
      "Create a modern user profile card component for a social media website",
    icon: User,
  },
];

const Hero = () => {
  const [userInput, setUserInput] = useState<string>();
  const { user } = useUser();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { has } = useAuth();
  const { userDetail, setUserDetail } = useContext(UserDetailContext);

  const hasPremiumAccess = has && has({ plan: "pro_plan" });

  const CreateNewProject = async () => {
    if (userDetail?.credits! <= 0) {
      toast.error(
        "Out of credits! Please wait for credits to recharge after 24 hours."
      );
      return;
    }

    setLoading(true);

    const projectId = uuidv4();
    const frameId = generateRandomFrameNumber();
    const messages = [
      {
        role: "user",
        content: userInput,
      },
    ];

    try {
      const result = await axios.post("/api/projects", {
        projectId: projectId,
        frameId: frameId,
        messages: messages,
        credits: userDetail?.credits,
      });
      console.log(result.data);
      toast.success("Project Created!");

      //Navigate to Playground
      router.push(`/playground/${projectId}?frameId=${frameId}`);
      setUserDetail((prev: any) => ({
        ...prev,
        credits: prev?.credits! - 1,
      }));
      setLoading(false);
    } catch (error) {
      toast.error("Internal server error!");
      console.log(error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-[80vh] gap-4 mt-20">
      {/** Hero Content */}
      <h2 className="text-5xl font-bold text-center">
        Build Your Website with Vibra AI
      </h2>
      <p className="text-lg text-gray-600 max-w-2xl text-center">
        Create a professional website with ease using Vibra AI. Our AI-powered
        platform will help you build a modern, responsive website in just a few
        simple steps.
      </p>
      {/** Input Field */}
      <div className="w-full max-w-xl border rounded-md p-4 gap-4">
        <Textarea
          value={userInput}
          onChange={(event) => setUserInput(event.target.value)}
          placeholder="Describe your website design..."
          className="w-full h-24 p-0 border-0 border-white shadow-none focus:outline-none focus:ring-0 resize-none focus-visible:ring-0 focus-visible:ring-offset-0"
        />
        <div className="flex justify-between items-center">
          <Button variant={"ghost"} size={"icon"}>
            <ImagePlay />
          </Button>
          {!user ? (
            <SignInButton mode="modal" forceRedirectUrl={"/workspace"}>
              <Button disabled={!userInput} size={"icon"}>
                {" "}
                <ArrowUp />
              </Button>
            </SignInButton>
          ) : (
            <Button
              disabled={!userInput || loading}
              onClick={CreateNewProject}
              size={"icon"}
            >
              {loading ? <Loader2Icon className="animate-spin" /> : <ArrowUp />}
            </Button>
          )}
        </div>
      </div>
      {/** Suggestions */}
      <div className="flex justify-center items-center gap-3">
        {suggestion.map((suggestions, index) => (
          <Button
            key={index}
            variant={"outline"}
            onClick={() => setUserInput(suggestions.prompt)}
          >
            <suggestions.icon />
            {suggestions.label}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default Hero;


  const generateRandomFrameNumber = () => {
    const number = Math.floor(Math.random()*10000);
    return number;
  }