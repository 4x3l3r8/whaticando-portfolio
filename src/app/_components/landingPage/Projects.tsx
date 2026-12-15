import { Box, Image, Link, Text } from "@chakra-ui/react";
import { GlassmorphicCard } from "../shared";
import type { RouterOutputs } from "@/trpc/react";

type ProjectsProps = {
  projects: RouterOutputs["project"]["getPublished"];
};

export const Projects = ({ projects }: ProjectsProps) => {
  return (
    <Box as="section" width="100%" pos={"relative"} id="projects">
      <Box mx={{ base: "auto" }} mt={{ base: "8", md: "60" }} mb="4" w={{ base: "100%", md: "80%" }}>
        <Text
          color="blue.200"
          textAlign={{ base: "center", md: "left" }}
          fontWeight={"bold"}
          fontSize={{ base: "xl", md: "5xl", lg: "6xl" }}
          fontFamily={"Josefin Sans Variable"}
        >
          Projects.
        </Text>
        {projects.length === 0 ? (
          <Text color="rgba(255, 255, 255, 0.8)" fontFamily={"Josefin Sans Variable"} mt="8">
            No projects to show yet.
          </Text>
        ) : (
          <Box
            display="grid"
            gridTemplateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }}
            gap={{ base: "6", md: "6", lg: "12" }}
            fontFamily={"Josefin Sans Variable"}
            mt="6"
          >
            {projects.map((project) => (
              <GlassmorphicCard
                key={project.id}
                p="4"
                bgGradient="linear(to-r, rgba(0, 0, 139, 0.3), rgba(0, 0, 0, 0.3))"
                width="100%"
                display="flex"
                flexDirection="column"
              >
                {project.imageUrl ? (
                  <Image
                    src={project.imageUrl}
                    alt={project.title}
                    height={{ base: 40, md: 72, lg: "260px" }}
                    width="100%"
                    objectFit="cover"
                    borderRadius="lg"
                  />
                ) : null}
                <Box mt="4" flex="1" display="flex" flexDirection="column">
                  <Text color="white" fontSize={{ base: "md", lg: "xl" }}>
                    {project.title}
                  </Text>
                  <Text color="rgba(255, 255, 255, 0.8)" fontSize={{ base: "sm" }} mt="2">
                    {project.description}
                  </Text>
                  {project.technologies.length > 0 ? (
                    <Text color="rgba(255, 255, 255, 0.6)" fontSize="xs" mt="3">
                      {project.technologies.join(" · ")}
                    </Text>
                  ) : null}
                  {project.projectUrl ? (
                    <Link
                      href={project.projectUrl}
                      isExternal
                      color="blue.200"
                      mt="auto"
                      pt="6"
                      fontSize={{ base: "md", lg: "xl" }}
                    >
                      View Website
                    </Link>
                  ) : null}
                </Box>
              </GlassmorphicCard>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};
