import Link from "next/link";

import { cn } from "@/lib/cn";

import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <div className="flex">
        <Link href="/login" className={cn(buttonVariants())}>
          Login
        </Link>
        <Link href="/register" className={cn(buttonVariants())}>
          Get Started
        </Link>
      </div>
    </div>
  );
}
