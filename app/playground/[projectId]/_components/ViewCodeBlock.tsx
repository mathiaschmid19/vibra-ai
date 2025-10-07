import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import React from "react";
import { docco } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import { Button } from "@/components/ui/button";
import { CopyIcon, CheckIcon } from "lucide-react";
import { useState } from "react";
import SyntaxHighlighter from 'react-syntax-highlighter';
import { toast } from "sonner";

const ViewCodeBlock = ({ children, code }: any) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success("Code copied to clipboard");
  };

  return (
    <div>
      <Dialog>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent className="min-w-5xl max-h-[70vh] overflow-hidden flex flex-col">
          <DialogHeader className="flex flex-row justify-between items-center">
            <DialogTitle>Source Code</DialogTitle>
            <Button variant="outline" className='mr-6' size="sm" onClick={handleCopy}>
              {copied ? <CheckIcon className="h-4 w-4 text-green-500" /> : <CopyIcon className="h-4 w-4" />}
              <span className="ml-1">{copied ? "Copied" : "Copy"}</span>
            </Button>
          </DialogHeader>

          <DialogDescription asChild>
            <div className="overflow-auto p-2 rounded-xl">
              <SyntaxHighlighter
                style={docco}
                wrapLongLines={true}>
                {code}
              </SyntaxHighlighter>
            </div>
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ViewCodeBlock;