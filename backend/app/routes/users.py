from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, and_
from app.db import get_db
from app.models.user import User
from app.models.post import Post
from app.models.like import Like
from app.models.comment import Comment
from app.models.follow import Follow
from app.schemas.user_schema import UserProfileResponse, UserSearchResult
from app.schemas.post_schema import PostResponse
from app.utils.auth import get_current_user

router = APIRouter()

@router.get("/users/{username}", response_model=UserProfileResponse)
async def get_profile(
    username: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.username == username))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    post_count = (await db.execute(select(func.count(Post.id)).where(Post.user_id == user.id))).scalar() or 0
    follower_count = (await db.execute(select(func.count(Follow.id)).where(Follow.followee_id == user.id))).scalar() or 0
    following_count = (await db.execute(select(func.count(Follow.id)).where(Follow.follower_id == user.id))).scalar() or 0
    is_following = (await db.execute(select(Follow).where(Follow.follower_id == current_user.id, Follow.followee_id == user.id))).scalar_one_or_none() is not None
    return UserProfileResponse(
        id=user.id, username=user.username, display_name=user.display_name,
        bio=user.bio, avatar_url=user.avatar_url, is_private=user.is_private,
        post_count=post_count, follower_count=follower_count, following_count=following_count,
        is_following=is_following, is_self=user.id == current_user.id, created_at=user.created_at,
    )

@router.get("/users/{username}/posts")
async def get_user_posts(
    username: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_result = await db.execute(select(User).where(User.username == username))
    user = user_result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    result = await db.execute(select(Post).where(Post.user_id == user.id).order_by(Post.created_at.desc()))
    posts = result.scalars().all()
    post_responses = []
    for post in posts:
        like_count = (await db.execute(select(func.count(Like.id)).where(Like.post_id == post.id))).scalar() or 0
        is_liked = (await db.execute(select(Like).where(Like.post_id == post.id, Like.user_id == current_user.id))).scalar_one_or_none() is not None
        post_responses.append(PostResponse(
            id=post.id, user_id=post.user_id, image_url=post.image_url,
            caption=post.caption, width=post.width, height=post.height,
            like_count=like_count, comment_count=0, is_liked=is_liked, created_at=post.created_at,
        ))
    return post_responses

@router.post("/users/{username}/follow", status_code=status.HTTP_204_NO_CONTENT)
async def follow_user(
    username: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.username == username))
    target = result.scalar_one_or_none()
    if not target or target.id == current_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid follow")
    existing = await db.execute(select(Follow).where(Follow.follower_id == current_user.id, Follow.followee_id == target.id))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Already following")
    db.add(Follow(follower_id=current_user.id, followee_id=target.id))
    await db.commit()

@router.delete("/users/{username}/follow", status_code=status.HTTP_204_NO_CONTENT)
async def unfollow_user(
    username: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.username == username))
    target = result.scalar_one_or_none()
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    from sqlalchemy import delete as sql_delete
    await db.execute(sql_delete(Follow).where(Follow.follower_id == current_user.id, Follow.followee_id == target.id))
    await db.commit()

@router.get("/search")
async def search_users(
    q: str = Query(min_length=1, max_length=50),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    pattern = f"%{q}%"
    result = await db.execute(
        select(User).where(or_(User.username.ilike(pattern), User.display_name.ilike(pattern))).limit(20)
    )
    users = result.scalars().all()
    return [UserSearchResult(id=u.id, username=u.username, display_name=u.display_name, avatar_url=u.avatar_url) for u in users]
