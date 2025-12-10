

export interface AllReel {
    status:  string;
    message: string;
    reels:   Reels[];
}

export interface Reels {
    reel_id:        string;
    user_id:        string;
    title:         string;
    description:   string;
    video:         Video[];
    location:      string;
    created_at:     Date;
    is_likes:       string;
    total_likes:    number;
    total_comments: number;
    total_view: number;
    bookmark:      string;
    comment:       Comment[];
    profile_image:  string;
    username:      string;
}

export interface Video {
    reel_image_id:        number;
    reel_video:          string;
    type:               string;
    reel_video_thumbnail: string;
}

export interface Comment {
    id: number;
    user_id: number;
    reel_id: number;
    text: string;
    date: string;
    created_at: string;
    updated_at: string;
}
