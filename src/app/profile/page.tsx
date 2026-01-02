

"use client";

import { useState, type ChangeEvent, useEffect } from "react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Edit, LogOut, MessageSquarePlus, User, Heart, MessageSquare } from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase, useAuth, useDoc } from "@/firebase";
import { collection, doc, updateDoc, query, orderBy } from "firebase/firestore";
import { updateProfile, signOut } from "firebase/auth";
import { v4 as uuidv4 } from 'uuid';
import { PostCard } from "@/components/post-card";
import { AnalysisSkeleton } from "@/components/analysis-skeleton";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDistanceToNow } from "date-fns";
import { updateUserContentAction, uploadAvatarAction } from "@/ai/actions";


function SheSaysLogo() {
  return (
    <div className="flex items-center gap-2">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6 text-primary"
      >
        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"></path>
        <path d="M15.8 9.2a2.5 2.5 0 0 0-3.5 0l-.3.4-.35-.3a2.42 2.42 0 1 0-3.2 3.6l3.6 3.5 3.6-3.5c1.2-1.2 1.1-2.7.2-3.7"></path>
      </svg>
      <span className="text-xl font-bold">SheSays</span>
    </div>
  );
}

function NoPostsMessage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[200px] border-2 border-dashed border-border rounded-lg p-8 text-center bg-card">
            <Link href="/" aria-label="Go to home page">
            <MessageSquarePlus className="h-12 w-12 text-muted-foreground mb-4 hover:text-primary transition-colors" />
            </Link>
            <h3 className="text-xl font-semibold text-primary-foreground">No Posts Yet</h3>
            <p className="text-muted-foreground mt-2">
            You haven't decoded any phrases yet. Go back to the <Link href="/" className="text-primary hover:underline">home page</Link> to get started!
            </p>
        </div>
    )
}

function CommentCard({ comment }: { comment: any }) {
    return (
        <Card>
            <CardHeader>
                <CardDescription>
                    Commented on a post about "{comment.postMessageText}"
                </CardDescription>
            </CardHeader>
            <CardContent>
                <blockquote className="border-l-2 pl-4 italic">
                    {comment.text}
                </blockquote>
                <p className="text-xs text-muted-foreground mt-3">
                    {comment.createdAt ? formatDistanceToNow(comment.createdAt.toDate(), { addSuffix: true }) : 'just now'}
                </p>
            </CardContent>
        </Card>
    )
}

// Helper function to convert file to Base64
const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
});

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const [formState, setFormState] = useState({
    displayName: "",
    bio: "",
    avatarPreview: "",
    avatarFile: null as File | null,
  });

  // Queries for user's data
  const userPostsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, `users/${user.uid}/posts`), orderBy('analysisTimestamp', 'desc'));
  }, [firestore, user]);

  const likedPostsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, `users/${user.uid}/likedPosts`), orderBy('likedAt', 'desc'));
  }, [firestore, user]);

  const userCommentsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, `users/${user.uid}/comments`), orderBy('createdAt', 'desc'));
  }, [firestore, user]);

  const { data: posts, isLoading: postsLoading } = useCollection(userPostsQuery);
  const { data: likedPosts, isLoading: likedPostsLoading } = useCollection(likedPostsQuery);
  const { data: comments, isLoading: commentsLoading } = useCollection(userCommentsQuery);

  // User's profile data from 'users' collection
   const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, "users", user.uid);
  }, [firestore, user]);
  const { data: userProfile } = useDoc(userProfileRef);
  
  useEffect(() => {
    if (user && userProfile) {
        setFormState(prev => ({
            ...prev,
            displayName: user.displayName || userProfile.username || "",
            bio: userProfile.bio || "",
            avatarPreview: user.photoURL || userProfile.avatarUrl || "",
            avatarFile: null,
        }));
    }
  }, [user, userProfile]);

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/');
    }
  };


  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFormState(prev => ({
        ...prev,
        avatarFile: file,
        avatarPreview: URL.createObjectURL(file),
      }));
    }
  };

  const handleSaveChanges = async () => {
     if (!user || !auth || !firestore) return;
     if (!auth.currentUser) {
        toast({ variant: "destructive", title: "Authentication Error", description: "Could not verify user. Please sign in again." });
        return;
     }

     setIsSaving(true);
     
     const userUpdateData = {
        username: formState.displayName || user.displayName || "Anonymous",
        bio: formState.bio,
        avatarUrl: user.photoURL || userProfile?.avatarUrl || "",
     };

     try {
        // 1. If there's a new avatar file, upload it via the server action
        if (formState.avatarFile) {
            toast({ title: "Uploading Avatar...", description: "Please wait while we upload your new picture." });
            
            const file = formState.avatarFile;
            const base64Data = await toBase64(file);
            
            // Extract the base64 part from the data URI
            const data = base64Data.split(',')[1];
            
            const uploadResult = await uploadAvatarAction({
                userId: user.uid,
                fileName: `${uuidv4()}-${file.name}`,
                contentType: file.type,
                dataBase64: data,
            });

            if (uploadResult.success && uploadResult.downloadUrl) {
                userUpdateData.avatarUrl = uploadResult.downloadUrl;
            } else {
                throw new Error(uploadResult.error || "Avatar upload failed.");
            }
        }

        // 2. Update Firebase Auth profile with final data
        await updateProfile(auth.currentUser, { 
            displayName: userUpdateData.username,
            photoURL: userUpdateData.avatarUrl
        });

        // 3. Update Firestore user document with final data
        const userDocRef = doc(firestore, 'users', user.uid);
        await updateDoc(userDocRef, {
            username: userUpdateData.username,
            bio: userUpdateData.bio,
            avatarUrl: userUpdateData.avatarUrl,
        });

        // 4. Trigger background flow to update all user content with final data (non-blocking)
        await updateUserContentAction({
            userId: user.uid,
            newUsername: userUpdateData.username,
            newAvatarUrl: userUpdateData.avatarUrl,
        });
        
        toast({ title: "Profile Updated", description: "Your changes have been saved. Content will update in the background." });
        setIsDialogOpen(false);
        
        // 5. Force a refresh to show latest user data from server
        router.refresh();

     } catch (error) {
        console.error("Error updating profile:", error);
        toast({ variant: "destructive", title: "Update Failed", description: "Could not save your changes. Please try again." });
     } finally {
        setIsSaving(false);
     }
  };
  
  // Reset form state when dialog opens
  const onOpenChange = (open: boolean) => {
    if (open && user && userProfile) {
      setFormState({
        displayName: userProfile?.username || user.displayName || "",
        bio: userProfile?.bio || "",
        avatarPreview: userProfile?.avatarUrl || user.photoURL || "",
        avatarFile: null
      });
    }
    setIsDialogOpen(open);
  }

  if (isUserLoading) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center">
            <AnalysisSkeleton />
        </div>
    );
  }

  if (!user) {
    return (
         <div className="flex min-h-screen flex-col items-center justify-center text-center p-4">
            <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
            <p className="text-muted-foreground mb-6">You must be signed in to view this page.</p>
            <Button asChild>
                <Link href="/sign-in">Go to Sign In</Link>
            </Button>
        </div>
    );
  }


  return (
    <div className="flex min-h-screen flex-col items-center bg-background">
      <header className="w-full flex justify-between items-center px-4 py-6 sm:px-6 lg:px-8 mb-10">
        <Link href="/">
          <SheSaysLogo />
        </Link>
        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2 p-1 h-auto rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.photoURL || userProfile?.avatarUrl || undefined} alt={user.displayName || ""} />
                  <AvatarFallback>{user.displayName ? user.displayName.charAt(0).toUpperCase() : <User />}</AvatarFallback>
                </Avatar>
                <span className="font-semibold hidden sm:inline">Profile</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem asChild>
                <Link href="/profile" className="flex items-center">
                  <User className="mr-2 h-4 w-4" />
                  <span>View Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="w-full max-w-2xl px-4 sm:px-6 lg:px-8 space-y-8">
        <Card className="border-border">
          <CardContent className="p-6 flex items-center gap-6">
            <Avatar className="h-20 w-20">
              <AvatarImage src={user.photoURL || userProfile?.avatarUrl || undefined} alt={user.displayName || ""} data-ai-hint="profile picture" />
              <AvatarFallback className="text-3xl">{user.displayName ? user.displayName.charAt(0).toUpperCase() : <User />}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-primary-foreground">{user.displayName || "New User"}</h2>
              <p className="text-muted-foreground">{user.email}</p>
              <p className="mt-2 text-sm">{userProfile?.bio || "No bio yet."}</p>
              <p className="mt-1 text-sm text-primary">{posts?.length ?? 0} post(s)</p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={onOpenChange}>
              <DialogTrigger asChild>
                <Button variant="outline" size="icon">
                  <Edit className="h-4 w-4" />
                  <span className="sr-only">Edit Profile</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Edit Profile</DialogTitle>
                  <DialogDescription>
                    Make changes to your profile here. Click save when you're done.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="flex items-center gap-4">
                     <Avatar className="h-16 w-16">
                      <AvatarImage src={formState.avatarPreview} />
                      <AvatarFallback className="text-2xl">{formState.displayName.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                     <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="picture">Avatar</Label>
                        <Input id="picture" type="file" accept="image/*" onChange={handleAvatarChange} className="file:text-primary-foreground"/>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Name
                    </Label>
                    <Input id="name" value={formState.displayName} onChange={(e) => setFormState({...formState, displayName: e.target.value})} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="bio" className="text-right">
                      Bio
                    </Label>
                    <Textarea id="bio" value={formState.bio} onChange={(e) => setFormState({...formState, bio: e.target.value})} className="col-span-3" />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleSaveChanges} disabled={isSaving}>
                    {isSaving ? "Saving..." : "Save Changes"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        <Tabs defaultValue="my-posts">
            <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="my-posts">
                    <MessageSquare className="mr-2 h-4 w-4" />
                    My Posts
                </TabsTrigger>
                <TabsTrigger value="liked-posts">
                    <Heart className="mr-2 h-4 w-4" />
                    Liked
                </TabsTrigger>
                <TabsTrigger value="my-comments">
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Comments
                </TabsTrigger>
            </TabsList>
            <TabsContent value="my-posts" className="mt-6">
                {postsLoading && <div className="space-y-4"><AnalysisSkeleton /><AnalysisSkeleton /></div>}
                {!postsLoading && posts && posts.length === 0 && <NoPostsMessage />}
                {!postsLoading && posts && posts.length > 0 && (
                    <div className="space-y-4">
                    {posts.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))}
                    </div>
                )}
            </TabsContent>
            <TabsContent value="liked-posts" className="mt-6">
                {likedPostsLoading && <div className="space-y-4"><AnalysisSkeleton /><AnalysisSkeleton /></div>}
                {!likedPostsLoading && likedPosts && likedPosts.length === 0 && <p className="text-center text-muted-foreground p-8">You haven't liked any posts yet.</p>}
                {!likedPostsLoading && likedPosts && likedPosts.length > 0 && (
                    <div className="space-y-4">
                    {likedPosts.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))}
                    </div>
                )}
            </TabsContent>
            <TabsContent value="my-comments" className="mt-6">
                 {commentsLoading && <div className="space-y-4"><AnalysisSkeleton /><AnalysisSkeleton /></div>}
                {!commentsLoading && comments && comments.length === 0 && <p className="text-center text-muted-foreground p-8">You haven't commented on any posts yet.</p>}
                {!commentsLoading && comments && comments.length > 0 && (
                    <div className="space-y-4">
                    {comments.map((comment) => (
                        <CommentCard key={comment.id} comment={comment} />
                    ))}
                    </div>
                )}
            </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
