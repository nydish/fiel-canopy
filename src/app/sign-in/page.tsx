
"use client";

import Link from 'next/link';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth, useFirestore } from '@/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';


function GoogleIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15.545 6.558C16.834 5.446 18.21 4 21 4c-1.39 4.33-3.32 8-5 8-1.55.0-3.11-1.39-4.21-2.58-1.1-1.19-2.31-2.58-4.29-2.58C5.23 6.84.44 9.15.5 12.5c.05 3.01 2.21 5.37 4.5 5.37 1.89.0 3.27-1.39 4.47-2.58 1.2-1.19 2.58-2.58 4.5-2.58 2.5.0 4.9 2.5 5 5 .09 2.2-1.79 4.19-4 4.19-1.89.0-3.27-1.39-4.47-2.58-1.2-1.19-2.58-2.58-4.5-2.58-2.6.0-5 2.5-5 5" />
    </svg>
  );
}

function SheSaysSignInLogo() {
  return (
    <div className="flex items-center justify-center mb-4">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-primary"
      >
        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"></path>
        <path d="M15.8 9.2a2.5 2.5 0 0 0-3.5 0l-.3.4-.35-.3a2.42 2.42 0 1 0-3.2 3.6l3.6 3.5 3.6-3.5c1.2-1.2 1.1-2.7.2-3.7"></path>
      </svg>
    </div>
  );
}

export default function SignInPage() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleAuthAction = async (action: 'sign-in' | 'sign-up') => {
    setError(null);
    if (!auth || !firestore) {
      setError("Authentication service is not available. Please try again later.");
      return;
    }
    
    try {
      if (action === 'sign-in') {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        if (!username) {
            setError("Please enter a username.");
            return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Update Firebase Auth profile
        await updateProfile(user, { displayName: username });

        // Create user document in Firestore
        const userDocRef = doc(firestore, 'users', user.uid);
        const newUser = {
            id: user.uid,
            username: username,
            email: user.email,
            registrationDate: serverTimestamp(),
            avatarUrl: user.photoURL || "",
            bio: ""
        };
        // Use non-blocking write
        setDocumentNonBlocking(userDocRef, newUser, { merge: true });
      }
      router.push('/profile');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    if (!auth || !firestore) {
        setError("Authentication service is not available. Please try again later.");
        return;
    }

    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Create user document in Firestore on first sign-in
      const userDocRef = doc(firestore, 'users', user.uid);
      const newUser = {
        id: user.uid,
        username: user.displayName,
        email: user.email,
        registrationDate: serverTimestamp(),
        avatarUrl: user.photoURL || "",
        bio: ""
      };
      // Use set with merge to create or update, non-blocking
      setDocumentNonBlocking(userDocRef, newUser, { merge: true });
      
      router.push('/profile');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md bg-card border-border">
        <CardContent className="p-8">
          <div className="text-center">
            <SheSaysSignInLogo />
            <h1 className="text-2xl font-bold text-primary-foreground">Welcome to SheSays</h1>
            <p className="text-muted-foreground mt-2">
              Sign in or create an account to save and track your posts.
            </p>
          </div>

          <Tabs defaultValue="sign-in" className="mt-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="sign-in">Sign In</TabsTrigger>
              <TabsTrigger value="sign-up">Sign Up</TabsTrigger>
            </TabsList>
            <TabsContent value="sign-in">
              <form className="space-y-6 mt-6" onSubmit={(e) => { e.preventDefault(); handleAuthAction('sign-in'); }}>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <Button type="submit" className="w-full">
                  Sign In
                </Button>
              </form>
            </TabsContent>
            <TabsContent value="sign-up">
              <form className="space-y-6 mt-6" onSubmit={(e) => { e.preventDefault(); handleAuthAction('sign-up'); }}>
                 <div className="space-y-2">
                  <Label htmlFor="new-username">Username</Label>
                  <Input id="new-username" type="text" placeholder="your_username" value={username} onChange={(e) => setUsername(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-email">Email</Label>
                  <Input id="new-email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-password">Password</Label>
                  <Input id="new-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <Button type="submit" className="w-full">
                  Create Account
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Authentication Failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
            <GoogleIcon />
            Continue with Google
          </Button>
          
          <div className="mt-6 text-center">
             <Link href="/" className="text-sm text-primary hover:underline">
                Maybe later...
            </Link>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
