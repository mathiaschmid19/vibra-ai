import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Code2, Download, Monitor, SquareArrowOutUpRight, TabletSmartphone } from "lucide-react";
import ViewCodeBlock from "./ViewCodeBlock";
import { toast } from "sonner";

const HTML_CODE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Editor</title>
  
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  
  <!-- Font Awesome -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
  
  <!-- Google Fonts - Popular fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600;700&family=Roboto:wght@300;400;500;700&display=swap" rel="stylesheet">
  
  <!-- jQuery (useful for interactions) -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js"></script>
  
  <!-- AOS (Animate On Scroll) -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.css" />
  <script src="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.js"></script>
  
  <style>
    .editor-hover-overlay {
      position: absolute;
      pointer-events: none;
      border: 2px dashed #3b82f6;
      background: rgba(59, 130, 246, 0.05);
      z-index: 9998;
      transition: all 0.1s ease;
    }
    .editor-select-overlay {
      position: absolute;
      pointer-events: none;
      border: 2px solid #2563eb;
      background: rgba(37, 99, 235, 0.08);
      z-index: 9999;
      box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.2);
    }
    .editor-label {
      position: absolute;
      background: #2563eb;
      color: white;
      padding: 2px 8px;
      font-size: 11px;
      font-family: system-ui, -apple-system, sans-serif;
      font-weight: 500;
      border-radius: 3px;
      white-space: nowrap;
      pointer-events: none;
      z-index: 10000;
      top: -22px;
      left: -2px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }
    .editor-hover-overlay .editor-label {
      background: #3b82f6;
    }
    * {
      cursor: pointer !important;
    }
  </style>
</head>
<body class="bg-gray-50">
  {code}
  
  <!-- Initialize AOS -->
  <script>
    if (typeof AOS !== 'undefined') {
      AOS.init({
        duration: 1000,
        once: true
      });
    }
  </script>
</body>
</html>`;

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
