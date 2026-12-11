type WorkerProfileTrustInput = {
  profilePhotoUrl?: string | null;
  location?: string | null;
  skills?: string[];
  experienceYears?: number | null;
  expectedWage?: number | null;
  availability?: string | null;
  bio?: string | null;
  aadhaarVerified?: boolean;
  phoneVerified?: boolean;
};

export function calculateProfileStrength(profile: WorkerProfileTrustInput) {
  let score = 0;

  if (profile.profilePhotoUrl) score += 15;
  if (profile.location) score += 10;
  if (profile.skills && profile.skills.length > 0) score += 15;
  if (profile.experienceYears && profile.experienceYears > 0) score += 15;
  if (profile.expectedWage) score += 10;
  if (profile.availability) score += 10;
  if (profile.bio) score += 10;
  if (profile.phoneVerified) score += 5;
  if (profile.aadhaarVerified) score += 10;

  return Math.min(score, 100);
}

export function calculateTrustScore(profile: WorkerProfileTrustInput) {
  let score = 20;

  if (profile.profilePhotoUrl) score += 10;
  if (profile.location) score += 10;
  if (profile.skills && profile.skills.length > 0) score += 15;
  if (profile.experienceYears && profile.experienceYears >= 1) score += 15;
  if (profile.phoneVerified) score += 10;
  if (profile.aadhaarVerified) score += 20;

  return Math.min(score, 100);
}