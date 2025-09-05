
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { MessageSquare, Edit, User, LogOut } from "lucide-react";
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
    name: "Alex Doe",
    email: "alex.doe@example.com",
    avatarUrl: "https://picsum.photos/100/100",
    story: "Just trying to figure it all out, one text at a time. In my free time, I enjoy hiking and trying new coffee shops.",
  };

  const posts = [
    { id: 1, text: "She said 'I'm fine.'... what does it mean?", date: "2 days ago" },
    { id: 2, text: "What's the subtext behind 'We need to talk.'?", date: "1 week ago" },
    { id: 3, text: "Is 'I'll let you know' a soft no?", date: "3 weeks ago" },
  ];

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

      <main className="w-full max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column: Profile Card */}
          <div className="md:col-span-1">
            <Card>
              <CardContent className="p-6 text-center">
                <Avatar className="h-24 w-24 mx-auto mb-4">
                  <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="profile picture" />
                  <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <h2 className="text-2xl font-bold text-primary-foreground">{user.name}</h2>
                <p className="text-muted-foreground">{user.email}</p>
                <Button variant="outline" size="sm" className="mt-4 w-full">
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Profile
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Story and Posts */}
          <div className="md:col-span-2 space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>About Me</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  defaultValue={user.story}
                  placeholder="Tell us your story..."
                  className="min-h-[120px] bg-card"
                />
                 <Button className="mt-4">Save Story</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>My Analyses</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                    {posts.map((post, index) => (
                        <div key={post.id}>
                            <div className="flex items-start gap-4">
                                <MessageSquare className="h-6 w-6 text-primary mt-1 shrink-0" />
                                <div className="flex-1">
                                    <p className="text-foreground italic">"{post.text}"</p>
                                    <p className="text-xs text-muted-foreground mt-2">{post.date}</p>
                                </div>
                            </div>
                            {index < posts.length - 1 && <Separator className="mt-6" />}
                        </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
