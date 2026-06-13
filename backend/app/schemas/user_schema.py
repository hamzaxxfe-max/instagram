from datetime import datetime
from pydantic import BaseModel, ConfigDict

class UserProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    username: str
    display_name: str | None
    bio: str | None
    avatar_url: str | None
    is_private: bool
    post_count: int = 0
    follower_count: int = 0
    following_count: int = 0
    is_following: bool = False
    is_self: bool = False
    created_at: datetime

class UserSearchResult(BaseModel):
    id: str
    username: str
    display_name: str | None
    avatar_url: str | None
