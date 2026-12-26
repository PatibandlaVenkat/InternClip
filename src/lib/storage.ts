import { defaultProfile, type StudentProfile } from "./profile";

const PROFILE_KEY = "internclip.profile";

function hasChromeStorage() {
  return typeof chrome !== "undefined" && Boolean(chrome.storage?.local);
}

export async function loadProfile(): Promise<StudentProfile> {
  if (hasChromeStorage()) {
    const result = await chrome.storage.local.get(PROFILE_KEY);
    const saved = result[PROFILE_KEY] as StudentProfile | undefined;
    return saved ? { ...defaultProfile, ...saved } : defaultProfile;
  }

  const raw = localStorage.getItem(PROFILE_KEY);
  if (!raw) return defaultProfile;

  try {
    return { ...defaultProfile, ...(JSON.parse(raw) as StudentProfile) };
  } catch {
    return defaultProfile;
  }
}

export async function saveProfile(profile: StudentProfile): Promise<void> {
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [PROFILE_KEY]: profile });
    return;
  }

  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}
