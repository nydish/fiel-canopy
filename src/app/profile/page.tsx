
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Edit, LogOut, MessageSquarePlus, User } from "lucide-react";
import Link from "next/link";

function SheSaysLogo() {
  return (
    <div className="flex items-center gap-2">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24"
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


export default function ProfilePage() {
  const user = {
    name: "mmmmmmm001",
    email: "mmmmmmm001@mndsign.com",
    avatarUrl: "",
    bio: "No bio yet.",
    postsCount: 0,
  };

  const posts: any[] = [];

  return (
    <div className="flex min-h-screen flex-col items-center bg-background">
       <header className="w-full flex justify-between items-center px-4 py-6 sm:px-6 lg:px-8 mb-10">
        <Link href="/">
          <SheSaysLogo />
        </Link>
        <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
                <Link href="/profile">
                    <User className="mr-2 h-4 w-4"/>
                    Profile
                </Link>
            </Button>
            <Button variant="secondary" size="sm">
                <LogOut className="mr-2 h-4 w-4"/>
                Sign Out
            </Button>
        </div>
      </header>

      <main className="w-full max-w-2xl px-4 sm:px-6 lg:px-8 space-y-8">
        <Card className="border-border">
          <CardContent className="p-6 flex items-center gap-6">
            <Avatar className="h-20 w-20">
              <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="profile picture" />
              <AvatarFallback className="text-3xl">{user.name.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-primary-foreground">{user.name}</h2>
              <p className="text-muted-foreground">{user.email}</p>
              <p className="mt-2 text-sm">{user.bio}</p>
              <p className="mt-1 text-sm text-primary">{user.postsCount} post(s)</p>
            </div>
            <Button variant="outline" size="icon">
                <Edit className="h-4 w-4" />
                <span className="sr-only">Edit Profile</span>
            </Button>
          </CardContent>
        </Card>

        <div>
            <h2 className="text-2xl font-bold mb-4">Your Posts</h2>
            {posts.length === 0 ? (
                <div className="flex flex-col items-center justify-center min-h-[200px] border-2 border-dashed border-border rounded-lg p-8 text-center bg-card">
                    <Link href="/" aria-label="Go to home page">
                        <MessageSquarePlus className="h-12 w-12 text-muted-foreground mb-4 hover:text-primary transition-colors"/>
                    </Link>
                    <h3 className="text-xl font-semibold text-primary-foreground">No Posts Yet</h3>
                    <p className="text-muted-foreground mt-2">
                        You haven't decoded any phrases yet. Go back to the <Link href="/" className="text-primary hover:underline">home page</Link> to get started!
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {/* Post mapping would go here */}
                </div>
            )}
        </div>
      </main>
    </div>
  );
}
