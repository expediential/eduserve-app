type GoogleProfile = { sub?: unknown; email?: unknown; email_verified?: unknown; hd?: unknown };

// Used only for displaying the account on this device. Server resources verify their own credentials.
export function campusProfileEmail(profile: GoogleProfile | null, selectedSubject: string): string {
  const domains = ['karunya.edu.in', 'karunya.edu'];
  if (!profile || !selectedSubject || profile.sub !== selectedSubject || (profile.email_verified !== true && profile.email_verified !== 'true') ||
      typeof profile.email !== 'string' || !profile.email.trim() || typeof profile.hd !== 'string' ||
      !domains.includes(profile.hd.toLowerCase())) {
    throw new Error('Choose your university-managed Google account.');
  }
  return profile.email;
}
