const CLOUD_NAME = "dmdoihdah";
const UPLOAD_PRESET = "helmet_legends_unsigned";

// --- GARDE-FOUS CÔTÉ CLIENT (Phase 11.2) ---
// L'upload Cloudinary est non signé : rien n'empêchait jusqu'ici
// d'envoyer un fichier d'un type ou d'une taille arbitraire. Ceci ne
// remplace pas une vraie restriction côté Cloudinary (preset, à
// configurer dans son dashboard — hors de ce qui est modifiable depuis
// le code), mais évite l'envoi évident de fichiers invalides depuis
// l'app elle-même.
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
const MAX_SIZE_BYTES = 15 * 1024 * 1024; // 15 Mo — large pour une photo de téléphone, pas pour un fichier arbitraire

export const uploadToCloudinary = async (file) => {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(
      `Type de fichier non autorisé (${file.type || "inconnu"}). Formats acceptés : JPEG, PNG, WebP, HEIC.`
    );
  }
  if (file.size > MAX_SIZE_BYTES) {
    throw new Error(
      `Fichier trop volumineux (${(file.size / 1024 / 1024).toFixed(1)} Mo, max 15 Mo).`
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: formData }
  );
  const data = await res.json();
  if (!data.secure_url) throw new Error("Upload échoué");
  return data.secure_url;
};
