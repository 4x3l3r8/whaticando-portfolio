"use client";

import {
  Box, Button, Checkbox, Flex, FormControl, FormLabel, Heading, HStack, Input, Modal, ModalBody,
  ModalCloseButton, ModalContent, ModalFooter, ModalHeader, ModalOverlay, Spinner, Stack, Switch,
  Table, Tbody, Td, Textarea, Th, Thead, Tr, useDisclosure, useToast,
} from "@chakra-ui/react";
import { useState } from "react";
import { api } from "@/trpc/react";

type FormState = {
  id?: string;
  title: string;
  company: string;
  location: string;
  description: string;
  startDate: string;
  endDate: string;
  published: boolean;
};

const emptyForm: FormState = {
  title: "", company: "", location: "", description: "", startDate: "", endDate: "", published: false,
};

const toDateInput = (d: Date | string | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : "");

export default function ExperienceManager() {
  const toast = useToast();
  const utils = api.useUtils();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [form, setForm] = useState<FormState>(emptyForm);

  const { data: experiences, isLoading } = api.workExperience.getAll.useQuery();

  const invalidate = async () => {
    await utils.workExperience.getAll.invalidate();
  };

  const createMutation = api.workExperience.create.useMutation({
    onSuccess: async () => { await invalidate(); onClose(); toast({ title: "Experience created", status: "success" }); },
    onError: (e) => toast({ title: "Error", description: e.message, status: "error" }),
  });
  const updateMutation = api.workExperience.update.useMutation({
    onSuccess: async () => { await invalidate(); onClose(); toast({ title: "Experience updated", status: "success" }); },
    onError: (e) => toast({ title: "Error", description: e.message, status: "error" }),
  });
  const deleteMutation = api.workExperience.delete.useMutation({
    onSuccess: async () => { await invalidate(); toast({ title: "Experience deleted", status: "info" }); },
  });
  const publishMutation = api.workExperience.setPublished.useMutation({
    onSuccess: async () => { await invalidate(); },
  });

  const openNew = () => { setForm(emptyForm); onOpen(); };
  const openEdit = (x: NonNullable<typeof experiences>[number]) => {
    setForm({
      id: x.id, title: x.title, company: x.company, location: x.location ?? "",
      description: x.description, startDate: toDateInput(x.startDate), endDate: toDateInput(x.endDate),
      published: x.published,
    });
    onOpen();
  };

  const submit = () => {
    const payload = {
      title: form.title,
      company: form.company,
      location: form.location || null,
      description: form.description,
      startDate: form.startDate ? new Date(form.startDate) : new Date(),
      endDate: form.endDate ? new Date(form.endDate) : null,
      published: form.published,
    };
    if (form.id) updateMutation.mutate({ id: form.id, data: payload });
    else createMutation.mutate(payload);
  };

  return (
    <Box w="full" p={{ base: 4, md: 8 }} color="white">
      <Flex justify="space-between" align="center" mb={6}>
        <Heading size="lg">Work Experience</Heading>
        <Button colorScheme="blue" onClick={openNew}>New Experience</Button>
      </Flex>

      {isLoading ? (
        <Spinner />
      ) : (
        <Table variant="simple" size="sm">
          <Thead>
            <Tr><Th color="gray.400">Role</Th><Th color="gray.400">Company</Th><Th color="gray.400">Published</Th><Th color="gray.400">Actions</Th></Tr>
          </Thead>
          <Tbody>
            {experiences?.map((x) => (
              <Tr key={x.id}>
                <Td>{x.title}</Td>
                <Td>{x.company}</Td>
                <Td>
                  <Switch isChecked={x.published} onChange={(e) => publishMutation.mutate({ id: x.id, published: e.target.checked })} />
                </Td>
                <Td>
                  <HStack>
                    <Button size="xs" onClick={() => openEdit(x)}>Edit</Button>
                    <Button size="xs" colorScheme="red" onClick={() => deleteMutation.mutate({ id: x.id })}>Delete</Button>
                  </HStack>
                </Td>
              </Tr>
            ))}
            {experiences?.length === 0 && (
              <Tr><Td colSpan={4}>No experience yet.</Td></Tr>
            )}
          </Tbody>
        </Table>
      )}

      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent bg="gray.800" color="white">
          <ModalHeader>{form.id ? "Edit Experience" : "New Experience"}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={3}>
              <FormControl isRequired><FormLabel>Role / Title</FormLabel><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></FormControl>
              <FormControl isRequired><FormLabel>Company</FormLabel><Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></FormControl>
              <FormControl><FormLabel>Location</FormLabel><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></FormControl>
              <FormControl isRequired><FormLabel>Description</FormLabel><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></FormControl>
              <HStack>
                <FormControl isRequired><FormLabel>Start date</FormLabel><Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></FormControl>
                <FormControl><FormLabel>End date</FormLabel><Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></FormControl>
              </HStack>
              <Checkbox isChecked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })}>Published</Checkbox>
            </Stack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>Cancel</Button>
            <Button colorScheme="blue" onClick={submit} isLoading={createMutation.isPending || updateMutation.isPending}>Save</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}
