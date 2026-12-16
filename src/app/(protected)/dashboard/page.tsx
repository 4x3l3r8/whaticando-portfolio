import { api } from "@/trpc/server";
import { Box, Heading, SimpleGrid, Stat, StatHelpText, StatLabel, StatNumber } from "@chakra-ui/react";

export default async function Dashboard() {
  const stats = await api.dashboard.stats();

  const cards = [
    { label: "Published projects", number: stats.projects.published, help: `${stats.projects.draft} draft(s)` },
    { label: "Work experience", number: stats.experiences.published, help: `${stats.experiences.draft} draft(s)` },
    { label: "Blog posts", number: stats.posts.published, help: `${stats.posts.draft} draft(s)` },
    { label: "Blog views", number: stats.posts.views, help: "all time" },
    { label: "Unread messages", number: stats.messages.unread, help: `${stats.messages.total} total` },
  ];

  return (
    <Box w="full" p={{ base: 4, md: 8 }} color="white">
      <Heading size="lg" mb={6}>
        Dashboard
      </Heading>
      <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
        {cards.map((c) => (
          <Stat key={c.label} p={5} bg="whiteAlpha.100" borderRadius="lg" border="1px solid" borderColor="whiteAlpha.200">
            <StatLabel>{c.label}</StatLabel>
            <StatNumber fontSize="3xl">{c.number}</StatNumber>
            <StatHelpText>{c.help}</StatHelpText>
          </Stat>
        ))}
      </SimpleGrid>
    </Box>
  );
}
