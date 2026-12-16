import { Box, Heading, Stack, Text, LinkBox, LinkOverlay } from "@chakra-ui/react";
import NextLink from "next/link";
import type { Metadata } from "next";
import { api } from "@/trpc/server";

export const metadata: Metadata = {
  title: "Writing",
  description: "Articles, notes, and write-ups.",
};

export default async function Blog() {
  const posts = await api.blogPost.getPublished();

  return (
    <Box w="full" color="white" maxW="3xl" mx="auto" py={8}>
      <Heading mb={6}>Writing</Heading>
      {posts.length === 0 ? (
        <Text color="gray.400">No posts yet.</Text>
      ) : (
        <Stack spacing={6}>
          {posts.map((post) => (
            <LinkBox
              key={post.id}
              p={5}
              borderWidth="1px"
              borderColor="whiteAlpha.300"
              borderRadius="lg"
              _hover={{ borderColor: "whiteAlpha.600" }}
            >
              <Heading size="md">
                <LinkOverlay as={NextLink} href={`/blog/${post.slug}`}>
                  {post.title}
                </LinkOverlay>
              </Heading>
              <Text fontSize="sm" color="gray.400">
                {new Date(post.createdAt).toLocaleDateString()}
              </Text>
            </LinkBox>
          ))}
        </Stack>
      )}
    </Box>
  );
}
