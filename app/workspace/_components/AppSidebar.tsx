"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
} from "@/components/ui/sidebar"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { EllipsisVerticalIcon, PlusIcon, Settings } from "lucide-react"
import Link from "next/link"
import { useContext, useEffect, useState } from "react";
import { UserDetailContext } from "@/context/UserDetailContext";
import { Progress } from "@/components/ui/progress";
import { useAuth, UserButton } from "@clerk/nextjs";
import { Menubar } from "@radix-ui/react-menubar";
import axios from "axios";
import { Skeleton } from "@/components/ui/skeleton";

export function AppSidebar() {
  const [projectList, setProjectList] = useState([]);
  const { userDetail, setUserDetail } = useContext(UserDetailContext);
  const [loading, setLoading] = useState(false);
  const { has } = useAuth();

  useEffect(() => {
    GetProjectList();
  }, []);

  // Clerk Subscription plan
  const hasPremiumAccess =
    has &&
    has({
      plan: "pro_plan",
    });

  // Credits and progress calculation
  const credits = userDetail?.credits ?? 0;
  const maxCredits = hasPremiumAccess ? 50 : 10;
  const progressPercent = Math.min(
    100,
    Math.round((credits / maxCredits) * 100)
  );

  const GetProjectList = async () => {
    setLoading(true);
    const result = await axios.get("/api/get-all-projects");
    console.log(result.data);
    setProjectList(result.data);
    setLoading(false);
  };

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-1 pt-4">
          <Image src="/favicon.svg" alt="Vibra" width={30} height={30} />
          <h2 className="text-xl font-medium">Vibra AI</h2>
        </div>
        <div className="mt-5 w-full">
          <Link href="/workspace">
            <Button className="w-full">
              {" "}
              <PlusIcon /> Create New Project
            </Button>
          </Link>
        </div>
      </SidebarHeader>
      <SidebarContent className="mt-5">
        {/* Project List */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-xl">Projects</SidebarGroupLabel>
          {projectList.length == 0 && (
            <h2 className="text-sm text-gray-500 px-1">No projects name</h2>
          )}
          {!loading && projectList.length > 0
            ? projectList.map((project: any, index) => (
                <Link
                  key={index}
                  className="mt-2 hover:bg-secondary cursor-pointer p-2"
                  href={`/playground/${project.projectId}?frameId=${project.frameId}`}
                >
                  <h2 className="text-sm line-clamp-1">
                    {project?.chats?.[0]?.chatMessage?.[0]?.content ??
                      "No projects found"}
                  </h2>
                </Link>
              ))
            : [1, 2, 3, 4, 5].map((_, index) => (
                <Skeleton
                  key={index}
                  className="w-full mt-3 p-4 h-4 bg-gray-500/30"
                />
              ))}
        </SidebarGroup>
        <SidebarGroup />
      </SidebarContent>
      <SidebarFooter className="mb-3">
        {/* Remaining Credits Section */}
        <div className="p-3 border rounded-md space-y-4 bg-secondary">
          <h2 className="flex justify-between">
            Remaining Credits <span className="font-medium">{credits}</span>
          </h2>
          <Progress value={progressPercent} className="w-full" />
          {!hasPremiumAccess && (
            <Link href="/workspace/pricing">
              <Button className="w-full">Upgrade to Pro</Button>
            </Link>
          )}
        </div>

        {/* User Profile Section */}
        <div className="flex items-center gap-2 mt-4 justify-between">
          <div className="flex gap-2 items-center">
            <UserButton />
            <p className="text-xs text-gray-500">
              {userDetail?.name || "User"}
            </p>
          </div>
          <div>
            <Button variant="ghost" className="w-full p-0">
              <Settings />
            </Button>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

export default AppSidebar