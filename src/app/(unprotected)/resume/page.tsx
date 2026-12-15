import { Box } from "@chakra-ui/react";
import { api } from "@/trpc/server";

export default async function Resume() {
  const profile = await api.profile.getPublic();

  return (
    <Box w={"100%"}>
      <Box pos={"relative"} zIndex={"1"} mx={"auto"} w={{ lg: "40%" }} my={4}>
        {profile?.resumeUrl ? (
          <Box as={"iframe"} w={"full"} src={profile.resumeUrl} minH={600} h={"fit-content"}></Box>
        ) : (
          <Box color="white" textAlign="center" py={10}>
            Resume not available yet.
          </Box>
        )}
      </Box>
    </Box>
  );
}
