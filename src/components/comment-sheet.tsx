
'use client';

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useUser, useDatabase, useList, useMemoFirebase } from "@/firebase";
import { ref, push, serverTimestamp, query, orderByChild, runTransaction, increment } from "firebase/database";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from 'date-fns';
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

interface CommentSheetProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    postId: string;
    postOwnerId: string;
    originalPost: any;
}

function CommentSkeleton() {
    return (
        <div className="flex gap-3 py-4">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
                <div className="flex items-baseline gap-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16" />
                </div>
                <Skeleton className="h-4 w-full" />
                 <Skeleton className="h-4 w-4/5" />
            </div>
        </div>
    )
}

export function CommentSheet({ isOpen, onOpenChange, postId, originalPost }: CommentSheetProps) {
    const { user } = useUser();
    const db = useDatabase();
    const { toast } = useToast();
    const [commentText, setCommentText] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const commentsQuery = useMemoFirebase(() => {
        if (!db || !postId) return null;
        return query(ref(db, `posts/${postId}/comments`), orderByChild("createdAt"));
    }, [db, postId]);

    const { data: comments, isLoading: commentsLoading } = useList(commentsQuery);
    
    const handlePostComment = async () => {
        if (!user || !db || !postId) return;
        if (!commentText.trim()) return;

        setIsSubmitting(true);

        const postRef = ref(db, `posts/${postId}`);
        const userCommentsRef = ref(db, `users/${user.uid}/comments`);
        const commentsRef = ref(db, `posts/${postId}/comments`);
        
        const newCommentRef = push(commentsRef);
        const newCommentId = newCommentRef.key;

        if (!newCommentId) {
            toast({ variant: "destructive", title: "Error", description: "Failed to create comment ID." });
            setIsSubmitting(false);
            return;
        }
        
        const newCommentData = {
            id: newCommentId,
            userId: user.uid,
            username: user.displayName || "Anonymous",
            avatarUrl: user.photoURL || "",
            text: commentText,
            createdAt: serverTimestamp(),
            postId: postId,
        };

        const userCommentData = {
            ...newCommentData,
            postMessageText: originalPost.messageText,
        };
        
        try {
            // Update comment count on post
            await runTransaction(postRef, (post) => {
                if (post) {
                    post.commentCount = (post.commentCount || 0) + 1;
                }
                return post;
            });
            
            // Set the comment data
            await push(commentsRef, newCommentData);
            await push(userCommentsRef, userCommentData);


            setCommentText(""); // Clear the textarea
        } catch (error) {
            console.error("Error posting comment:", error);
            // Revert the comment count if setting comment fails
            await runTransaction(postRef, (post) => {
                if (post) {
                    post.commentCount = Math.max(0, (post.commentCount || 0) - 1);
                }
                return post;
            });

            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to post comment. Please try again."
            })
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent className="flex flex-col">
                <SheetHeader className="px-6 pt-6">
                    <SheetTitle>Comments</SheetTitle>
                    <SheetDescription>
                        Read what others have to say and share your own thoughts.
                    </SheetDescription>
                </SheetHeader>
                <ScrollArea className="flex-1 px-6 py-4">
                    <div className="space-y-4">
                        {commentsLoading ? (
                            <>
                                <CommentSkeleton />
                                <CommentSkeleton />
                                <CommentSkeleton />
                            </>
                        ) : comments && comments.length > 0 ? (
                           comments.map(comment => (
                                <div key={comment.id} className="flex gap-3 py-4 border-b border-border last:border-b-0">
                                    <Avatar className="h-10 w-10">
                                        <AvatarImage src={comment.avatarUrl} />
                                        <AvatarFallback>{comment.username.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <div className="flex items-baseline gap-2 text-sm">
                                            <p className="font-semibold">{comment.username}</p>
                                            <p className="text-muted-foreground text-xs">
                                                {comment.createdAt ? formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true }) : 'just now'}
                                            </p>
                                        </div>
                                        <p className="text-foreground mt-1">{comment.text}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center text-muted-foreground py-10">
                                <p>No comments yet. Be the first to share your thoughts!</p>
                            </div>
                        )}
                    </div>
                </ScrollArea>
                 {user && (
                    <div className="px-6 py-4 border-t bg-background">
                        <div className="flex items-start gap-3">
                             <Avatar className="h-10 w-10">
                                <AvatarImage src={user.photoURL || undefined} />
                                <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 space-y-2">
                                <Textarea 
                                    placeholder="Add a comment..."
                                    value={commentText}
                                    onChange={(e) => setCommentText(e.target.value)}
                                    className="min-h-[60px]"
                                />
                                <div className="flex justify-end">
                                    <Button 
                                        onClick={handlePostComment}
                                        disabled={isSubmitting || !commentText.trim()}
                                    >
                                        {isSubmitting ? "Posting..." : "Post Comment"}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    )
}
