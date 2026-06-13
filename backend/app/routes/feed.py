from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from app.db import get_db
from app.models.user import User
from app.models.post import Post
from app.models.like import Like
from app.models.comment import Comment
from app.models.follow import Follow
from app.schemas.post_schema import PostResponse, PostListResponse
from app.utils.auth import get_current_user

router = APIRouter()

@router.get("/feed", response_model=PostListResponse)
async def get_feed(
    cursor: str | None = Query(None),
    limit: int = Query(10, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    follow_ids = (
        await db.execute(select(Follow.followee_id).where(Follow.follower_id == current_user.id))
    ).scalars().all()
    feed_ids = list(follow_ids) + [current_user.id]
    query = select(Post).where(Post.user_id.in_(feed_ids)).order_by(Post.created_at.desc()).limit(limit + 1)
    if cursor:
        query = query.where(Post.created_at < cursor)
    result = await db.execute(query)
    posts = result.scalars().all()
    has_more = len(posts) > limit
    if has_more:
        posts = posts[:limit]
    post_responses = []
    for post in posts:
        like_count = (await db.execute(select(func.count(Like.id)).where(Like.post_id == post.id))).scalar() or 0
        comment_count = (await db.execute(select(func.count(Comment.id)).where(Comment.post_id == post.id))).scalar() or 0
        is_liked = (await db.execute(select(Like).where(Like.post_id == post.id, Like.user_id == current_user.id))).scalar_one_or_none() is not None
        post_responses.append(PostResponse(
            id=post.id, user_id=post.user_id, image_url=post.image_url,
            caption=post.caption, width=post.width, height=post.height,
            like_count=like_count, comment_count=comment_count,
            is_liked=is_liked, created_at=post.created_at,
        ))
    return PostListResponse(posts=post_responses, next_cursor=posts[-1].created_at.isoformat() if has_more else None)

@router.get("/explore", response_model=PostListResponse)
async def explore(
    cursor: str | None = Query(None),
    limit: int = Query(20, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(Post).order_by(Post.created_at.desc()).limit(limit + 1)
    if cursor:
        query = query.where(Post.created_at < cursor)
    result = await db.execute(query)
    posts = result.scalars().all()
    has_more = len(posts) > limit
    if has_more:
        posts = posts[:limit]
    post_responses = []
    for post in posts:
        like_count = (await db.execute(select(func.count(Like.id)).where(Like.post_id == post.id))).scalar() or 0
        comment_count = (await db.execute(select(func.count(Comment.id)).where(Comment.post_id == post.id))).scalar() or 0
        is_liked = (await db.execute(select(Like).where(Like.post_id == post.id, Like.user_id == current_user.id))).scalar_one_or_none() is not None
        post_responses.append(PostResponse(
            id=post.id, user_id=post.user_id, image_url=post.image_url,
            caption=post.caption, width=post.width, height=post.height,
            like_count=like_count, comment_count=comment_count,
            is_liked=is_liked, created_at=post.created_at,
        ))
    return PostListResponse(posts=post_responses, next_cursor=posts[-1].created_at.isoformat() if has_more else None)
