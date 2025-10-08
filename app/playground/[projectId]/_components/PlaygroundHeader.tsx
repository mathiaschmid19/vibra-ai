import { Button } from '@/components/ui/button'
import { OnSaveContext } from "@/context/OnSaveContext";
import Image from "next/image";
import Link from "next/link";
import React, { useContext } from "react";

const PlaygroundHeader = () => {
  const { onSaveData, setOnSaveData } = useContext(OnSaveContext);

  return (
    <div className="flex justify-between items-center p-4 shadow fixed top-0 left-0 right-0 bg-white z-10">
      <div className="flex items-center gap-1">
        <Link href="/workspace" className="flex items-center gap-1">
          <Image src="/favicon.svg" alt="Vibra" width={30} height={30} />
          <h2 className="text-xl font-medium">Vibra AI</h2>
        </Link>
      </div>
      {/* Save Settings */}
      <Button onClick={() => setOnSaveData(Date.now())}>Save</Button>
    </div>
  );
};

export default PlaygroundHeader