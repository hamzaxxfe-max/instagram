from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, delete
from app.db import get_db
from app.models.user import User
from app.models.post import Post
from app.models.like import Like
from app.models.comment import Comment
from app.schemas.post_schema import PostResponse
from app.utils.auth import get_current_user
from app.utils.image import save_upload
import math

router = APIRouter()

@router.post("/posts", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
async def create_post(
    file: UploadFile = File(...),
    caption: str = Form(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    filename = await save_upload(file)
    from PIL import Image
    from pathlib import Path
    img = Image.open(Path("uploads") / filename)
    post = Post(user_id=current_user.id, image_url=f"/uploads/{filename}", caption=caption, width=img.width, height=img.height)
    db.add(post)
    await db.commit()
    await db.refresh(post)
    return PostResponse(
        id=post.id, user_id=post.user_id, image_url=post.image_url,
        caption=post.caption, width=post.width, height=post.height,
        like_count=0, comment_count=0, is_liked=False, created_at=post.created_at,
    )

@router.get("/posts/{post_id}", response_model=PostResponse)
async def get_post(
    post_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Post).where(Post.id == post_id))
    post = result.scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    like_count = (await db.execute(select(func.count(Like.id)).where(Like.post_id == post_id))).scalar() or 0
    comment_count = (await db.execute(select(func.count(Comment.id)).where(Comment.post_id == post_id))).scalar() or 0
    is_liked = (await db.execute(select(Like).where(Like.post_id == post_id, Like.user_id == current_user.id))).scalar_one_or_none() is not None
    return PostResponse(
        id=post.id, user_id=post.user_id, image_url=post.image_url,
        caption=post.caption, width=post.width, height=post.height,
        like_count=like_count, comment_count=comment_count,
        is_liked=is_liked, created_at=post.created_at,
    )

@router.delete("/posts/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_post(
    post_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Post).where(Post.id == post_id, Post.user_id == current_user.id))
    post = result.scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found or not yours")
    await db.delete(post)
    await db.commit()

@router.post("/posts/{post_id}/like", status_code=status.HTTP_204_NO_CONTENT)
async def like_post(
    post_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    existing = await db.execute(select(Like).where(Like.post_id == post_id, Like.user_id == current_user.id))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Already liked")
    db.add(Like(user_id=current_user.id, post_id=post_id))
    await db.commit()

@router.delete("/posts/{post_id}/like", status_code=status.HTTP_204_NO_CONTENT)
async def unlike_post(
    post_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await db.execute(delete(Like).where(Like.post_id == post_id, Like.user_id == current_user.id))
    await db.commit()
