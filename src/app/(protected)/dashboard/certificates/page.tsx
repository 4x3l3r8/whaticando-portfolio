"use client";

import {
  Box, Button, Flex, FormControl, FormLabel, Heading, HStack, IconButton, Input, Spinner, Stack, Text, useToast,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { api } from "@/trpc/react";
import { AiOutlineDelete } from "react-icons/ai";

type Certification = { title: string; issuer: string; date: string; url: string; imageUrl: string };

const emptyCert: Certification = { title: "", issuer: "", date: "", url: "", imageUrl: "" };

export default function CertificatesManager() {
  const toast = useToast();
  const { data: profile, isLoading } = api.profile.getPublic.useQuery();
  const [certs, setCerts] = useState<Certification[]>([]);

  useEffect(() => {
    const existing = (profile?.certifications as Certification[] | null) ?? [];
    setCerts(existing.map((c) => ({ title: c.title ?? "", issuer: c.issuer ?? "", date: c.date ?? "", url: c.url ?? "", imageUrl: c.imageUrl ?? "" })));
  }, [profile]);

  const saveMutation = api.profile.updateCertifications.useMutation({
    onSuccess: () => toast({ title: "Certificates saved", status: "success" }),
    onError: (e) => { toast({ title: "Error", description: e.message, status: "error" }); },
  });

  const update = (i: number, key: keyof Certification, value: string) =>
    setCerts((cs) => cs.map((c, idx) => (idx === i ? { ...c, [key]: value } : c)));
  const addRow = () => setCerts((cs) => [...cs, { ...emptyCert }]);
  const removeRow = (i: number) => setCerts((cs) => cs.filter((_, idx) => idx !== i));
  const save = () => saveMutation.mutate({ certifications: certs.filter((c) => c.title && c.issuer) });

  return (
    <Box w="full" p={{ base: 4, md: 8 }} color="white">
      <Flex justify="space-between" align="center" mb={6}>
        <Heading size="lg">Certificates</Heading>
        <HStack>
          <Button onClick={addRow}>Add</Button>
          <Button colorScheme="blue" onClick={save} isLoading={saveMutation.isPending}>Save</Button>
        </HStack>
      </Flex>

      {isLoading ? (
        <Spinner />
      ) : (
        <Stack spacing={4}>
          {certs.length === 0 && <Text color="gray.400">No certificates. Click Add to create one.</Text>}
          {certs.map((c, i) => (
            <Box key={i} borderWidth="1px" borderColor="whiteAlpha.300" borderRadius="md" p={4}>
              <Stack spacing={2}>
                <FormControl><FormLabel>Title</FormLabel><Input value={c.title} onChange={(e) => update(i, "title", e.target.value)} /></FormControl>
                <FormControl><FormLabel>Issuer</FormLabel><Input value={c.issuer} onChange={(e) => update(i, "issuer", e.target.value)} /></FormControl>
                <FormControl><FormLabel>Date</FormLabel><Input value={c.date} onChange={(e) => update(i, "date", e.target.value)} /></FormControl>
                <FormControl><FormLabel>Credential URL</FormLabel><Input value={c.url} onChange={(e) => update(i, "url", e.target.value)} /></FormControl>
                <FormControl><FormLabel>Image URL</FormLabel><Input value={c.imageUrl} onChange={(e) => update(i, "imageUrl", e.target.value)} /></FormControl>
                <IconButton aria-label="Remove" icon={<AiOutlineDelete />} size="sm" colorScheme="red" alignSelf="flex-end" onClick={() => removeRow(i)} />
              </Stack>
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
}
