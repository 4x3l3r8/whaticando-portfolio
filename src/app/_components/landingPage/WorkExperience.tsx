import { Box, Flex, Stack, Text } from "@chakra-ui/react";
import type { RouterOutputs } from "@/trpc/react";

type WorkExperienceProps = {
  experiences: RouterOutputs["workExperience"]["getPublished"];
};

const formatMonthYear = (date: Date | string) =>
  new Date(date).toLocaleDateString("en-US", { month: "short", year: "numeric" });

export const WorkExperience = ({ experiences }: WorkExperienceProps) => {
  return (
    <Box pos={"relative"} fontFamily={"Josefin Sans Variable"} mt={{ base: "16", md: "32" }} as="section" id="experience">
      <Box
        display="flex"
        justifyContent={"center"}
        alignItems={"center"}
        gap="2"
        fontWeight={"bold"}
        fontSize={{ base: "xl", md: "4xl", xl: "6xl" }}
      >
        <Text color="white">My</Text>
        <Text as="span" color="blue.200">
          Work Experience
        </Text>
      </Box>

      {experiences.length === 0 ? (
        <Text color="rgba(255, 255, 255, 0.8)" textAlign="center" mt="8">
          No work experience to show yet.
        </Text>
      ) : (
        <Stack color="white" mx={{ base: "4", md: 8, lg: 16, xl: 40 }} mt={{ base: "8", md: "20" }} spacing={{ base: "8", md: "12" }}>
          {experiences.map((exp, index) => (
            <Flex key={exp.id} gap={{ base: "4", md: "8" }} align="stretch">
              <Flex direction="column" align="center">
                <Box
                  boxSize={{ base: "12px", md: "20px" }}
                  bg="blue.500"
                  border="2px solid white"
                  borderRadius="full"
                  mt="2"
                  flexShrink={0}
                />
                {index < experiences.length - 1 && (
                  <Box flex="1" borderLeft="2px dashed" borderColor="whiteAlpha.500" mt="2" />
                )}
              </Flex>
              <Box pb={{ base: "2", md: "4" }}>
                <Text fontWeight={"bold"} fontSize={{ base: "md", md: "xl", xl: "3xl" }}>
                  {exp.title}
                </Text>
                <Text color="#98A2B3" fontSize={{ base: "sm", md: "lg", xl: "xl" }}>
                  {exp.company}
                  {exp.location ? `, ${exp.location}` : ""}
                </Text>
                <Text color="#98A2B3" fontSize={{ base: "xs", md: "md" }} mb="2">
                  {formatMonthYear(exp.startDate)} - {exp.endDate ? formatMonthYear(exp.endDate) : "Present"}
                </Text>
                <Text color="#98A2B3" fontSize={{ base: "sm", md: "lg" }} maxW={{ md: "600px", lg: "700px" }}>
                  {exp.description}
                </Text>
              </Box>
            </Flex>
          ))}
        </Stack>
      )}
    </Box>
  );
};
