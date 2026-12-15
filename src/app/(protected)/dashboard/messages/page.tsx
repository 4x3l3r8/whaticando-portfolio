"use client";

import { Badge, Box, Button, Flex, Heading, HStack, Spinner, Stack, Text } from "@chakra-ui/react";
import { api } from "@/trpc/react";

export default function Messages() {
  const utils = api.useUtils();
  const { data: messages, isLoading } = api.contact.getAll.useQuery();

  const invalidate = async () => {
    await utils.contact.getAll.invalidate();
  };

  const setRead = api.contact.setRead.useMutation({ onSuccess: invalidate });
  const archive = api.contact.archive.useMutation({ onSuccess: invalidate });
  const del = api.contact.delete.useMutation({ onSuccess: invalidate });

  return (
    <Box w="full" p={{ base: 4, md: 8 }} color="white">
      <Heading size="lg" mb={6}>
        Messages
      </Heading>
      {isLoading ? (
        <Spinner />
      ) : (
        <Stack spacing={4}>
          {messages?.length === 0 && <Text>No messages yet.</Text>}
          {messages?.map((m) => (
            <Box
              key={m.id}
              p={4}
              borderRadius="lg"
              bg="whiteAlpha.100"
              border="1px solid"
              borderColor="whiteAlpha.200"
              opacity={m.archivedAt ? 0.6 : 1}
            >
              <Flex justify="space-between" align="start" wrap="wrap" gap={2}>
                <Box>
                  <HStack>
                    <Text fontWeight="bold">{m.name}</Text>
                    {!m.read && <Badge colorScheme="blue">New</Badge>}
                    {m.archivedAt && <Badge>Archived</Badge>}
                  </HStack>
                  <Text fontSize="sm" color="gray.400">{m.email}</Text>
                </Box>
                <Text fontSize="xs" color="gray.500">{new Date(m.createdAt).toLocaleString()}</Text>
              </Flex>
              <Text mt={3}>{m.message}</Text>
              <HStack mt={4} spacing={2}>
                <Button size="xs" onClick={() => setRead.mutate({ id: m.id, read: !m.read })}>
                  {m.read ? "Mark unread" : "Mark read"}
                </Button>
                {!m.archivedAt && (
                  <Button size="xs" onClick={() => archive.mutate({ id: m.id })}>
                    Archive
                  </Button>
                )}
                <Button size="xs" colorScheme="red" onClick={() => del.mutate({ id: m.id })}>
                  Delete
                </Button>
              </HStack>
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
}
