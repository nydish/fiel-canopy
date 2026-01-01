
"use client";

import { MessageSquare, BrainCircuit, Copy, Share2, Heart } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, runTransaction, serverTimestamp, writeBatch } from "firebase/firestore";
import { useState } from "react";
import { CommentSheet } from "@/components/comment-sheet";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";


export function PostCard({ post }: { post: any }) {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isCommentSheetOpen, setIsCommentSheetOpen] = useState(false);

    // Like state management
    const likeRef = useMemoFirebase(() => {
        if (!firestore || !user || !post) return null;
        return doc(firestore, `posts/${post.id}/likes`, user.uid);
    }, [firestore, user, post]);
    const { data: like, isLoading: isLikeLoading } = useDoc(likeRef);
    const hasLiked = !!like;

    const handleLike = async () => {
        if (!user || !firestore) {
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

        const postRef = doc(firestore, "posts", post.id);
        const userLikeRef = doc(firestore, `posts/${post.id}/likes`, user.uid);
        const userLikedPostRef = doc(firestore, `users/${user.uid}/likedPosts`, post.id);

        try {
            await runTransaction(firestore, async (transaction) => {
                const postDoc = await transaction.get(postRef);
                if (!postDoc.exists()) {
                    throw "Post does not exist!";
                }

                const currentLikeCount = postDoc.data().likeCount || 0;

                if (hasLiked) {
                    // Unlike
                    transaction.delete(userLikeRef);
                    transaction.delete(userLikedPostRef); // Remove from user's liked posts
                    transaction.update(postRef, { likeCount: Math.max(0, currentLikeCount - 1) });
                } else {
                    // Like
                    transaction.set(userLikeRef, { 
                        userId: user.uid,
                        postId: post.id,
                        createdAt: serverTimestamp()
                    });
                     // Add to user's liked posts
                    transaction.set(userLikedPostRef, { ...post, likedAt: serverTimestamp() });
                    transaction.update(postRef, { likeCount: currentLikeCount + 1 });
                }
            });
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
            // Always copy to clipboard as a reliable fallback
            await navigator.clipboard.writeText(shareText);

            if (navigator.share) {
                await navigator.share({
                    title: "Check out this advice from SheSays!",
                    text: shareText,
                });
            } else {
                // If navigator.share is not available, the text is already in the clipboard.
                toast({ title: "Copied to Clipboard!", description: "Share functionality is not supported on this browser." });
            }
        } catch (error) {
             // This can happen if the user dismisses the share dialog, etc.
            console.info('Share action was cancelled or failed', error);
             // Still, let them know it was copied.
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
