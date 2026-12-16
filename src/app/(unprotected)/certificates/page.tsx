import { Box, Heading, SimpleGrid, Text, Link, Image } from "@chakra-ui/react";
import type { Metadata } from "next";
import { api } from "@/trpc/server";

export const metadata: Metadata = {
  title: "Certificates",
  description: "Professional certifications and credentials.",
};

type Certification = {
  title: string;
  issuer: string;
  date?: string;
  url?: string;
  imageUrl?: string;
};

export default async function Certificates() {
  const profile = await api.profile.getPublic();
  const certifications = (profile?.certifications as Certification[] | null) ?? [];

  return (
    <Box w="full" color="white" maxW="5xl" mx="auto" py={8}>
      <Heading mb={6}>Certificates</Heading>
      {certifications.length === 0 ? (
        <Text color="gray.400">No certificates yet.</Text>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {certifications.map((cert, index) => (
            <Box
              key={index}
              borderWidth="1px"
              borderColor="whiteAlpha.300"
              borderRadius="lg"
              overflow="hidden"
            >
              {cert.imageUrl && (
                <Image src={cert.imageUrl} alt={cert.title} w="full" h="160px" objectFit="cover" />
              )}
              <Box p={4}>
                <Heading size="sm">{cert.title}</Heading>
                <Text fontSize="sm" color="gray.300">
                  {cert.issuer}
                </Text>
                {cert.date && (
                  <Text fontSize="xs" color="gray.500">
                    {cert.date}
                  </Text>
                )}
                {cert.url && (
                  <Link href={cert.url} isExternal color="blue.300" fontSize="sm">
                    View credential
                  </Link>
                )}
              </Box>
            </Box>
          ))}
        </SimpleGrid>
      )}
    </Box>
  );
}
