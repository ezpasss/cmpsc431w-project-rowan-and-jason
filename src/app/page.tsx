import { PictureFeed } from "@/components/picture-feed";
import { Button } from "@/components/ui/button";
import Link from "next/link";

function Toolbar() {
  return (
    <header className="bg-white shadow">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">
          Home
        </h1>
        <div className="flex gap-4">
        <Link href="/">
              <Button variant="outline">Home</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline">Company Statistics</Button>
            </Link>
            <Link href="/admin">
            <Button variant="outline">Administrator Actions</Button>
          </Link>
          <Link href="/login">
            <Button variant="outline">Login</Button>
          </Link>
        </div>
      </div>
    </header>

  );
}

export default function Home() {
  return (
    <div className="min-h-screen">
      <Toolbar />
      <PictureFeed />
    </div>
  );
}
