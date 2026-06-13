from datetime import datetime
from pydantic import BaseModel, ConfigDict

class PostResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    user_id: str
    image_url: str
    caption: str | None
    width: int
    height: int
    like_count: int = 0
    comment_count: int = 0
    is_liked: bool = False
    created_at: datetime

class PostListResponse(BaseModel):
    posts: list[PostResponse]
    next_cursor: str | None
