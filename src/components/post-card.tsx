
"use client";

import { MessageSquare, BrainCircuit, Copy, Share2, Heart } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useUser, useDatabase, useObject, useMemoFirebase } from "@/firebase";
import { ref, runTransaction, serverTimestamp, set, remove } from "firebase/database";
import { useState } from "react";
import { CommentSheet } from "@/components/comment-sheet";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";


export function PostCard({ post }: { post: any }) {
    const { user } = useUser();
    const db = useDatabase();
    const { toast } = useToast();
    const [isCommentSheetOpen, setIsCommentSheetOpen] = useState(false);

    // Like state management
    const likeRef = useMemoFirebase(() => {
        if (!db || !user || !post) return null;
        return ref(db, `posts/${post.id}/likes/${user.uid}`);
    }, [db, user, post]);
    
    const { data: like, isLoading: isLikeLoading } = useObject(likeRef);
    const hasLiked = !!like;

    const handleLike = async () => {
        if (!user || !db) {
            toast({
                variant: "destructive",
                title: "Not Signed In",
                description: "You must be signed in to like a post.",
            });
            return;
        };
        if (!post.id) {
            console.error("Post ID is missing.");
            return;
        }

        const postRef = ref(db, `posts/${post.id}`);
        const userLikeRef = ref(db, `posts/${post.id}/likes/${user.uid}`);
        const userLikedPostRef = ref(db, `users/${user.uid}/likedPosts/${post.id}`);

        try {
            await runTransaction(postRef, (currentData) => {
                if (currentData) {
                    if (currentData.likes && currentData.likes[user.uid]) {
                        // Unlike
                        currentData.likeCount--;
                        currentData.likes[user.uid] = null;
                    } else {
                        // Like
                        currentData.likeCount++;
                        if (!currentData.likes) {
                            currentData.likes = {};
                        }
                        currentData.likes[user.uid] = true;
                    }
                }
                return currentData;
            });
            
            if (hasLiked) {
                await remove(userLikedPostRef);
            } else {
                await set(userLikedPostRef, { ...post, likedAt: serverTimestamp() });
            }

        } catch (error) {
            console.error("Error liking/unliking post:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Could not update your like. Please try again.",
            });
        }
    };
    
    const handleComment = () => {
        if (!user) {
            toast({
                variant: "destructive",
                title: "Not Signed In",
                description: "You must be signed in to comment on a post.",
            });
            return;
        };
        setIsCommentSheetOpen(true);
    }
    const handleCopy = () => {
        navigator.clipboard.writeText(post.suggestedResponse);
        toast({ title: "Copied to Clipboard!" });
    }
    
    const handleShare = async () => {
        const shareText = `She said: "${post.messageText}"\n\nTry saying this: "${post.suggestedResponse}"`;
        
        try {
            await navigator.clipboard.writeText(shareText);

            if (navigator.share) {
                await navigator.share({
                    title: "Check out this advice from SheSays!",
                    text: shareText,
                });
            } else {
                toast({ title: "Copied to Clipboard!", description: "Share functionality is not supported on this browser." });
            }
        } catch (error) {
            console.info('Share action was cancelled or failed', error);
            toast({ title: "Copied to Clipboard!" });
        }
    };


    return (
        <>
            <div className="bg-card border border-border p-6 animate-in fade-in-50">
                <div className="flex items-start gap-4 mb-6">
                    <Avatar className="h-10 w-10">
                        <AvatarImage src={post.avatarUrl} alt={post.username} />
                        <AvatarFallback>{post.username?.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-bold">{post.username}</p>
                        <div className="flex items-start gap-2 mt-2 text-muted-foreground">
                            <MessageSquare className="h-5 w-5 mt-0.5 shrink-0" />
                            <p className="italic">"{post.messageText}"</p>
                        </div>
                    </div>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <h3 className="flex items-center gap-2 font-semibold text-lg mb-2">
                            What She Really Means...
                        </h3>
                        <p className="text-muted-foreground leading-relaxed">{post.interpretation}</p>
                    </div>
                </div>

                <div className="mt-6">
                    <h3 className="flex items-center gap-2 font-semibold text-lg mb-3">
                        <BrainCircuit className="h-5 w-5 text-primary" />
                        Try Saying This...
                    </h3>
                    <div className="bg-secondary p-4 flex items-start justify-between gap-4">
                        <p className="text-white flex-1">{post.suggestedResponse}</p>
                        <div className="flex flex-col gap-1 shrink-0">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCopy}>
                                <Copy className="h-4 w-4" />
                            </Button>
                            {typeof navigator.share !== 'undefined' && (
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleShare}>
                                    <Share2 className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex items-center gap-4 text-muted-foreground">
                    <Button variant="ghost" size="sm" className="flex items-center gap-2" onClick={handleLike} disabled={isLikeLoading}>
                        <Heart className={cn("h-4 w-4", hasLiked && "fill-red-500 text-red-500")} />
                        <span>{post.likeCount || 0} Likes</span>
                    </Button>
                    <Button variant="ghost" size="sm" className="flex items-center gap-2" onClick={handleComment}>
                        <MessageSquare className="h-4 w-4" />
                        <span>{post.commentCount || 0} Comments</span>
                    </Button>
                </div>
            </div>
            {user && (
                 <CommentSheet 
                    isOpen={isCommentSheetOpen} 
                    onOpenChange={setIsCommentSheetOpen}
                    postId={post.id}
                    postOwnerId={post.userId}
                    originalPost={post}
                />
            )}
        </>
    );
}
