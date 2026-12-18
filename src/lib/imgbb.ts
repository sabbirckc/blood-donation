export async function uploadAvatarToImgBB(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  if (apiKey && apiKey.trim()) {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey.trim())}`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error("Image upload to ImgBB failed. Please try again.");
    }

    const result = (await response.json()) as {
      success?: boolean;
      data?: { display_url?: string; url?: string };
    };

    const uploadedUrl = result.data?.display_url || result.data?.url;
    if (!result.success || !uploadedUrl) {
      throw new Error("ImgBB did not return a valid image URL.");
    }

    return uploadedUrl;
  }

  // Graceful fallback when NEXT_PUBLIC_IMGBB_API_KEY is not configured yet
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read selected image file."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}
