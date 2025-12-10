export interface MyHighlight 
{
    status: string,
    message: string,
    story_hightlight: StoryHightlight[]
}

export interface StoryHightlight 
{
    highlight_id: string,
    story_id: string,
    title: string,
    cover_pic: string,
    created_at: string,
    url: string,
    type: string
}
