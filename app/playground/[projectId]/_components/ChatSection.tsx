import React, { useState, useEffect, useRef } from "react";
import { Messages } from "../page";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ArrowUp, Loader2Icon, ArrowDown } from "lucide-react";

type Props = {
  messages: Messages[];
  onSend: any;
  loading: boolean;
};

const ChatSection = ({ messages, onSend, loading }: Props) => {
  const [userInput, setUserInput] = useState<string>();
  const [showScrollButton, setShowScrollButton] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (!showScrollButton) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  // Handle scroll to toggle "back to bottom" button
  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const isAtBottom =
      container.scrollHeight - container.scrollTop <= container.clientHeight + 50;

    setShowScrollButton(!isAtBottom);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    setShowScrollButton(false);
  };

  const handleSend = () => {
    if (!userInput?.trim()) return;
    onSend(userInput);
    setUserInput("");
  };

  return (
    <div className="w-94 shadow h-screen p-4 flex flex-col relative">
      {/* Message Section */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex flex-1 overflow-y-auto p-4 space-y-3 flex-col mt-15"
      >
        {messages?.length === 0 ? (
          <p className="text-center text-gray-500">No messages yet</p>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`px-4 p-2 rounded-lg max-w-[80%] ${
                  msg.role === "user"
                    ? "bg-primary/10 text-black"
                    : "bg-gray-200 text-black"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex justify-center items-center p-4">
            <span className="flex justify-center items-center gap-2 ml-2 text-gray-500 font-medium">
              <Loader2Icon className="animate-spin" /> Thinking...
            </span>
          </div>
        )}

        {/* Always keep ref at bottom */}
        <div ref={messagesEndRef} />
      </div>

      {/* Back to Bottom Button */}
      {showScrollButton && (
        <Button
          onClick={scrollToBottom}
          className="absolute bottom-40 left-[50%] translate-x-[-50%] rounded-full shadow-lg"
          size="icon"
        >
          <ArrowDown />
        </Button>
      )}

      {/* Footer Input */}
      <div className="flex items-end gap-2 p-3 border border-gray-300 rounded-md">
        <Textarea
          value={userInput}
          className="w-full h-24 p-0 border-0 border-white shadow-none focus:outline-none focus:ring-0 resize-none focus-visible:ring-0 focus-visible:ring-offset-0"
          placeholder="Type your message..."
          onChange={(event) => setUserInput(event.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />
        <Button onClick={handleSend} disabled={!userInput || loading}>
          <ArrowUp />
        </Button>
      </div>
    </div>
  );
};

export default ChatSection;