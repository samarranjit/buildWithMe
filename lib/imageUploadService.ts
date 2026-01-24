import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "./firebase";

/**
 * Uploads an image for a progress update to Firebase Storage
 * @param userId - The user uploading the image
 * @param updateId - The update this image belongs to (use a temporary ID if creating a new update)
 * @param imageUri - The local URI of the image to upload
 * @returns The download URL of the uploaded image
 */
export async function uploadProgressImage(
  userId: string,
  updateId: string,
  imageUri: string,
): Promise<string> {
  // Convert URI to blob
  const response = await fetch(imageUri);
  const blob = await response.blob();

  // Create storage reference with timestamp to ensure uniqueness
  const filename = `${Date.now()}.jpg`;
  const storageRef = ref(
    storage,
    `progress-images/${userId}/${updateId}/${filename}`,
  );

  // Upload the blob
  await uploadBytes(storageRef, blob);

  // Get and return the download URL
  return getDownloadURL(storageRef);
}

/**
 * Uploads multiple images for a progress update
 * @param userId - The user uploading the images
 * @param updateId - The update these images belong to
 * @param imageUris - Array of local URIs to upload
 * @returns Array of download URLs
 */
export async function uploadProgressImages(
  userId: string,
  updateId: string,
  imageUris: string[],
): Promise<string[]> {
  const uploadPromises = imageUris.map((uri, index) =>
    uploadProgressImage(userId, `${updateId}-${index}`, uri),
  );

  return Promise.all(uploadPromises);
}

/**
 * Generates a temporary ID for use before the update is created
 * This allows uploading images before the Firestore document exists
 */
export function generateTempUpdateId(): string {
  return `temp-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
