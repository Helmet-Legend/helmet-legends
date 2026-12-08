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

// --- UPLOAD DÉDIÉ AUX CONTRIBUTIONS LOT SEARCH V5 ---
// Préfixe isolé `lot-submissions/<submissionId>/...` : strictement séparé
// du dossier des photos de casques déjà publiées (aucune collision
// possible, aucune suppression de ce préfixe ne peut jamais toucher un
// média de casque publié — voir LOT_SEARCH_V5_RLS_DESIGN.md §4).
// Types acceptés restreints à ceux admis par la contrainte SQL
// lot_submission_media.mime_type (jpeg/png/webp, pas de HEIC).
const SUBMISSION_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const uploadSubmissionMedia = async (file, submissionId) => {
  if (!SUBMISSION_ALLOWED_TYPES.includes(file.type)) {
    throw new Error(
      `Type de fichier non autorisé (${file.type || "inconnu"}). Formats acceptés : JPEG, PNG, WebP.`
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
  formData.append("folder", `lot-submissions/${submissionId}`);
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: formData }
  );
  const data = await res.json();
  if (!data.secure_url) throw new Error("Upload échoué");
  return { secureUrl: data.secure_url, publicId: data.public_id, mimeType: file.type, sizeBytes: file.size };
};
