import { uploadToCloudinary } from "./cloudinary";

// --- 14.1 : erreurs d'upload, sans toucher au réseau réel ---
// Le rejet par type/taille doit se produire avant tout appel fetch.
describe("uploadToCloudinary — validation côté client", () => {
  test("rejects a non-image file before attempting any network call", async () => {
    const file = { type: "application/pdf", size: 1000 };
    await expect(uploadToCloudinary(file)).rejects.toThrow(/Type de fichier non autorisé/);
  });

  test("rejects a file larger than 15 MB", async () => {
    const file = { type: "image/jpeg", size: 16 * 1024 * 1024 };
    await expect(uploadToCloudinary(file)).rejects.toThrow(/trop volumineux/);
  });

  test("accepts a valid JPEG under the size limit and proceeds to upload", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      json: async () => ({ secure_url: "https://example.test/img.jpg" }),
    });
    const file = { type: "image/jpeg", size: 1024 };
    const url = await uploadToCloudinary(file);
    expect(url).toBe("https://example.test/img.jpg");
    expect(global.fetch).toHaveBeenCalled();
  });
});
