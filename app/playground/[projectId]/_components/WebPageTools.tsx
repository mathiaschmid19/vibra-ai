import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Code2, Download, Monitor, SquareArrowOutUpRight, TabletSmartphone } from "lucide-react";
import ViewCodeBlock from "./ViewCodeBlock";
import { toast } from "sonner";

const HTML_CODE=`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Website Builder</title>

  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>

  <!-- Flowbite CSS & JS -->
  <link href="https://cdnjs.cloudflare.com/ajax/libs/flowbite/2.3.0/flowbite.min.css" rel="stylesheet">
  <script src="https://cdnjs.cloudflare.com/ajax/libs/flowbite/2.3.0/flowbite.min.js"></script>

  <!-- Font Awesome -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" />

  <!-- Chart.js -->
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

  <!-- AOS -->
  <link href="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.css" rel="stylesheet">
  <script src="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.js"></script>

  <!-- GSAP -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>

  <!-- Lottie -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.11.2/lottie.min.js"></script>

  <!-- Swiper -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@10/swiper-bundle.min.css" />
  <script src="https://cdn.jsdelivr.net/npm/swiper@10/swiper-bundle.min.js"></script>

  <!-- Tippy.js -->
  <link rel="stylesheet" href="https://unpkg.com/tippy.js@6/dist/tippy.css" />
  <script src="https://unpkg.com/@popperjs/core@2"></script>
  <script src="https://unpkg.com/tippy.js@6"></script>
</head>
<body class="bg-gray-100">
  {code}
</body>
</html>`

const WebPageTools = ({ selectedScreenSize, setSelectedScreenSize, generatedCode }: any) => {

    const [finalCode, setFinalCode] = useState<string>();

    useEffect(()=>{
        const cleanCode = (HTML_CODE.replace('{code}', generatedCode) || '')
        .replaceAll('```html', '')
        .replace('```', '')
        .replace('html', '')

        setFinalCode(cleanCode);
    },[generatedCode])

    const ViewInNewTab =()=>{
        if(!finalCode) return;
        const blob = new Blob([finalCode??''],{type:'text/html'});
        const url = URL.createObjectURL(blob)

        window.open(url, '_blank')
    }

    const downloadCode =()=>{
        if(!finalCode) return;
        const blob = new Blob([finalCode??''],{type:'text/html'});
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a');
        a.href = url;
        a.download = 'index.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        toast.success("Code downloaded successfully");

        URL.revokeObjectURL(url);
    }

  return (
    <div className="flex w-full bg-white p-5 justify-between items-center">
      <div className="flex gap-2">
        <Button
          variant={"ghost"}
          size={"icon"}
          className={`${selectedScreenSize == "desktop" ? "bg-secondary" : ""}`}
          onClick={() => setSelectedScreenSize("desktop")}
        >
          <Monitor />
        </Button>
        <Button
          variant={"ghost"}
          size={"icon"}
          className={`${selectedScreenSize == "mobile" ? "bg-secondary" : ""}`}
          onClick={() => setSelectedScreenSize("mobile")}
        >
          <TabletSmartphone />
        </Button>
      </div>
      <div className="flex gap-2">
        <Button variant={'outline'} onClick={()=> ViewInNewTab()}> <SquareArrowOutUpRight/> View </Button>
        <ViewCodeBlock code={finalCode}>
            <Button variant={'outline'}> <Code2/> Code </Button>
        </ViewCodeBlock>
        <Button onClick={()=> downloadCode()}> <Download/> Download </Button>
      </div>
    </div>
  );
};

export default WebPageTools;
