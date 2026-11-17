export interface user {
    id: string;
    username: string;
    bio: string;
    profilePictureUrl: string;
    privacyLikes: boolean;
    privacySubs: boolean;
    createdAt: string;
}

export interface uploadUrlResponse {
    uploadUrl: string;
    filename: string;
}