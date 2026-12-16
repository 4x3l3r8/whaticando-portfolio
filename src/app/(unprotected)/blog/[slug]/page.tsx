import { Box, Heading, Text } from "@chakra-ui/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { api } from "@/trpc/server";
import { ViewCounter } from "@/app/_components/ViewCounter";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = await api.blogPost.getBySlug({ slug: params.slug });
  if (!post) return { title: "Post not found" };
  const description = post.content
    .replace(/[#>*_`[\]()!-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 155);
  return {
    title: post.title,
    description,
    openGraph: { title: post.title, description, type: "article" },
    twitter: { card: "summary_large_image", title: post.title, description },
  };
}

export default async function BlogPost({ params }: { params: { slug: string } }) {
  const post = await api.blogPost.getBySlug({ slug: params.slug });

  if (!post) notFound();

  return (
    <Box w="full" color="white" maxW="3xl" mx="auto" py={8}>
      <ViewCounter slug={post.slug} />
      <Heading size="xl" mb={2}>
        {post.title}
      </Heading>
      <Text fontSize="sm" color="gray.400" mb={6}>
        {new Date(post.createdAt).toLocaleDateString()} · {post.views} views
      </Text>
      <Box
        sx={{
          "h1,h2,h3": { fontWeight: "bold", mt: 6, mb: 3 },
          h1: { fontSize: "2xl" },
          h2: { fontSize: "xl" },
          h3: { fontSize: "lg" },
          p: { mb: 4, lineHeight: 1.7 },
          "ul,ol": { pl: 6, mb: 4 },
          li: { mb: 1 },
          a: { color: "blue.300", textDecoration: "underline" },
          code: { bg: "whiteAlpha.200", px: 1, borderRadius: "sm", fontSize: "sm" },
          pre: { bg: "whiteAlpha.200", p: 4, borderRadius: "md", overflowX: "auto", mb: 4 },
          blockquote: {
            borderLeftWidth: "4px",
            borderColor: "whiteAlpha.400",
            pl: 4,
            color: "gray.300",
            my: 4,
          },
        }}
      >
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
      </Box>
    </Box>
  );
}
