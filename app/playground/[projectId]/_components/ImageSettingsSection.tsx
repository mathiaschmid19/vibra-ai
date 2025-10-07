"use client";
import React, { useRef, useState } from "react";
import {
  Image as ImageIcon,
  Crop,
  Expand,
  Image as ImageUpscale,
  Scan,
  Loader2Icon,
  Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ImageKit from "imagekit";

type Props = {
  selectedEl: HTMLImageElement;
};

const transformOptions = [
  { label: "Smart Crop", value: "smartcrop", icon: <Crop /> },
  { label: "Resize", value: "resize", icon: <Expand /> },
  { label: "Upscale", value: "upscale", icon: <ImageUpscale /> },
  { label: "Aspect Ratio", value: "aspectratio", icon: <Scan /> },
];

var imagekit = new ImageKit({
  publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!,
  privateKey: process.env.NEXT_PUBLIC_IMAGEKIT_PRIVATE_KEY!,
  urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT!,
});

function ImageSettingSection({ selectedEl }: Props) {
  const [altText, setAltText] = useState(selectedEl.alt || "");
  const [width, setWidth] = useState<number>(selectedEl.width || 300);
  const [height, setHeight] = useState<number>(selectedEl.height || 200);
  const [originalWidth, setOriginalWidth] = useState<number>(
    selectedEl.width || 300
  );
  const [originalHeight, setOriginalHeight] = useState<number>(
    selectedEl.height || 200
  );
  const [aspectWidth, setAspectWidth] = useState<number>(16);
  const [aspectHeight, setAspectHeight] = useState<number>(9);
  const [selectedImage, setSelectedImage] = useState<File>();
  const [loading, setLoading] = useState(false);
  const [borderRadius, setBorderRadius] = useState(
    selectedEl.style.borderRadius || "0px"
  );
  const [preview, setPreview] = useState(selectedEl.src || "");
  const [activeTransforms, setActiveTransforms] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Store the base ImageKit URL (without transformations)
  const [baseImageKitUrl, setBaseImageKitUrl] = useState<string | null>(null);

  // Pexels Dialog state
  const [showPexelsDialog, setShowPexelsDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [pexelsImages, setPexelsImages] = useState<any[]>([]);
  const [pexelsPage, setPexelsPage] = useState(1);
  const [pexelsLoading, setPexelsLoading] = useState(false);

  // Track if current image is from Pexels (URL)
  const [pexelsImageUrl, setPexelsImageUrl] = useState<string | null>(null);

  // Loading state for transformations
  const [transformLoading, setTransformLoading] = useState(false);

  // Toggle transform
  const toggleTransform = (value: string) => {
    setActiveTransforms((prev) => {
      const newTransforms = prev.includes(value)
        ? prev.filter((t) => t !== value)
        : [...prev, value];

      // If resize is being activated, set width/height to original dimensions
      if (value === "resize" && !prev.includes("resize")) {
        setWidth(originalWidth);
        setHeight(originalHeight);
      }

      return newTransforms;
    });
  };

  // Apply transformations to ImageKit URL
  // Apply transformations to ImageKit URL
  const applyTransformations = () => {
    if (!baseImageKitUrl) {
      alert("Please upload an image first");
      return;
    }

    setTransformLoading(true);

    // Build transformation parameters based on active transforms
    const transformations: string[] = [];

    if (activeTransforms.includes("smartcrop")) {
      // Smart crop with focus on main subject
      transformations.push("fo-auto");
    }

    if (activeTransforms.includes("resize")) {
      // Apply width and height
      transformations.push(`w-${width}`, `h-${height}`);
    }

    if (activeTransforms.includes("upscale")) {
      // AI upscaling
      transformations.push("e-upscale");
    }

    if (activeTransforms.includes("aspectratio")) {
      // Aspect ratio transformation
      transformations.push(`ar-${aspectWidth}-${aspectHeight}`);

      // Add width or height if not already in resize mode
      if (!activeTransforms.includes("resize")) {
        transformations.push(`w-${width}`);
      }
    }

    // Extract the file path from the base URL
    // baseImageKitUrl format: https://ik.imagekit.io/your_id/path/to/image.jpg
    const urlEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT!;
    const filePath = baseImageKitUrl.replace(urlEndpoint, "");

    // Build the transformation string
    const transformPath = `tr:${transformations.join(",")}`;

    // Construct the transformed URL
    // Format: https://ik.imagekit.io/your_id/tr:transformations/path/to/image.jpg
    const transformedUrl = `${urlEndpoint}/${transformPath}${filePath}`;

    setPreview(transformedUrl);
    selectedEl.setAttribute("src", transformedUrl);
    selectedEl.style.borderRadius = borderRadius;
    setTransformLoading(false);
  };

  // Reset to original image (remove all transformations)
  const resetToOriginal = () => {
    if (!baseImageKitUrl) {
      alert("No image uploaded yet");
      return;
    }

    // Reset to the base URL without any transformations
    setPreview(baseImageKitUrl);
    selectedEl.setAttribute("src", baseImageKitUrl);

    // Clear all active transforms
    setActiveTransforms([]);

    // Reset dimensions to original
    setWidth(originalWidth);
    setHeight(originalHeight);

    // Reset border radius
    setBorderRadius("0px");
    selectedEl.style.borderRadius = "0px";
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      setPexelsImageUrl(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreview(result);

        // Get original dimensions
        const img = new Image();
        img.onload = () => {
          setOriginalWidth(img.width);
          setOriginalHeight(img.height);
          setWidth(img.width);
          setHeight(img.height);
        };
        img.src = result;
      };
      reader.readAsDataURL(file);
    }
  };

  const saveUploadedImage = async () => {
    setLoading(true);

    try {
      let imageRef;

      // If we have a Pexels image URL, fetch and upload it
      if (pexelsImageUrl) {
        const response = await fetch(pexelsImageUrl);
        const blob = await response.blob();

        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64String = reader.result as string;
            const base64Data = base64String.split(",")[1];
            resolve(base64Data);
          };
          reader.readAsDataURL(blob);
        });

        imageRef = await imagekit.upload({
          file: base64,
          fileName: `pexels-${Date.now()}.jpeg`,
          isPublished: true,
        });
      } else if (selectedImage) {
          imageRef = await imagekit.upload({
            // @ts-ignore
          file: selectedImage,
          fileName: Date.now() + ".jpeg",
          isPublished: true,
        });
      } else {
        alert("Please select an image first");
        setLoading(false);
        return;
      }

      console.log(imageRef);

      // Store the base URL (without transformations)
      setBaseImageKitUrl(imageRef?.url || "");
      setPreview(imageRef?.url || "");
      selectedEl.setAttribute("src", imageRef?.url || "");

      // Clear the Pexels URL after successful upload
      setPexelsImageUrl(null);
      setSelectedImage(undefined);

      // Reset active transforms
      setActiveTransforms([]);
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Failed to upload image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  // Pexels API functions
  const searchPexelsImages = async () => {
    if (!searchQuery.trim()) return;

    setPexelsLoading(true);
    try {
      const response = await fetch(
        `/api/pexels?query=${encodeURIComponent(
          searchQuery
        )}&page=${pexelsPage}&per_page=6`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch images");
      }
      const data = await response.json();
      setPexelsImages(data.photos || []);
    } catch (error) {
      console.error("Error searching Pexels:", error);
    } finally {
      setPexelsLoading(false);
    }
  };

  const selectPexelsImage = (imageUrl: string) => {
    setPreview(imageUrl);
    setPexelsImageUrl(imageUrl);
    setSelectedImage(undefined);
    setShowPexelsDialog(false);

    // Get original dimensions from the Pexels image
    const img = new Image();
    img.onload = () => {
      setOriginalWidth(img.width);
      setOriginalHeight(img.height);
      setWidth(img.width);
      setHeight(img.height);
    };
    img.src = imageUrl;
  };

  const handleNextPage = () => {
    setPexelsPage((prev) => prev + 1);
    searchPexelsImages();
  };

  const handlePrevPage = () => {
    if (pexelsPage > 1) {
      setPexelsPage((prev) => prev - 1);
      searchPexelsImages();
    }
  };

  return (
    <div className="w-96 shadow p-4 space-y-4 mt-20">
      <h2 className="flex gap-2 items-center font-bold">
        <ImageIcon /> Image Settings
      </h2>

      {/* Preview (clickable) */}
      <div className="flex flex-col items-center gap-2">
        <img
          src={preview}
          alt={altText}
          className="max-h-40 object-contain border rounded cursor-pointer hover:opacity-80"
          onClick={openFileDialog}
          onLoad={() => {
            setLoading(false);
            setTransformLoading(false);
          }}
        />
        {transformLoading && (
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Loader2Icon className="animate-spin h-4 w-4" />
            <span>Applying transformations...</span>
          </div>
        )}
      </div>

      {/* Hidden file input */}
      <input
        type="file"
        accept="image/*"
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />

      {/* Upload Button */}
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={saveUploadedImage}
        disabled={loading || (!selectedImage && !pexelsImageUrl)}
      >
        {loading && <Loader2Icon className="animate-spin" />}
        Upload Image
      </Button>

      {/* Pexels API */}
      <Button
        className="w-full"
        onClick={() => setShowPexelsDialog(true)}
        disabled={loading}
      >
        Stock Images
      </Button>

      {/* Pexels Dialog */}
      <Dialog open={showPexelsDialog} onOpenChange={setShowPexelsDialog}>
        <DialogContent className="sm:max-w-[600px] md:max-w-[900px] overflow-auto">
          <DialogHeader>
            <DialogTitle>Search Stock Images</DialogTitle>
            <DialogDescription>
              Search for free stock photos from Pexels
            </DialogDescription>
          </DialogHeader>
          <div className="">
            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Search images..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && searchPexelsImages()}
              />
              <Button onClick={searchPexelsImages} disabled={pexelsLoading}>
                {pexelsLoading ? (
                  <Loader2Icon className="animate-spin h-4 w-4" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
            </div>

            {pexelsLoading ? (
              <div className="flex justify-center items-center h-60">
                <Loader2Icon className="animate-spin h-8 w-8" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-2">
                  {pexelsImages.map((image) => (
                    <div
                      key={image.id}
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => selectPexelsImage(image.src.medium)}
                    >
                      <img
                        src={image.src.tiny}
                        alt={image.photographer}
                        className="w-full h-full aspect-[4/3] object-cover rounded"
                      />
                    </div>
                  ))}
                </div>

                {pexelsImages.length > 0 && (
                  <div className="flex justify-between mt-4">
                    <Button
                      variant="outline"
                      onClick={handlePrevPage}
                      disabled={pexelsPage <= 1}
                    >
                      Previous
                    </Button>
                    <Button variant="outline" onClick={handleNextPage}>
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
          <DialogFooter className="flex justify-between items-center gap-2 border-t pt-5">
            <div className="text-xs text-gray-500">
              Photos provided by{" "}
              <a
                href="https://www.pexels.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Pexels
              </a>
            </div>
            <Button
              variant="outline"
              onClick={() => setShowPexelsDialog(false)}
            >
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Transform Buttons */}
      <div>
        <label className="text-sm mb-1 block">AI Transform</label>
        <div className="flex gap-2 flex-wrap">
          <TooltipProvider>
            {transformOptions.map((opt) => {
              const applied = activeTransforms.includes(opt.value);
              return (
                <Tooltip key={opt.value}>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant={applied ? "default" : "outline"}
                      className="flex items-center justify-center p-2"
                      onClick={() => toggleTransform(opt.value)}
                    >
                      {opt.icon}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {opt.label} {applied && "(Applied)"}
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </TooltipProvider>
        </div>
      </div>

      {/* Conditional Resize Inputs */}
      {activeTransforms.includes("resize") && (
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-sm">Width</label>
            <Input
              type="number"
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
              className="mt-1"
            />
          </div>
          <div className="flex-1">
            <label className="text-sm">Height</label>
            <Input
              type="number"
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              className="mt-1"
            />
          </div>
        </div>
      )}

      {/* Conditional Aspect Ratio Inputs */}
      {activeTransforms.includes("aspectratio") && (
        <div className="space-y-2">
          <div className="flex gap-2">
            <Button
              type="button"
              variant={
                aspectWidth === 16 && aspectHeight === 9
                  ? "secondary"
                  : "outline"
              }
              size="sm"
              className="flex-1"
              onClick={() => {
                setAspectWidth(16);
                setAspectHeight(9);
              }}
            >
              16:9
            </Button>
            <Button
              type="button"
              variant={
                aspectWidth === 4 && aspectHeight === 3
                  ? "secondary"
                  : "outline"
              }
              size="sm"
              className="flex-1"
              onClick={() => {
                setAspectWidth(4);
                setAspectHeight(3);
              }}
            >
              4:3
            </Button>
            <Button
              type="button"
              variant={
                aspectWidth === 1 && aspectHeight === 1
                  ? "secondary"
                  : "outline"
              }
              size="sm"
              className="flex-1"
              onClick={() => {
                setAspectWidth(1);
                setAspectHeight(1);
              }}
            >
              1:1
            </Button>
          </div>
        </div>
      )}

      {/* Apply Transformations Button */}
      {activeTransforms.length > 0 && (
        <Button
          type="button"
          className="w-full"
          onClick={applyTransformations}
          disabled={!baseImageKitUrl || loading || transformLoading}
        >
          {transformLoading && <Loader2Icon className="animate-spin" />}
          Apply Changes
        </Button>
      )}
      {activeTransforms.length > 0 && (
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={resetToOriginal}
        disabled={!baseImageKitUrl}
      >
        Reset to Original
      </Button>)}

      {/* Border Radius */}
      <div>
        <label className="text-sm">Border Radius</label>
        <Input
          type="text"
          value={borderRadius}
          onChange={(e) => setBorderRadius(e.target.value)}
          placeholder="e.g. 8px or 50%"
          className="mt-1"
        />
      </div>
    </div>
  );
}

export default ImageSettingSection;
