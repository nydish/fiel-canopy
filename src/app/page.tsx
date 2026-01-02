
"use client";

import { useState } from "react";
import Link from "next/link";
import { type FullAnalysis, getAnalysis } from "@/app/actions";
import { DecoderForm, type FormData } from "@/components/decoder-form";
import { AnalysisResult } from "@/components/analysis-result";
import { AnalysisSkeleton } from "@/components/analysis-skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Zap, Share2, Copy, MessageSquare, BrainCircuit, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUser, useFirestore, useCollection, useMemoFirebase, useAuth } from "@/firebase";
import { addDocumentAndGetId } from "@/firebase/non-blocking-updates";
import { collection, serverTimestamp, query, orderBy, doc, setDoc } from "firebase/firestore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PostCard } from "@/components/post-card";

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

export default function Home() {
  const [analysis, setAnalysis] = useState<FullAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { user } = useUser();
  const firestore = useFirestore();

  const postsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'posts'), orderBy('analysisTimestamp', 'desc'));
  }, [firestore]);

  const { data: posts, isLoading: postsLoading } = useCollection(postsQuery);


  const handleAnalyze = async (data: FormData) => {
    if (!user) {
      setError("Please sign in to analyze messages and create a post.");
      return;
    }
    if (!firestore) {
      setError("Database is not available. Please try again later.");
      return;
    }

    setIsLoading(true);
    setAnalysis(null);
    setError(null);

    try {
      const result = await getAnalysis(data);
      setAnalysis(result);

      // Save to public 'posts' collection
      const postsCollection = collection(firestore, "posts");
      const newPost = {
        // id is set below
        userId: user.uid,
        username: user.displayName || "Anonymous",
        avatarUrl: user.photoURL || "",
        messageText: data.message,
        interpretation: result.implications.interpretation,
        suggestedResponse: result.advice.advice,
        analysisTimestamp: serverTimestamp(),
        likeCount: 0,
        commentCount: 0,
      };
      
      const newPostId = await addDocumentAndGetId(postsCollection, newPost);

      if (newPostId) {
        // Now update the post with its own ID
        const newPostRef = doc(firestore, "posts", newPostId);
        await setDoc(newPostRef, { id: newPostId }, { merge: true });

        // Save to user's private 'posts' subcollection
        const userPostRef = doc(firestore, `users/${user.uid}/posts`, newPostId);
        setDoc(userPostRef, { ...newPost, id: newPostId });
      }


    } catch (e) {
      setError("An error occurred during analysis. The AI model may be overloaded. Please try again in a moment.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center bg-background">
      <header className="w-full flex justify-between items-center px-4 py-6 sm:px-6 lg:px-8 mb-10">
        <SheSaysLogo />
        {user ? (
           <Button variant="ghost" size="sm" asChild>
            <Link href="/profile" className="flex items-center gap-2">
               <Avatar className="h-8 w-8">
                  <AvatarImage src={user.photoURL || undefined} alt={user.displayName || ""} />
                  <AvatarFallback>{user.displayName ? user.displayName.charAt(0).toUpperCase() : <User />}</AvatarFallback>
                </Avatar>
              <span>Profile</span>
            </Link>
          </Button>
        ) : (
          <Button variant="secondary" size="sm" asChild>
            <Link href="/sign-in">Sign In</Link>
          </Button>
        )}
      </header>
      <div className="w-full max-w-2xl px-4 sm:px-6 lg:px-8">
        <main>
          <div className="text-center py-6">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-primary-foreground">Relationship Decoder</h2>
            <p className="mt-2 text-lg text-foreground">Enter a phrase to find out what she <i>really</i> means.</p>
          </div>

          <div className="mb-4">
            <DecoderForm onAnalyze={handleAnalyze} isAnalyzing={isLoading} />
          </div>
          
          {error && (
            <Alert variant="destructive" className="animate-in fade-in-50 mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Action Required</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4 my-8">
            {postsLoading && (
              <>
                <AnalysisSkeleton />
                <AnalysisSkeleton />
              </>
            )}
            {posts && posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

        </main>
        <footer className="mt-20 py-10 border-t border-border">
            <div className="text-center">
                <h3 className="text-2xl font-bold text-primary-foreground mb-4">About the SheSays Relationship Decoder</h3>
            </div>
            <div className="space-y-6 text-muted-foreground">
                <p>The SheSays Relationship Decoder is your go-to app for understanding modern dating and relationship communication. Whether it’s a text, DM, or a casual chat, our app helps you figure out what someone really means when they say something—so you never have to guess or overthink again.</p>
                <p>Using the Relationship Decoder is easy and intuitive. Simply type the message or use your device’s microphone to record what she said, and the app will provide a thoughtful, fun interpretation of the tone, intent, and hidden meaning behind the words. Each decoding is designed to give you clarity, spark conversation, and sometimes even make you laugh.</p>
                <p>Ideal for singles, couples, or anyone navigating dating and messaging, the SheSays Relationship Decoder helps you communicate smarter and understand your partner better. Avoid miscommunication, decode subtle hints, and gain insights into relationship dynamics with just a few taps.</p>
                <p>Whether you’re curious about a friend’s tone, trying to read between the lines of a text, or just looking for a playful way to explore dating communication, the SheSays Relationship Decoder turns everyday messages into meaningful insights. Start decoding today and discover what your messages—and theirs—are really saying.</p>
            </div>
        </footer>
      </div>
    </div>
  );
}
