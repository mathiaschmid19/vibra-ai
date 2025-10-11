import React, { useContext, useEffect, useRef, useState } from "react";
import WebPageTools from "./WebPageTools";
import ElementSettingSection from "./ElementSettingSection";
import ImageSettingsSection from "./ImageSettingsSection";
import { OnSaveContext } from "@/context/OnSaveContext";
import axios from "axios";
import { toast } from "sonner";
import { useParams, useSearchParams } from "next/navigation";

type Props = {
  generatedCode: string;
};

function WebsiteDesign({ generatedCode }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [selectedScreenSize, setSelectedScreenSize] = useState("desktop");
  const [selectedElement, setSelectedElement] = useState<HTMLElement | null>(
    null
  );
  const { onSaveData, setOnSaveData } = useContext(OnSaveContext);
  const { projectId } = useParams();
  const params = useSearchParams();
  const frameId = params.get("frameId");

  // Iframe content injection
  useEffect(() => {
    if (!iframeRef.current) return;
    const doc = iframeRef.current.contentDocument;
    if (!doc) return;

    // Inject HTML with styles for overlays
    doc.open();
    doc.write(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Editor</title>
  
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  
  <!-- Font Awesome -->
  <script src="https://kit.fontawesome.com/800b2eeb13.js" crossorigin="anonymous"></script>
  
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
  ${generatedCode}
  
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
</html>`);
    doc.close();

    let hoverOverlay: HTMLDivElement | null = null;
    let selectOverlay: HTMLDivElement | null = null;
    let hoverLabel: HTMLDivElement | null = null;
    let selectLabel: HTMLDivElement | null = null;
    let selectedEl: HTMLElement | null = null;

    // Helper to get element tag name
    const getElementLabel = (el: HTMLElement): string => {
      const tag = el.tagName.toLowerCase();
      // Handle class names robustly across HTML and SVG elements
      let classNames = "";
      if (el.classList && el.classList.length) {
        classNames = Array.from(el.classList).slice(0, 2).join(".");
      } else {
        // el.className may be a string (HTMLElement) or SVGAnimatedString (SVGElement)
        const cn: any = (el as any).className;
        const raw = typeof cn === "string" ? cn : typeof cn?.baseVal === "string" ? cn.baseVal : "";
        classNames = raw.trim().split(/\s+/).slice(0, 2).join(".");
      }
      const classes = classNames ? `.${classNames}` : "";
      return `<${tag}${classes}>`;
    };

    // Helper to check if element should be selectable
    const isSelectableElement = (el: HTMLElement): boolean => {
      const tag = el.tagName.toLowerCase();
      // Exclude body, html, and script/style tags
      if (["body", "html", "script", "style", "head"].includes(tag)) {
        return false;
      }
      return true;
    };

    // Create or update overlay
    const updateOverlay = (
      el: HTMLElement,
      overlay: HTMLDivElement,
      label: HTMLDivElement,
      isSelected: boolean = false
    ) => {
      const rect = el.getBoundingClientRect();
      const scrollTop = doc.documentElement.scrollTop || doc.body.scrollTop;
      const scrollLeft = doc.documentElement.scrollLeft || doc.body.scrollLeft;

      overlay.style.top = `${rect.top + scrollTop}px`;
      overlay.style.left = `${rect.left + scrollLeft}px`;
      overlay.style.width = `${rect.width}px`;
      overlay.style.height = `${rect.height}px`;

      label.textContent = getElementLabel(el);
      label.style.top =
        rect.top > 25
          ? `${rect.top + scrollTop - 22}px`
          : `${rect.top + scrollTop + 2}px`;
      label.style.left = `${rect.left + scrollLeft}px`;
    };

    const handleMouseOver = (e: MouseEvent) => {
      if (selectedEl) return;
      const target = e.target as HTMLElement;

      if (!isSelectableElement(target)) return;

      e.stopPropagation();

      // Create hover overlay if it doesn't exist
      if (!hoverOverlay) {
        hoverOverlay = doc.createElement("div");
        hoverOverlay.className = "editor-hover-overlay";
        doc.body.appendChild(hoverOverlay);
      }
      if (!hoverLabel) {
        hoverLabel = doc.createElement("div");
        hoverLabel.className = "editor-label";
        doc.body.appendChild(hoverLabel);
      }

      updateOverlay(target, hoverOverlay, hoverLabel);
    };

    const handleMouseOut = () => {
      if (selectedEl) return;
      if (hoverOverlay) {
        hoverOverlay.remove();
        hoverOverlay = null;
      }
      if (hoverLabel) {
        hoverLabel.remove();
        hoverLabel = null;
      }
    };

    const handleClick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const target = e.target as HTMLElement;

      if (!isSelectableElement(target)) return;

      // Remove hover overlays
      if (hoverOverlay) {
        hoverOverlay.remove();
        hoverOverlay = null;
      }
      if (hoverLabel) {
        hoverLabel.remove();
        hoverLabel = null;
      }

      // Clear previous selection
      if (selectedEl) {
        selectedEl.removeAttribute("contenteditable");
      }
      if (selectOverlay) {
        selectOverlay.remove();
      }
      if (selectLabel) {
        selectLabel.remove();
      }

      selectedEl = target;

      // Create select overlay
      selectOverlay = doc.createElement("div");
      selectOverlay.className = "editor-select-overlay";
      doc.body.appendChild(selectOverlay);

      selectLabel = doc.createElement("div");
      selectLabel.className = "editor-label";
      doc.body.appendChild(selectLabel);

      updateOverlay(selectedEl, selectOverlay, selectLabel, true);

      // Make text editable for text elements
      const tag = target.tagName.toLowerCase();
      if (
        [
          "p",
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6",
          "span",
          "a",
          "button",
          "li",
        ].includes(tag)
      ) {
        selectedEl.setAttribute("contenteditable", "true");
        selectedEl.focus();
      }

      console.log("Selected element:", selectedEl);
      setSelectedElement(selectedEl);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedEl) {
        if (selectOverlay) selectOverlay.remove();
        if (selectLabel) selectLabel.remove();
        selectedEl.removeAttribute("contenteditable");
        selectedEl = null;
        selectOverlay = null;
        selectLabel = null;
        setSelectedElement(null);
      }
    };

    // Update overlay positions on scroll
    const handleScroll = () => {
      if (selectedEl && selectOverlay && selectLabel) {
        updateOverlay(selectedEl, selectOverlay, selectLabel, true);
      }
    };

    // Attach listeners inside iframe
    doc.body?.addEventListener("mouseover", handleMouseOver);
    doc.body?.addEventListener("mouseout", handleMouseOut);
    doc.body?.addEventListener("click", handleClick);
    doc.addEventListener("keydown", handleKeyDown);
    doc.addEventListener("scroll", handleScroll, true);

    // Cleanup
    return () => {
      doc.body?.removeEventListener("mouseover", handleMouseOver);
      doc.body?.removeEventListener("mouseout", handleMouseOut);
      doc.body?.removeEventListener("click", handleClick);
      doc.removeEventListener("keydown", handleKeyDown);
      doc.removeEventListener("scroll", handleScroll, true);
      if (hoverOverlay) hoverOverlay.remove();
      if (hoverLabel) hoverLabel.remove();
      if (selectOverlay) selectOverlay.remove();
      if (selectLabel) selectLabel.remove();
    };
  }, [generatedCode]);

  // Save Settings
  useEffect(() => {
    onSaveData && onUploadCode();
  }, [onSaveData]);

  const onUploadCode = async () => {
    if (iframeRef.current) {
      try {
        const iframeDoc =
          iframeRef.current.contentDocument ||
          iframeRef.current.contentWindow?.document;

        if (iframeDoc) {
          const cloneDoc = iframeDoc.documentElement.cloneNode(
            true
          ) as HTMLElement;

          // Remove all editor overlays and labels
          const overlays = cloneDoc.querySelectorAll(
            ".editor-hover-overlay, .editor-select-overlay, .editor-label"
          );
          overlays.forEach((el) => el.remove());

          // Remove contenteditable attributes
          const editableEls = cloneDoc.querySelectorAll("[contenteditable]");
          editableEls.forEach((el) => {
            el.removeAttribute("contenteditable");
          });

          // Remove cursor style from all elements
          const allEls = cloneDoc.querySelectorAll<HTMLElement>("*");
          allEls.forEach((el) => {
            if (el.style.cursor === "pointer") {
              el.style.cursor = "";
            }
          });

          // Remove the style tag that contains editor styles
          const styleTags = cloneDoc.querySelectorAll("style");
          styleTags.forEach((style) => {
            if (
              style.textContent?.includes("editor-hover-overlay") ||
              style.textContent?.includes("editor-select-overlay")
            ) {
              style.remove();
            }
          });

          const html = cloneDoc.outerHTML;
          console.log("html saved", html);

          const result = await axios.put("/api/frames", {
            designCode: html,
            frameId: frameId,
            projectId: projectId,
          });

          console.log(result.data);
          toast.success("Your Website is Saved!");
        }
      } catch (error) {
        console.log("error", error);
      }
    }
  };

  return (
    <div className="flex gap-2 w-full h-screen">
      <div className="flex flex-1 flex-col h-screen overflow-y-auto justify-center items-center">
        <iframe
          ref={iframeRef}
          className={`${
            selectedScreenSize == "desktop" ? "w-full" : "w-120"
          } flex-1 mt-20 border rounded-xl`}
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
        />
        <div className="h-17 w-full">
          <WebPageTools
            selectedScreenSize={selectedScreenSize}
            setSelectedScreenSize={(v: string) => setSelectedScreenSize(v)}
            generatedCode={generatedCode}
          />
        </div>
      </div>

      {/* Setting Section */}
      {selectedElement?.tagName === "IMG" ? (
        <ImageSettingsSection
          selectedEl={selectedElement as HTMLImageElement}
        />
      ) : selectedElement ? (
        <ElementSettingSection
          selectedEl={selectedElement}
          clearSelection={() => setSelectedElement(null)}
        />
      ) : null}
    </div>
  );
}

export default WebsiteDesign;