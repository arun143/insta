export interface HashtagList {
    response_code: string,
    status:string,
    hashtags: string[]; 
}

export interface HashtagSearch 
{
    response_code : string;
    message: string;
    tag_users: hashtagList[]
}

export interface hashtagList
{
    id:string;
    text:string;
    created_at:string;
    post_hashtag_count:number;
    reel_hashtag_count:number;
    total_hashtag_count:number;
}

// Trending Hashtag
export interface TrendingHashtag
{
    response_code : string,
    message: string,
    tag_users : trendingHashtag[]
}

export interface trendingHashtag 
{
    id:string;
    text:string;
    total_hashtag_count:number
}
