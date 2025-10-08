"use client"
import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useUser } from '@clerk/nextjs';
import { UserDetailContext } from '@/context/UserDetailContext';
import { OnSaveContext } from "@/context/OnSaveContext";
import { useAuth } from "@clerk/nextjs";

const provider = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const { user } = useUser();
  const [userDetail, setUserDetail] = useState<any>();
  const [onSaveData, setOnSaveData] = useState<any>(null);
  const { has } = useAuth();
  const hasPremiumAccess = has && has({ plan: "pro_plan" });

  useEffect(() => {
    user && CreateNewUser();
  }, [user, hasPremiumAccess]);

  const CreateNewUser = async () => {
    try {
      const result = await axios.post("/api/users", { hasPremiumAccess });
      console.log(result.data);
      setUserDetail(result.data?.user);
    } catch (error: any) {
      console.error("CreateNewUser failed:", error?.response?.data ?? error);
    }
  };

  return (
    <div>
      <UserDetailContext.Provider value={{ userDetail, setUserDetail }}>
        {/* Save Settings */}
        <OnSaveContext.Provider value={{ onSaveData, setOnSaveData }}>
          {children}
        </OnSaveContext.Provider>
      </UserDetailContext.Provider>
    </div>
  );
};

export default provider