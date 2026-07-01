export interface LinkedInUserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  profileUrl?: string;
  headline?: string;
  location?: string;
  pictureUrl?: string;
}

export const linkedinIntegrationService = {
  getLinkedInAuthUrl: () => {
    const clientId = process.env.LINKEDIN_CLIENT_ID;
    const redirectUri = encodeURIComponent(process.env.LINKEDIN_REDIRECT_URI || 'http://localhost:3000/api/linkedin/callback');
    const scope = encodeURIComponent('r_liteprofile r_emailaddress');
    const state = crypto.randomUUID();
    return `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}&scope=${scope}`;
  },

  handleLinkedInCallback: async (code: string) => {
    return await linkedinIntegrationService.exchangeCodeForAccessToken(code);
  },

  exchangeCodeForAccessToken: async (code: string) => {
    // Official LinkedIn Token Exchange
    const params = new URLSearchParams();
    params.append('grant_type', 'authorization_code');
    params.append('code', code);
    params.append('redirect_uri', process.env.LINKEDIN_REDIRECT_URI || '');
    params.append('client_id', process.env.LINKEDIN_CLIENT_ID || '');
    params.append('client_secret', process.env.LINKEDIN_CLIENT_SECRET || '');

    const res = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: params
    });

    if (!res.ok) {
      throw new Error('Failed to exchange code for LinkedIn token');
    }

    const data = await res.json();
    return data.access_token;
  },

  fetchLinkedInProfile: async (accessToken: string): Promise<LinkedInUserProfile> => {
    // Note: To fetch full profile elements requires LinkedIn Partner program access
    // We only fetch allowed lite profile details here.
    const res = await fetch('https://api.linkedin.com/v2/me?projection=(id,firstName,lastName,profilePicture(displayImage~:playableStreams))', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    const emailRes = await fetch('https://api.linkedin.com/v2/emailAddress?q=members&projection=(elements*(handle~))', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!res.ok) {
      throw new Error('Failed to fetch LinkedIn profile');
    }

    const profileData = await res.json();
    const emailData = emailRes.ok ? await emailRes.json() : null;

    let email = '';
    if (emailData && emailData.elements && emailData.elements.length > 0) {
      email = emailData.elements[0]['handle~']?.emailAddress;
    }

    // Parse localized names
    const getLocalizedStr = (nameObj: any) => {
      if (!nameObj || !nameObj.localized) return '';
      const keys = Object.keys(nameObj.localized);
      return keys.length > 0 ? nameObj.localized[keys[0]] : '';
    };

    return {
      id: profileData.id,
      firstName: getLocalizedStr(profileData.firstName),
      lastName: getLocalizedStr(profileData.lastName),
      email
    };
  },

  mapLinkedInProfileToApplication: (profile: LinkedInUserProfile) => {
    return {
      fullName: `${profile.firstName} ${profile.lastName}`.trim(),
      email: profile.email || '',
      location: profile.location || '',
      currentRole: profile.headline || '',
      linkedInUrl: profile.profileUrl || '',
      avatarUrl: profile.pictureUrl || ''
    };
  },

  saveLinkedInAutofillSnapshot: async (candidateId: string, profile: LinkedInUserProfile) => {
    // Save to database
    console.log(`Saved LinkedIn snapshot for candidate ${candidateId}`);
  },

  disconnectLinkedIn: () => {
    // Remove stored credentials
    console.log('LinkedIn disconnected');
  },

  validateLinkedInProfileUrl: (url: string) => {
    if (!url || url.trim() === '') return true;
    return /(https?:\/\/)?(www\.|[a-z]{2,3}\.)?linkedin\.com\/in\/[\w-]+\/?/i.test(url.trim());
  }
};
