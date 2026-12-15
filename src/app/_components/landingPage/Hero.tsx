/* eslint-disable jsx-a11y/alt-text */
import { Box, Button, Center, Container, HStack, Stack, Text } from "@chakra-ui/react";
import Link from "next/link";

import { Assets, FlyingArrow, RollingImage } from "../shared";

type HeroProps = {
  yearsOfExperience: string;
  githubUsername?: string | null;
};

export const Hero = ({ yearsOfExperience, githubUsername }: HeroProps) => {
  const githubReposUrl = githubUsername ? `https://github.com/${githubUsername}?tab=repositories` : "https://github.com";

  return (
    <Container maxW={"7xl"} mt={{ md: 150 }} pos={"relative"} display={"flex"} flexDir={{ base: "column", md: "row" }} alignItems={"center"}>
      <Stack color="white" gap={4} flex={6} fontFamily={"Josefin Sans Variable"} alignItems={{ base: "center", md: "start" }}>
        <Box
          display={"flex"}
          flexDir={"column"}
          alignItems={{ base: "center", md: "start" }}
          fontWeight={"bold"}
          fontSize={{ base: "xl", md: "4xl", lg: "5xl", xl: "6xl" }}
        >
          <Text>Hello, I am</Text>
          <Text>
            Daniel{" "}
            <Text as="span" color="blue.200">
              Adesanya
            </Text>
          </Text>
        </Box>
        <Text fontSize={{ base: "sm", md: "lg", lg: "xl", xl: "2xl" }} mr={{ base: "6", md: "none" }} textAlign={{ base: "center", md: "start" }}>
          a passionate and dedicated software developer with over {yearsOfExperience} years of experience in building high-quality web and mobile
          applications. 👨‍💻
        </Text>
        <HStack>
          <Button size={"lg"}>Say Hi 👋</Button>
          <Button size={"lg"} variant={"outline"} as={Link} href={githubReposUrl} colorScheme="white">
            Discover my works
          </Button>
        </HStack>
      </Stack>
      <Center flex={5} pos={"relative"}>
        <RollingImage />
        <Assets />
      </Center>
      <FlyingArrow />
    </Container>
  );
};