
"use client";

import { MessageSquare, BrainCircuit, Copy, Share2, Heart } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useUser } from "@/firebase";

export function PostCard({ post }: { post: any }) {
    const { user } = useUser();

    // Dummy handlers for now
    const handleLike = () => console.log("Like clicked");
    const handleComment = () => console.log("Comment clicked");
    const handleCopy = () => navigator.clipboard.writeText(post.suggestedResponse);
    const handleShare = () => navigator.share({ title: "Check out this advice from SheSays!", text: `She said: "${post.messageText}"\n\nTry saying this: "${post.suggestedResponse}"`});

    return (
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
                    <p className="text-secondary-foreground flex-1">{post.suggestedResponse}</p>
                    <div className="flex flex-col gap-1 shrink-0">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCopy}>
                            <Copy className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleShare}>
                            <Share2 className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>

            <div className="mt-6 flex items-center gap-4 text-muted-foreground">
                 <Button variant="ghost" size="sm" className="flex items-center gap-2" onClick={handleLike}>
                    <Heart className="h-4 w-4" />
                    <span>{post.likeCount || 0} Likes</span>
                </Button>
                <Button variant="ghost" size="sm" className="flex items-center gap-2" onClick={handleComment}>
                    <MessageSquare className="h-4 w-4" />
                    <span>{post.commentCount || 0} Comments</span>
                </Button>
            </div>
        </div>
    );
}
