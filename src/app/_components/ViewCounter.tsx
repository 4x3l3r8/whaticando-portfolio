"use client";

import { useEffect, useRef } from "react";
import { api } from "@/trpc/react";

export function ViewCounter({ slug }: { slug: string }) {
  const fired = useRef(false);
  const mutate = api.blogPost.incrementViews.useMutation();
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    mutate.mutate({ slug });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);
  return null;
}
